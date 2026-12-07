# Lumière Design System

A dark, cinematic luxury design language inspired by bugatti.com. Built for the Lumière
model-management site; written so it can be reproduced exactly on any other site or web shop.
Reference implementation: `src/index.css` (tokens + base) and `src/App.css` (components).

---

## 1. Philosophy

- **Dark, quiet, expensive.** Near-black backgrounds, warm off-white text, one champagne-gold
  accent used sparingly (labels, active states, hover states, hairline highlights). Nothing shouts.
- **Typography does the luxury.** Ultra-light weights (200/300), uppercase, wide letter-spacing.
  Imagery is full-bleed and moody; chrome is minimal.
- **Hairlines, not boxes.** Separation comes from 1px translucent lines and generous whitespace,
  not cards with backgrounds. Square corners everywhere (the only rounded element is the admin
  toggle switch).
- **Slow, subtle motion.** Long fades, slight upward reveals, gentle zooms. Never bouncy.

---

## 2. Design tokens

Copy this `:root` block verbatim:

```css
:root {
  --bg: #0b0b0c;        /* page background (near-black, slightly warm) */
  --bg-2: #111114;      /* raised surfaces: panels, form fields, hover rows */
  --ink: #f2efe9;       /* primary text (warm off-white, never pure #fff) */
  --muted: #97928a;     /* secondary text, idle nav links, captions */
  --line: rgba(242, 239, 233, 0.14);  /* ALL hairline borders */
  --gold: #c6a86e;      /* the one accent: champagne gold */

  --sans: 'Helvetica Neue', Helvetica, Arial, system-ui, sans-serif;

  color-scheme: dark;
  font: 16px/1.6 var(--sans);
  color: var(--ink);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
}
```

Supporting values used at fixed opacities (don't tokenize, use as-is):

| Use | Value |
|---|---|
| Error / danger text | `#d68989` |
| Modal & lightbox backdrop | `rgba(8, 8, 9, 0.94)` + `backdrop-filter: blur(8px)` |
| Solid nav background | `rgba(11, 11, 12, 0.9)` + `backdrop-filter: blur(12px)` |
| Dropdown / popover panel | `rgba(17, 17, 20, 0.97)` + `backdrop-filter: blur(12px)` |
| Gold tint fill (active switch etc.) | `rgba(198, 168, 110, 0.12)` |
| Translucent image banner | `rgba(11, 11, 12, 0.5)` + `blur(6px)` + top border `rgba(198, 168, 110, 0.4)` |
| Image caption gradient | `linear-gradient(transparent, rgba(0, 0, 0, 0.75))` |
| Selection | `::selection { background: var(--gold); color: #0b0b0c; }` |

---

## 3. Typography

One family (`--sans`), differentiated entirely by weight, size, case, and tracking.
**Everything except body copy and form values is UPPERCASE.**

### Display scale (weight 200)

| Role | Size | Letter-spacing |
|---|---|---|
| Hero wordmark | `clamp(52px, 13vw, 170px)` | `0.22em` |
| Page title (route pages) | `clamp(38px, 7vw, 84px)` | `0.18em` |
| Section heading (h2) | `clamp(30px, 4.5vw, 52px)` | `0.14em` |
| Ledger row name / panel title | `clamp(22px, 3vw, 34px)` | `0.16em`–`0.2em` |
| Modal heading (h3) | `clamp(24px, 3vw, 32px)` | `0.18em` |
| Nav wordmark | `20px`, weight 300 | `0.45em` |

### Micro-label scale (the signature of this system)

| Role | Size | Tracking | Color |
|---|---|---|---|
| Gold index label (`01 — Talents`) | 11px | `0.35em` | `--gold` |
| Nav links, filter tabs | 12px | `0.25em` | `--muted` → `--ink` |
| Form labels, table headers, tiny captions | 10px | `0.3em` | `--muted` |
| Card subtitle / meta | 10px | `0.3em` | `--gold` |
| Buttons | 11px | `0.25em`–`0.3em` | — |

### The centering rule (important)

Letter-spacing adds a trailing space after the last character, so tracked uppercase text
looks off-center when centered. **Every centered tracked element gets
`padding-left` equal to its letter-spacing** (e.g. `letter-spacing: 0.22em; padding-left: 0.22em`).
For pixel-perfect alignment of a specific glyph to the page centerline, wrap the glyph in a span,
measure with `getBoundingClientRect()`, and shift via a `--i-shift` CSS variable
(see `useAlignI()` in `src/lib/hooks.js`).

Body copy: 13–15px, letter-spacing `0.05em`–`0.15em`, color `--muted`, sentence case.
Taglines/quotes: italic, 14px, `--muted`.

---

## 4. Layout

- Content max-width: **1240px**, `margin-inline: auto`, `padding-inline: 40px` (20px ≤720px).
- Section rhythm: `padding-top: 130px` desktop / 90px mobile between major sections.
- Route pages open with a centered `.page-head`: `padding-top: 190px` (clears the fixed nav),
  gold index label → page title → one-line muted subtitle.
- Homepage sections are numbered with gold index labels: `01 — …`, `02 — …`.
- **All headings centered** (`text-align: center` + the padding-left tracking rule).
- Full-bleed sections (marquees, image bands) break out of the max-width; their text content
  re-insets with the same 1240px/40px wrapper.
- Hairline dividers: `1px solid var(--line)` — used for nav bottom (when solid), section
  separations, table rows, filter-bar undersides, footer top.
- Breakpoints used: `1024px`, `900px` (nav collapses to burger), `820px`, `720px` (spacing
  tightens), `560px` (single column).

---

## 5. Components

### Fixed navigation
Transparent over the hero; after 40px of scroll gains `rgba(11,11,12,0.9)` + blur + bottom
hairline and tightens padding (22px → 14px). Left: burger (mobile). Center: absolutely-positioned
wordmark. Right: uppercase links + search icon. Active/hover link = `--ink` text with 1px
`--gold` underline (`border-bottom`, 4px padding-block). **No store/shop button.**

Dropdown menus: open on `:hover` / `:focus-within`; panel = dropdown surface color, hairline
border, min-width 170px, items 12px/0.25em uppercase centered, gold on hover/active; animates
opacity + 8px slide over 0.3s, with a 20px invisible `padding-top` hover bridge.

### Hero
`min-height: 100svh`, cover background image, centered kicker (12px/0.35em muted) above the
giant wordmark. Bottom strip: three-part flex with `flex: 1 1 0` side labels (keeps the center
item on the true centerline), 11px/0.3em uppercase muted. Center holds a "Discover" cue:
1px × 48px vertical line, `linear-gradient(var(--gold), transparent)`, pulsing
`scaleY(1→0.55)` + opacity over 2.2s ease-in-out infinite.

### Filter tabs / pill-less tabs
Horizontal row, centered, 12px/0.25em uppercase muted buttons; active = `--ink` +
`box-shadow: 0 1px 0 var(--gold)`; the whole row sits on a bottom hairline.

### Cards (product/model)
Bare image (aspect 3:4, `object-fit: cover`), 20px gap, then centered caption: name
(19px/0.25em/200) + subtitle (10px/0.3em gold). Hover: image `scale(1.03)` over 0.8s +
deep soft shadow `0 30px 60px -30px rgba(0,0,0,0.9)`. No card background, no border.
Grid: 3 columns → 2 (≤900px) → 1 (≤560px), gap `40px 24px`.
Optional status banner (e.g. "New Face" / "New In"): absolutely positioned strip across the
image bottom — translucent dark + blur, thin gold top rule, 10px/0.4em gold uppercase text.

### Masonry photo grid
3-col grid, `grid-auto-rows: 260px`, `grid-auto-flow: dense`, featured items `grid-row: span 2`,
14px gap. Hover: `scale(1.05)` + caption strip sliding up over the bottom gradient.

### Ledger list (the Bugatti signature)
Full-width rows on hairlines: `grid-template-columns: 60px 1.4fr 0.8fr 1fr 40px` — muted index
number, big light name, gold city/meta, muted role, arrow `→`. Hover: row background `--bg-2`,
padding slides inward 22px, arrow shifts right 6px and turns gold. All over 0.3–0.4s.

### Marquee
Full-bleed strip between hairlines; duplicated content track, `translateX(-50%)` loop at 36s
linear infinite; items `clamp(22px, 3vw, 36px)`/0.3em muted; edges faded with
`mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)`.

### Discover panels
Paired full-width image tiles (min-height 380px), hairline border, centered: gold index label,
title, "Discover →" (11px/0.3em muted). Hover: border turns gold, the Discover text turns gold
and its tracking widens (0.3em → 0.38em).

### Modal / dialog
Backdrop `rgba(8,8,9,0.94)` + blur; content = two-column grid (image | info) on `--bg-2` with
hairline border (gold on hover), max-width 860px. Info column: gold meta line, heading, italic
quote, then a `<dl>` of hairline-separated label/value rows. Footer CTA: 11px/0.25em uppercase
that turns gold and letter-spreads on hover. Close: absolute `×` (32px, weight 200) top-right.
Escape closes; backdrop click closes.

### Lightbox
Same backdrop; centered figure with caption row (gold 10px labels flanking a 16px title),
muted `←`/`→` arrows mid-screen (gold on hover), `1 / 12` counter bottom-center. Arrow keys +
Escape work.

### Forms
Labels: 10px/0.3em uppercase muted, stacked 8–10px above fields. Fields: `--bg` or `--bg-2`
fill, hairline border, 13–16px padding, square; focus = gold border (no outline ring).
Primary button `.submit`: transparent, 1px gold border, 16px × 44px padding, 11px/0.3em
uppercase; hover fills gold with near-black text. Secondary `.ghost`: borderless muted text.
Toggle switch: 52×26px hairline pill; ON = gold border + `rgba(198,168,110,0.12)` fill + gold
knob translated 26px.

### Tables (admin)
No fill; header 10px/0.3em uppercase muted on a hairline; rows 18px padding on hairlines;
primary cell uppercase `--ink` 13px/0.12em, rest muted 14px. Row actions: 10px/0.25em text
buttons, gold on hover (danger ones go `#d68989`). Expandable rows open a `--bg-2` panel.

### Footer
Hairline top, three-part flex: small wordmark, 11px/0.25em uppercase muted links, muted
copyright. Discreet Admin link lives here.

---

## 6. Motion

| Pattern | Spec |
|---|---|
| Scroll reveal (`.reveal` + IntersectionObserver at 0.15 threshold) | `opacity 0→1`, `translateY(24px)→0`, 0.7s, stagger siblings 90–120ms via `transition-delay` |
| Grid item entrance | keyframe `fade-up`: 0.6s, `translateY(20px)`, stagger 60ms per item via `animation-delay` |
| Image hover zoom | `scale(1.03)` (cards) / `scale(1.05)` (photo grid), 0.8s ease |
| Color/border hovers | 0.3s; layout-affecting hovers (row padding) 0.4s |
| Gold-CTA hover | color → gold **plus** letter-spacing widens ~0.08em |
| Marquee | 36s linear infinite |
| Scroll cue pulse | 2.2s ease-in-out infinite |

`html { scroll-behavior: smooth }`. Never use bounce/spring easings.

---

## 7. Imagery

Real photography should be moody, desaturated, warm-dark. Until real photos exist, use the
generated duotone placeholder (`src/lib/photo.js`): an SVG data-URI with a diagonal two-tone
gradient, a faint diagonal light beam (white at 7% opacity), a radial vignette (black 55% at
edges), and `feTurbulence` film grain at 5% opacity.

House tone palette (gradient `from`/`to` pairs — also used to auto-assign tones to new records):

```
['#2a2530', '#0e0d12']  ['#4a3a26', '#171009']  ['#1c2026', '#0a0c10']  ['#3a3438', '#141216']
['#33261f', '#120d0a']  ['#232833', '#0c0e14']  ['#2e2a24', '#100e0b']  ['#51402a', '#191208']
```

Icons: inline SVG, `stroke="currentColor"`, `stroke-width: 1.5`, no fills — always hairline-thin.

---

## 8. Voice & content rules

- Names and labels in French/luxury register where natural ("Lumière", "Atelier", "Maison").
- Em-dash pairings for meta: `Paris — FW26`, `Eyewear — Autumn Series`.
- Middle dots for lists: `Editorial · Runway · Campaign`.
- CTAs are quiet verbs with arrows: `Discover →`, `View full portfolio →`, `Get in touch →`.
- Numbered sections: `01 — …` in gold.
- Empty/error states: one calm sentence, centered, muted ("No talents in this category yet.").

---

## 9. Adapting to a web shop

Direct translations that keep the system intact:

- **Product card** = model card: bare 3:4 image, centered name (19px/0.25em), price where the
  gold subtitle sits (10–12px/0.3em gold). Status banner strip for "New In" / "Sold Out".
- **Category pages** = talent boards: page-head + filter tabs + card grid.
- **Product detail** = profile modal/page: image left, `<dl>` hairline spec rows right
  (material, dimensions, care), quiet gold-bordered CTA instead of a loud buy button.
- **Featured collections** = discover panels; **brand/press logos** = the marquee.
- **Cart/checkout** = the form system; order summary = the ledger-row pattern.
- Keep the rule: gold is for accents and states only — never large fills; hairlines instead of
  card boxes; every heading centered with the tracking-compensation rule.
