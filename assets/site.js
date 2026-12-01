(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;
  var body = document.body;

  var year = $("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Lights ---------- */
  // A visitor's choice lasts for this visit only; every new visit starts from their system setting.
  try { localStorage.removeItem("theme"); } catch (_) {}
  var dark = window.matchMedia("(prefers-color-scheme: dark)");
  function isDark() { return root.dataset.theme ? root.dataset.theme === "dark" : dark.matches; }
  function labelLights() { var l = $("lights-label"); if (l) l.textContent = isDark() ? "Lights on" : "Lights off"; }
  labelLights();
  dark.addEventListener("change", labelLights);
  var lights = $("lights");
  if (lights) lights.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try { sessionStorage.setItem("theme", next); } catch (_) {}
    labelLights();
  });

  /* ---------- Menu ---------- */
  var menu = $("menu"), btn = $("menu-btn"), list = $("menu-list");
  if (!menu) return;
  var items = Array.prototype.slice.call(list.querySelectorAll(".item"));

  function openMenu(expandId) {
    body.classList.add("menu-open");
    menu.removeAttribute("inert");
    btn.textContent = "Close";
    btn.setAttribute("aria-expanded", "true");
    if (expandId) expand($(expandId), true);
    else (items[0].querySelector(".row")).focus({ preventScroll: true });
  }
  function closeMenu() {
    body.classList.remove("menu-open");
    menu.setAttribute("inert", "");
    btn.textContent = "Menu";
    btn.setAttribute("aria-expanded", "false");
    items.forEach(function (it) { expand(it, false); });
    setOn(null);
    btn.focus({ preventScroll: true });
  }
  btn.addEventListener("click", function () { body.classList.contains("menu-open") ? closeMenu() : openMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && body.classList.contains("menu-open")) closeMenu(); });
  var cue = $("talk-cue");
  if (cue) cue.addEventListener("click", function () { openMenu("i-talk"); });

  // One item in focus: whatever the pointer or keyboard is on, else whatever is open.
  function setOn(it) {
    items.forEach(function (x) { x.classList.toggle("on", x === it); });
    list.classList.toggle("has-on", !!it);
  }
  function openItem() { for (var i = 0; i < items.length; i++) if (items[i].classList.contains("open")) return items[i]; return null; }
  items.forEach(function (it) {
    it.addEventListener("mouseenter", function () { setOn(it); });
    it.addEventListener("focusin", function () { setOn(it); });
  });
  list.addEventListener("mouseleave", function () { setOn(openItem()); });

  function expand(it, yes) {
    if (!it) return;
    var row = it.querySelector(".row");
    if (!it.querySelector(".detail")) return;
    items.forEach(function (x) { if (x !== it && yes) { x.classList.remove("open"); x.querySelector(".row").setAttribute("aria-expanded", "false"); } });
    it.classList.toggle("open", yes);
    row.setAttribute("aria-expanded", String(yes));
    if (yes) {
      setOn(it);
      var field = it.querySelector("input");
      setTimeout(function () { (field || row).focus({ preventScroll: true }); }, 60);
    }
  }
  items.forEach(function (it) {
    if (!it.querySelector(".detail")) return;
    it.querySelector(".row").addEventListener("click", function () { expand(it, !it.classList.contains("open")); });
  });

  /* ---------- Copy email ---------- */
  var copy = $("copy-email");
  if (copy) copy.addEventListener("click", function () {
    var done = function () { copy.textContent = "copied"; setTimeout(function () { copy.textContent = "copy"; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(copy.dataset.copy).then(done, function () {});
  });

  /* ---------- Tray gate ---------- */
  // Client-side gate only. It keeps casual visitors out; it is not security.
  var PASSWORD = "123";
  var form = $("pw-form"), pw = $("pw"), msg = $("pw-msg");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (pw.value === PASSWORD) {
      try { sessionStorage.setItem("tray-unlocked", "1"); } catch (_) {}
      location.href = "/tray/";
      return;
    }
    msg.textContent = pw.value ? "That’s not it." : "";
    form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
    pw.select();
  });
})();
