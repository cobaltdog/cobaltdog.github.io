# Design persona: Least Action

In physics, the principle of least action says nature takes the path that costs the least. This site follows the same rule. Every element has to justify the energy it takes to build, load and read.

## What the design must say

**He does his work properly, spends as little as he needs to, and has thought about everything he hands over.**

No headline says this. The visitor works it out from what is missing: no clutter, no wasted words, no wasted kilobytes.

## Five rules

1. **One thing in focus.** Each view has one element at full contrast. Everything else steps back. If two things compete, one of them goes.
2. **Tell it in order.** Content reads top to bottom as a story. The visitor never chooses between equal options laid side by side.
3. **Hide what isn't needed now.** Navigation, contact details, settings and tools live in the menu until someone asks for them.
4. **No decoration.** No cards, boxes, borders, shadows, gradients or background patterns. Space and contrast do the grouping.
5. **Spend little.** Self-hosted fonts, no frameworks, no images unless they carry content. The landing page stays under 100 KB.

## Colour

| Role | Dark | Light |
|---|---|---|
| Background | `#0B0B0A` | `#FAFAF8` |
| Ink: the thing in focus | `#ECECE7` | `#121211` |
| Ink 2: supporting text | `#8E8E87` | `#66665F` |
| Ink 3: stepped back, empty | `#4A4A45` | `#B9B9B2` |
| Signal | `#FF4F00` | `#FF4F00` |

- The theme follows the visitor's system setting. "Lights on / Lights off" in the menu overrides it for the current visit only; the next visit starts from the system setting again.
- **Signal is International Orange**, the colour aerospace uses for things that must be seen, such as ejection handles and flight recorders. Here it means only two things:
  - **"You are here."** A small square marks the item in focus.
  - **"Look at this."** A real warning, such as the tray being almost full or a file about to be removed.
- Signal never colours body text or decorates anything.
- Any other colour needs a specific message to carry. Thumbnails are the one place several colours may sit together.

## Type

- **Atkinson Hyperlegible Next** for sentences. **Atkinson Hyperlegible Mono** for labels, numbers and metadata.
  - The Braille Institute designed both so that no two characters can be mistaken for each other. The choice follows from the persona: legibility is engineered, not styled.
  - The fonts are self-hosted, Latin subset only, as variable files: about 52 KB for both.
- Nothing is large. Sentences top out at 21 px. Body text is 16 px, labels 12 px.
- Sans text gets slightly tight tracking (−0.01em) and loose leading (1.45).
- Mono labels get open tracking (+0.04em) and stay lowercase, except proper nouns.
- Section heads (for example "Right now", "Experience") are the one exception: Mono capitals, tracked +0.18em, in Ink 2. They label a group and must never look like an item's title.
- Hanging indents: list indices sit in the left gutter, so the text column stays on one vertical line.

## Layout and focus

- Content sits in one column on a fixed left edge, about a fifth of the way across on desktop and the page margin on mobile. Everything aligns to that edge, so the eye never hunts.
- **Focus follows the pointer and the keyboard.** In any list, the hovered or focused item rises to Ink and the rest drop to Ink 3. The Signal square appears beside it.
- When the menu opens, the page behind it disappears completely. It does not dim. Only one layer exists at a time.

## Groups

- Lists are single columns in a deliberate order: most important first, or chronological when time is the story.
- Grids and clusters are allowed only when the items carry their own colour (thumbnails) to separate them.
- Each list item gets an index in Mono, Ink 3: `01`, `02`. It shows the order is intended.

## Words

- Write with /write-simply: short, plain, first person, nothing inflated.
- Labels are things a person would say, not system nouns.

| Instead of | Use |
|---|---|
| Contact | Let's talk |
| Tray / Login | Open the tray |
| Dark mode | Lights off |
| Logout | Lock and leave |
| Upload | Add a file |
| Error: invalid password | That's not it. |

## Motion

- Motion only explains arrival. Lines fade up 6 px, one after another, 90 ms apart, 360 ms each.
- No hover animations beyond a colour change. No scroll effects. No parallax.
- `prefers-reduced-motion` turns all of it off.

## Don'ts

- No cards, borders, outlines, dividers or drop shadows. The one exception is a functional 1 px progress line.
- No icons where a word works.
- No buzzwords: "passionate", "innovative", "ambitious", "hands-on".
- No text above 21 px.
- No Inter, Space Grotesk, Satoshi or Geist.
