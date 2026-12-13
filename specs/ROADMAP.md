# Roadmap: Interactive Photo Canvas

The project is delivered in phases. Each phase ships something usable and leaves the codebase ready for the next one. Detailed specs for a phase live in `specs/phases/PHASE-N.md` and are written when that phase starts.

| Phase | Theme                                                   | Status  |
| ----- | ------------------------------------------------------- | ------- |
| 1     | Core loop: capture → draw → stickers → export / discard | Planned |
| 2     | Richer editing and sharing                              | Idea    |
| 3     | Drafts and creative tools                               | Idea    |
| 4     | Quality, scale and release                              | Idea    |

---

## Phase 1: Core loop (MVP)

Goal: the full flow works from start to finish on iOS and Android, with an architecture that later phases can extend without rewrites.

- Camera permission flow, back camera, capture, retake
- Canvas with the photo, freehand pen (5 preset colours, 3 sizes), undo, clear all
- Sticker library from Figma: add, move, resize, select, delete
- Export to the gallery at screen resolution
- Discard with confirmation and cleanup
- Tooling: TypeScript strict, ESLint, Prettier, Husky pre-commit hooks, Jest

Spec: [`phases/PHASE-1.md`](phases/PHASE-1.md)

## Phase 2: Richer editing and sharing (candidate scope)

- Redo
- Eraser tool
- Sticker rotation and layer ordering (bring to front / send to back)
- Front camera and flash
- Share sheet (`expo-sharing`)
- Full-resolution export (off-screen Skia surface) with JPEG/PNG choice
- Custom colour picker
- Stroke smoothing
- CI pipeline running lint, typecheck and tests on every PR

## Phase 3: Drafts and creative tools (candidate scope)

- Text element (fonts, colours, move/resize/rotate)
- Import a photo from the gallery
- Save drafts and resume (Zustand `persist` + file storage)
- Sticker categories and search
- Crop and rotate photo
- Shapes (arrow, rectangle, circle)

## Phase 4: Quality, scale and release (candidate scope)

- Light theme
- Accessibility pass (screen readers, dynamic type, reduced motion)
- Performance profiling on low-end Android
- Crash reporting and analytics
- E2E tests (Maestro or Detox)
- Store release builds and app icons/splash polish

---

## How phases extend the codebase

| Future feature           | Extension point (no rewrite needed)                                    |
| ------------------------ | ---------------------------------------------------------------------- |
| Text, shapes             | New `CanvasElement` type + renderer registry entry                     |
| Eraser, shape tools      | New tool + tool registry entry                                         |
| Redo                     | `future` stack in the history slice                                    |
| Drafts                   | `persist` middleware; state is already serializable                    |
| Full-res export, sharing | New `ImageExporter` / sharing service implementing existing interfaces |
| Swap camera library      | Camera code isolated behind the camera screen and services             |
