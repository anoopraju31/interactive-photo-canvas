# Design

## 1. Direction

Young, vibrant, playful. The app chrome is **dark** so the photo stands out, with **bright accent colours** for actions and active states. Rounded, friendly shapes; chunky headings; clean body text.

Phase 1 is **dark mode only**. All colours go through tokens so a light theme can be added later in one place.

## 2. Colour palette

Source of truth: `src/constants/palette.js` (shared by Tailwind and Skia).

### Brand and accents

| Token       | Name      | Hex       | Text on it |
| ----------- | --------- | --------- | ---------- |
| `grape`     | Grape     | `#6C47FF` | White      |
| `bubblegum` | Bubblegum | `#FF4D9D` | Ink 950    |
| `lime`      | Lime      | `#C6FF3D` | Ink 950    |
| `sky`       | Sky       | `#3DD8FF` | Ink 950    |

### Status

| Token     | Hex       | Text on it |
| --------- | --------- | ---------- |
| `success` | `#2EE59D` | Ink 950    |
| `sunny`   | `#FFC83D` | Ink 950    |
| `danger`  | `#FF5A5F` | Ink 950    |
| `white`   | `#FFFFFF` | Ink 950    |

### Ink neutrals (chrome)

| Token     | Hex       | Use                                   |
| --------- | --------- | ------------------------------------- |
| `ink-950` | `#0E0B1A` | Screen background                     |
| `ink-900` | `#17132A` | Toolbar, bottom sheet                 |
| `ink-800` | `#221C3B` | Cards, raised surfaces                |
| `ink-700` | `#332B52` | Borders, secondary button outline     |
| `ink-400` | `#8A84A8` | Disabled, placeholder, inactive icons |
| `ink-200` | `#D9D6E8` | Secondary text                        |

### Roles

| Role                                                | Token                           |
| --------------------------------------------------- | ------------------------------- |
| Primary action (Export, Allow camera, shutter ring) | `grape`                         |
| Selection highlight (selected sticker outline)      | `bubblegum`                     |
| Active state (active tool, selected size)           | `lime`                          |
| Info, links, tips                                   | `sky`                           |
| Success toast                                       | `success`                       |
| Destructive (Discard confirm, Delete)               | `danger`                        |
| Primary / secondary / muted text                    | `white` / `ink-200` / `ink-400` |

### Contrast rules

- White on `grape` passes WCAG AA (≥ 4.5:1). Do not lighten `grape`.
- `bubblegum`, `lime`, `sky`, `sunny`, `success`, `danger` are bright: always use `ink-950` text on them, never white.

### Pen presets (Phase 1)

`PEN_COLORS = [white, ink-950, bubblegum, lime, sky]`

Check against the Figma sticker colours before finalising; if the stickers use a strong colour of their own, it may replace `sky`.

## 3. Typography

| Family                  | Weights                           | Use                            |
| ----------------------- | --------------------------------- | ------------------------------ |
| **Bricolage Grotesque** | 600 SemiBold, 800 ExtraBold       | Headings, sticker-style labels |
| **Plus Jakarta Sans**   | 400 Regular, 500 Medium, 700 Bold | Body, labels, buttons          |

Packages: `@expo-google-fonts/bricolage-grotesque`, `@expo-google-fonts/plus-jakarta-sans`.

### Type scale

| Token           | Tailwind classes            | Family        | Size / line height |
| --------------- | --------------------------- | ------------- | ------------------ |
| Display         | `font-display text-display` | Bricolage 800 | 32 / 36            |
| Title           | `font-title text-title`     | Bricolage 600 | 22 / 28            |
| Body            | `font-body text-body`       | Jakarta 400   | 16 / 24            |
| Body medium     | `font-medium text-body`     | Jakarta 500   | 16 / 24            |
| Label (buttons) | `font-bold text-label`      | Jakarta 700   | 14 / 20            |
| Caption         | `font-medium text-caption`  | Jakarta 500   | 12 / 16            |

In React Native, each weight is a separate font family. Switch families, not `fontWeight`.

## 4. Shape, spacing and elevation

| Token        | Value                                          | Use                             |
| ------------ | ---------------------------------------------- | ------------------------------- |
| Radius sm    | 8                                              | Swatch chips, small tags        |
| Radius md    | 12                                             | Cards, canvas frame             |
| Radius lg    | 20                                             | Bottom sheet top corners        |
| Radius full  | 999                                            | Buttons, toolbar pill, swatches |
| Spacing      | Tailwind 4-pt scale (`p-2`, `p-4`, `gap-3`)    |                                 |
| Touch target | ≥ 44 × 44                                      | All tappable elements           |
| Elevation    | None; separate layers with `ink` surface steps | Flat style                      |

## 5. Iconography

- Use `@expo/vector-icons` (bundled with Expo), one family only (e.g. `Feather` or `MaterialCommunityIcons`) for consistency.
- Size 22–24 in toolbars, 20 in buttons.
- Inactive: `ink-400`. Active: `lime`. On `grape` buttons: white.

## 6. Screens (wireframes)

### 6.1 Permission

```
┌──────────────────────────┐
│                          │
│         [camera]         │
│   Camera access needed   │   ← Title
│  We use the camera to    │   ← Body, ink-200
│  take your photo.        │
│                          │
│  ( Allow camera )        │   ← Primary (grape)
│  ( Open settings )       │   ← Secondary, shown if denied
└──────────────────────────┘
```

### 6.2 Camera

```
┌──────────────────────────┐
│ [x]                      │
│                          │
│                          │
│     live camera preview  │
│                          │
│                          │
│                          │
│           ( ◯ )          │   ← Shutter: white fill, grape ring
└──────────────────────────┘
```

Phase 1: back camera only. Flash and flip come in Phase 2.

### 6.3 Editor

```
┌──────────────────────────┐
│ Discard     [↶]   Export │   ← Top bar: ghost / icon / primary
│ ┌──────────────────────┐ │
│ │                      │ │
│ │   photo + strokes    │ │   ← Canvas, radius md
│ │      [sticker]       │ │
│ │                      │ │
│ └──────────────────────┘ │
│  ● ● ● ● ●     • ● ⬤    │   ← Colour swatches · brush sizes
│ ( ✎   ☺   ⬚   🗑 )      │   ← Toolbar pill: pen, stickers, select, clear
└──────────────────────────┘
```

- Swatches and sizes only show when the pen tool is active.
- Selected swatch: 2 px white ring with 2 px offset.
- Active tool icon: `lime`.

### 6.4 Sticker sheet

```
┌──────────────────────────┐
│ Discard           Export │
│ ┌──────────────────────┐ │
│ │   canvas (dimmed)    │ │
│ └──────────────────────┘ │
│╭────────────────────────╮│
││       Stickers         ││   ← Bottom sheet, ink-900, radius lg
││ [Idea] [Star] [ +1 ]   ││
││ [ ... ] [ ... ] [ ... ]││   ← 3-column grid
│╰────────────────────────╯│
└──────────────────────────┘
```

Tap a sticker to add it at the canvas centre; the sheet closes and the select tool becomes active.

### 6.5 Dialogs and feedback

- **Discard confirm:** title "Discard this photo?", body "Your drawing and stickers will be lost.", actions "Keep editing" (secondary) and "Discard" (danger).
- **Clear all confirm:** title "Clear everything?", actions "Cancel" and "Clear".
- **Export success toast:** "Saved to gallery" on `success`.
- **Errors:** short toast on `danger`, e.g. "Couldn't save the photo. Try again."

### 6.6 Selection

- Selected sticker: dashed `bubblegum` outline 2 px, small round delete button (danger) at top-right.
- Tap empty canvas to deselect.

## 7. Flow

```
Permission → Camera → Editor ⇄ Sticker sheet
                         ├─ Export → toast → Camera
                         └─ Discard → confirm → Camera
```

## 8. Copy style

- Sentence case everywhere ("Allow camera", not "Allow Camera").
- Short, friendly, no exclamation marks in system messages.
- Buttons start with a verb: "Export", "Discard", "Allow camera".
- Errors say what happened and what to do.

## 9. Motion (Phase 1, minimal)

- Bottom sheet slides up (~250 ms ease-out).
- Toast fades and slides in from the top (~200 ms), auto-hides after 2.5 s.
- Button press: scale to 0.97.
- No other decorative animation.

## 10. Accessibility

- All icon buttons have `accessibilityLabel`.
- Touch targets ≥ 44 × 44.
- Colour is never the only signal: the active tool also gets a background pill, the selected swatch also gets a ring.
- Text contrast meets WCAG AA per section 2.

## 11. Stickers

- Source: [Project Status Stickers (Figma)](https://www.figma.com/design/Ul8AkOtTiNQa6uHNumE0xI/Project-Status-Stickers)
- Format: **SVG**, drawn with Skia's SVG renderer, so stickers stay sharp at any pinch scale.
- Figma export settings: **Outline text** on, **Include "id" attribute** off, no effects (drop shadows, blurs), transparent background, trimmed tightly.
- Allowed SVG features: paths, groups, rects, clip paths, fills, strokes, opacity. Not allowed: `<text>`, filters, masks, CSS, blend modes, embedded images. `constants/stickers.test.ts` checks this.
- Fallback: a sticker that needs effects can be a transparent **PNG** (~1024 px long edge) with `format: 'png'`.
- File names are kebab-case ids in `src/assets/stickers/` (e.g. `great-idea.svg`).
- Record each sticker's id, label, format, and natural width/height (SVG viewBox) in `constants/stickers.ts`.
- Phase 1 library: Great idea, Super star, Plus one, Yes, Yeah, Wow, High alert, Thumbs down.
- Default placement size: 40% of canvas width, keeping aspect ratio.
