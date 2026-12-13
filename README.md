# Interactive Photo Canvas

Take a photo, draw on it, add stickers, and save the result to the gallery. Built with Expo
(React Native) for iOS and Android.

- **Camera:** back camera with a permission flow and retake.
- **Draw:** freehand pen in 5 colours and 3 sizes, with a live preview on the UI thread.
- **Stickers:** an SVG sticker library; place, move, pinch to resize, delete.
- **Edit:** undo for every action, clear all with confirmation.
- **Finish:** export to the gallery (PNG, screen resolution), or discard. Leaving with unsaved
  edits asks first.

Specs live in [`specs/`](specs/): product scope in `phases/PHASE-1.md`, structure in
`ARCHITECTURE.md`, visuals in `DESIGN.md`, rules in `CONVENTIONS.md`, and progress in
`PROGRESS.md`.

## Demo

<table>
  <tr>
    <td align="center">
      <img src="assets/demo/camera.jpeg" width="200" alt="Camera screen with the shutter button" /><br />
      <sub>Camera</sub>
    </td>
    <td align="center">
      <img src="assets/demo/edit-screen.jpeg" width="200" alt="Editor with the photo, pen colours, brush sizes and toolbar" /><br />
      <sub>Editor: pen colours, sizes, toolbar</sub>
    </td>
    <td align="center">
      <img src="assets/demo/sticker-list.jpeg" width="200" alt="Sticker sheet with eight stickers in a grid over the dimmed editor" /><br />
      <sub>Sticker sheet</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/demo/sticker.jpeg" width="200" alt="A selected Super star sticker with a dashed outline and delete button over drawn strokes" /><br />
      <sub>Select: move, pinch, delete</sub>
    </td>
    <td align="center">
      <img src="assets/demo/save.jpeg" width="200" alt="Saved to gallery toast after export" /><br />
      <sub>Export: saved to gallery</sub>
    </td>
    <td align="center">
      <img src="assets/demo/sticker-added.jpeg" width="200" alt="The exported photo with strokes and the sticker, without selection UI" /><br />
      <sub>Exported photo (no selection UI)</sub>
    </td>
  </tr>
</table>

## Setup

Requirements: a current Node LTS, npm, and an iPhone or Android phone (or simulator/emulator).

```sh
npm install
```

The app uses native modules (Skia, Reanimated, camera, media library). Expo Go runs most of it,
but test in a **development build**, which matches what ships:

```sh
npx eas init                                   # once, links the project to your Expo account
npx eas build --profile development --platform android   # or ios
```

Install the build on your phone, then start the bundler and open the app:

```sh
npm start
```

Rebuild the development client whenever a package with native code is added or upgraded. JS-only
changes just need a reload.

## Scripts

| Command                | What it does                              |
| ---------------------- | ----------------------------------------- |
| `npm start`            | Starts Metro for the development build    |
| `npm run android`      | Starts Metro and opens Android            |
| `npm run ios`          | Starts Metro and opens iOS                |
| `npm test`             | Runs Jest (`jest-expo` + Testing Library) |
| `npm run typecheck`    | TypeScript, strict                        |
| `npm run lint`         | ESLint (`lint:fix` to fix)                |
| `npm run format:check` | Prettier check (`format` to write)        |

A pre-commit hook (Husky + lint-staged) runs ESLint, Prettier and the related tests on staged
files, then the typecheck.

## Architecture

```
src/
  app/                  expo-router routes; re-export screens
  components/
    ui/                 primitives with no app knowledge (button, dialog, bottom sheet, toast)
    shared/             composed pieces used by several screens
    screens/            camera-screen/, editor-screen/
  features/editor/
    renderers/          element type → Skia renderer (registry)
    tools/              tool id → gesture + overlay (registry)
    stickers/           sticker asset loading and drawing
    export/             offscreen render of the edited photo
  hooks/                screen logic (capture, export, discard, guard, permissions)
  store/                Zustand stores: editor (slices + undo history), toast
  services/             native work behind interfaces; chosen in services/index.ts
  constants/ types/ utils/
```

Key ideas (details in [`specs/ARCHITECTURE.md`](specs/ARCHITECTURE.md)):

- **The document is plain data.** `elements` in the editor store is a serializable list of strokes
  (SVG path strings) and stickers (centre, scale). Undo keeps snapshots of that list.
- **The canvas is the photo.** It is sized to the photo's aspect ratio, so canvas coordinates are
  photo coordinates and the export is exactly photo plus edits.
- **Registries keep the canvas closed for modification.** It draws each element through the
  renderer registry and gets input from the active tool in the tool registry.
- **Services are injected.** Hooks use `useServices()`, never Expo modules directly; tests swap in
  `createMockServices()`.

## Extending

### Add an element type

1. Add the type to `CanvasElement` in `src/types/editor.ts`, for example
   `TextElement = BaseElement & { type: 'text'; text: string; x: number; y: number }`.
2. Write `src/features/editor/renderers/text-renderer.tsx`, an `ElementRenderer<TextElement>` that
   returns Skia nodes. It receives `element`, `isSelected` and `canvasSize`.
3. Register it in `renderers/index.tsx`. The registry's mapped type fails the typecheck until you
   do.

Export, undo and clear all work for the new type without changes.

### Add a tool

1. Add the id to `ToolId` in `src/types/editor.ts`.
2. Write `src/features/editor/tools/use-<name>-tool.ts`: a hook taking `{ canvasSize }` and
   returning `{ gesture, overlay? }`. `gesture` comes from Gesture Handler's hook API
   (`usePanGesture`, or several combined with `useSimultaneousGestures`); `overlay` is optional
   Skia content drawn above the elements, such as a live preview.
3. Register it in `tools/index.ts` and add a toolbar button in
   `components/screens/editor-screen/toolbar.tsx`.

Keep gesture logic in a plain module (like `tools/select.ts`) so it can be unit tested against
the store.

### Add a sticker

Export it from Figma as SVG (outline text, no effects, transparent, trimmed) into
`src/assets/stickers/<id>.svg`, then add an entry to `src/constants/stickers.ts` with its viewBox
size. `constants/stickers.test.ts` checks the file, the size and the SVG features used.
