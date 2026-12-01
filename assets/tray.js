(function () {
  "use strict";

  var C = window.TRAY_CONFIG || {};
  var MAX_ITEMS = C.MAX_ITEMS || 5;
  var MAX_BYTES = C.MAX_BYTES || 100 * 1024 * 1024;
  var LINK_TTL = 7 * 24 * 60 * 60; // seconds

  var $ = function (id) { return document.getElementById(id); };
  var slotsEl = $("slots"), input = $("file"), addLabel = $("add-label");
  var toastEl = $("toast"), toastTimer;

  $("lock-btn").addEventListener("click", function () {
    try { sessionStorage.removeItem("tray-unlocked"); } catch (_) {}
    location.href = "/";
  });

  function toast(msg, isErr) {
    toastEl.textContent = msg;
    toastEl.className = "toast mono show" + (isErr ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.className = "toast mono"; }, 4200);
  }

  function fmt(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1024 / 1024).toFixed(1) + " MB";
  }

  function ago(iso) {
    var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + " min ago";
    if (s < 86400) return Math.floor(s / 3600) + " h ago";
    return Math.floor(s / 86400) + " d ago";
  }

  // Stored as "<timestamp>__<original name>" so names can repeat and order is stable.
  function displayName(path) {
    var i = path.indexOf("__");
    return i === -1 ? path : path.slice(i + 2);
  }
  function safeName(name) {
    return name.replace(/[^\w.\- ()]+/g, "_").slice(0, 120) || "file";
  }

  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY || !window.supabase) {
    slotsEl.innerHTML = '<li class="slot empty"><span class="fname">Storage isn’t connected. Fill in assets/config.js (see SETUP.md).</span></li>';
    input.disabled = true;
    return;
  }

  var store = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY).storage.from(C.BUCKET || "tray");
  var items = []; // oldest first

  async function load() {
    var res = await store.list("", { limit: 100, sortBy: { column: "created_at", order: "asc" } });
    if (res.error) { toast("Couldn’t load the tray: " + res.error.message, true); return; }
    items = (res.data || [])
      .filter(function (o) { return o.id && o.name !== ".emptyFolderPlaceholder"; })
      .map(function (o) { return { path: o.name, size: (o.metadata && o.metadata.size) || 0, created: o.created_at }; });
    render();
  }

  /* One row in focus at a time: pointer or keyboard. */
  function setOn(li) {
    Array.prototype.forEach.call(slotsEl.children, function (x) { x.classList.toggle("on", x === li); });
    slotsEl.classList.toggle("has-on", !!li);
  }
  slotsEl.addEventListener("mouseleave", function () { setOn(null); });
  slotsEl.addEventListener("focusout", function (e) { if (!slotsEl.contains(e.relatedTarget)) setOn(null); });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render() {
    var used = items.reduce(function (a, b) { return a + b.size; }, 0);
    var pct = Math.min(100, (used / MAX_BYTES) * 100);
    var full = items.length >= MAX_ITEMS;
    $("used").textContent = items.length + " of " + MAX_ITEMS + " · " + fmt(used) + " of " + fmt(MAX_BYTES);
    var bar = $("bar");
    bar.querySelector("i").style.width = pct + "%";
    bar.setAttribute("aria-valuenow", Math.round(pct));
    $("meter").classList.toggle("hot", pct > 85 || full);

    slotsEl.innerHTML = "";
    var view = items.slice().reverse(); // newest first
    for (var n = 0; n < MAX_ITEMS; n++) {
      var it = view[n];
      var li = el("li", "slot");
      li.appendChild(el("span", "idx mono", String(n + 1).padStart(2, "0")));
      if (!it) {
        li.classList.add("empty");
        li.appendChild(el("span", "fname", "Empty"));
        slotsEl.appendChild(li);
        continue;
      }
      var name = displayName(it.path);
      var f = el("span", "fname", name); f.title = name;
      var meta = el("span", "meta mono", fmt(it.size) + " · " + ago(it.created));
      if (full && it === items[0]) meta.appendChild(el("span", "out", " · leaves next"));

      var acts = el("span", "acts mono");
      var share = el("button", null, "Copy link"); share.type = "button";
      share.setAttribute("aria-label", "Copy a link to " + name + ", valid 7 days");
      share.addEventListener("click", shareLink.bind(null, it, share));
      var dl = el("button", null, "Download"); dl.type = "button";
      dl.setAttribute("aria-label", "Download " + name);
      dl.addEventListener("click", download.bind(null, it, dl));
      acts.append(share, dl);

      li.append(f, acts, meta);
      li.addEventListener("mouseenter", setOn.bind(null, li));
      li.addEventListener("focusin", setOn.bind(null, li));
      slotsEl.appendChild(li);
    }
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (_) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (_) {}
      ta.remove(); return ok;
    }
  }

  async function shareLink(it, btn) {
    btn.disabled = true;
    var res = await store.createSignedUrl(it.path, LINK_TTL, { download: displayName(it.path) });
    btn.disabled = false;
    if (res.error || !res.data) { toast("Couldn’t make a link: " + (res.error ? res.error.message : "unknown error"), true); load(); return; }
    if (await copyText(res.data.signedUrl)) {
      btn.textContent = "Copied";
      setTimeout(function () { btn.textContent = "Copy link"; }, 1600);
      toast("Link copied. It works for 7 days, or until the file leaves the tray.");
    } else {
      window.prompt("Copy this link:", res.data.signedUrl);
    }
  }

  async function download(it, btn) {
    btn.disabled = true; btn.textContent = "Downloading";
    var res = await store.download(it.path);
    btn.disabled = false; btn.textContent = "Download";
    if (res.error) { toast("Download failed: " + res.error.message, true); load(); return; }
    var url = URL.createObjectURL(res.data);
    var a = document.createElement("a");
    a.href = url; a.download = displayName(it.path);
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  var busy = false;
  async function upload(file) {
    if (!file || busy) return;
    if (file.size > MAX_BYTES) { toast("That file is over 100 MB.", true); return; }

    busy = true; addLabel.textContent = "Adding " + file.name;
    await load(); // work from the freshest list

    // Remove the oldest until the new file fits on both count and size.
    var evict = [], keep = items.slice();
    var used = keep.reduce(function (a, b) { return a + b.size; }, 0);
    while (keep.length && (keep.length >= MAX_ITEMS || used + file.size > MAX_BYTES)) {
      var out = keep.shift(); used -= out.size; evict.push(out);
    }

    var path = Date.now() + "__" + safeName(file.name);
    var up = await store.upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
    busy = false; addLabel.textContent = "Add a file";
    if (up.error) { toast("Couldn’t add it: " + up.error.message, true); return; }

    if (evict.length) {
      var rm = await store.remove(evict.map(function (e) { return e.path; }));
      if (rm.error) toast("Added, but couldn’t remove the oldest file: " + rm.error.message, true);
      else toast("Added " + file.name + ". " + evict.map(function (e) { return displayName(e.path); }).join(", ") + " left to make room.");
    } else {
      toast("Added " + file.name + ".");
    }
    load();
  }

  input.addEventListener("change", function () { upload(input.files[0]); input.value = ""; });

  // The whole page is the drop zone.
  var depth = 0;
  window.addEventListener("dragenter", function (e) { e.preventDefault(); depth++; document.body.classList.add("dropping"); });
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("dragleave", function () { if (--depth <= 0) { depth = 0; document.body.classList.remove("dropping"); } });
  window.addEventListener("drop", function (e) {
    e.preventDefault(); depth = 0; document.body.classList.remove("dropping");
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) upload(f);
  });

  load();
  setInterval(load, 30000);
})();
