# Progress

Current phase: **Phase 1** ([spec](phases/PHASE-1.md))
Current step: **Step 1: Scaffold the project**

Status legend: ⬜ Not started · 🟡 In progress · 🔍 In review · ✅ Done (committed) · ⏸ Blocked

Update this file after every commit: set the status, fill in the commit message and date, and move "Current step".

## Phase 1

| Step | Title | Status | Commit message | Date |
|---|---|---|---|---|
| 1 | Scaffold the project | 🔍 | | |
| 2 | Linting and formatting | ⬜ | | |
| 3 | Pre-commit hooks | ⬜ | | |
| 4 | Unit testing setup | ⬜ | | |
| 5 | Styling system | ⬜ | | |
| 6 | Fonts and root layout | ⬜ | | |
| 7 | Development build | ⬜ | | |
| 8 | Navigation skeleton | ⬜ | | |
| 9 | Domain types and constants | ⬜ | | |
| 10 | Utilities | ⬜ | | |
| 11 | Button components | ⬜ | | |
| 12 | Feedback components | ⬜ | | |
| 13 | Service contracts and DI | ⬜ | | |
| 14 | Expo service implementations | ⬜ | | |
| 15 | Editor store | ⬜ | | |
| 16 | Camera permission | ⬜ | | |
| 17 | Photo capture | ⬜ | | |
| 18 | Canvas dependencies | ⬜ | | |
| 19 | Photo on the canvas | ⬜ | | |
| 20 | Pen tool | ⬜ | | |
| 21 | Drawing controls | ⬜ | | |
| 22 | Sticker assets | ⏸ | | |
| 23 | Sticker sheet and placement | ⬜ | | |
| 24 | Select tool | ⬜ | | |
| 25 | Export | ⬜ | | |
| 26 | Discard and unsaved-changes guard | ⬜ | | |
| 27 | Polish and documentation | ⬜ | | |

Step 22 is blocked until the sticker files are exported from Figma.

## Acceptance criteria

| # | Criterion | iOS | Android |
|---|---|---|---|
| 1 | Permission | ⬜ | ⬜ |
| 2 | Capture | ⬜ | ⬜ |
| 3 | Draw | ⬜ | ⬜ |
| 4 | Stickers | ⬜ | ⬜ |
| 5 | Export | ⬜ | ⬜ |
| 6 | Discard | ⬜ | ⬜ |

## Decision log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-13 | Expo with development build | Native modules needed; keeps Expo tooling |
| 2026-12-13 | `expo-camera` over VisionCamera | Still-photo capture only; simpler setup |
| 2026-12-13 | Skia for the canvas | GPU drawing, layering, snapshots |
| 2026-12-13 | Zustand, one editor store with slices | Simple, testable, scalable |
| 2026-12-13 | NativeWind 4 + Tailwind v3 | NativeWind 4 does not support Tailwind v4 |
| 2026-12-13 | Single `elements` list with discriminated union | New element types without store changes |
| 2026-12-13 | Renderer and tool registries | Open/closed extension points |
| 2026-12-13 | Services behind interfaces + `ServicesProvider` | Dependency inversion, testability |
| 2026-12-13 | Snapshot-based undo | Simple; redo is a small addition |
| 2026-12-13 | Dark-only UI, Grape/Bubblegum/Lime palette, Bricolage + Jakarta fonts | Young, vibrant look; photo stands out |
| 2026-12-13 | Conventional Commits, one commit per step, developer commits | Easy review |

## Notes

_Add blockers, deviations from the spec, and follow-ups here._
