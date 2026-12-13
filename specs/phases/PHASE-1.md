# Phase 1: Core loop

## 1. Goal

A user can capture a photo, draw on it, add stickers from the provided library, and export or discard the result, on iOS and Android. The codebase follows `ARCHITECTURE.md` and `CONVENTIONS.md` so later phases extend it without rewrites.

## 2. Scope

| Area     | In Phase 1                                                      | Deferred                                    |
| -------- | --------------------------------------------------------------- | ------------------------------------------- |
| Camera   | Permission flow, back camera, capture, retake                   | Front camera, flash, gallery import         |
| Drawing  | Pen, 5 preset colours, 3 brush sizes, undo, clear all           | Redo, eraser, colour picker, smoothing      |
| Stickers | Bottom sheet, tap to add, drag, pinch to resize, select, delete | Rotation, layer ordering, categories        |
| Export   | Save to gallery at screen resolution                            | Share sheet, full resolution, format choice |
| Discard  | Confirm, back to camera, delete temp file                       | Drafts                                      |
| Theme    | Dark only                                                       | Light theme                                 |

## 3. Functional requirements

| ID    | Requirement                                                                            |
| ----- | -------------------------------------------------------------------------------------- |
| FR-1  | The app requests camera permission before showing the camera.                          |
| FR-2  | If permission is denied, the app explains why and offers "Open settings".              |
| FR-3  | The user can capture a photo with the back camera.                                     |
| FR-4  | The captured photo opens in the editor, correctly oriented.                            |
| FR-5  | The user can draw freehand strokes on the photo.                                       |
| FR-6  | The user can choose one of 5 pen colours and 3 brush sizes.                            |
| FR-7  | The user can undo the last action (stroke, sticker add, move, resize, delete).         |
| FR-8  | The user can clear all edits after confirming.                                         |
| FR-9  | The user can open the sticker library and add a sticker to the canvas.                 |
| FR-10 | The user can select, move, resize and delete a sticker.                                |
| FR-11 | The user can export the edited photo to the device gallery.                            |
| FR-12 | The user can discard the edited photo after confirming and return to the camera.       |
| FR-13 | Leaving the editor with unsaved edits (Android back, iOS swipe) asks for confirmation. |

## 4. Non-functional requirements

| ID    | Requirement                                                                |
| ----- | -------------------------------------------------------------------------- |
| NFR-1 | Drawing stays smooth (target 60 fps) on a mid-range Android phone.         |
| NFR-2 | Photos are resized to a long edge of about 2048 px before editing.         |
| NFR-3 | Temp files are deleted after export or discard.                            |
| NFR-4 | No crashes when permissions are denied or revoked.                         |
| NFR-5 | TypeScript strict; lint, typecheck and related tests pass on every commit. |
| NFR-6 | Business logic in `store/`, `utils/`, `services/` is unit tested.          |

## 5. Acceptance criteria

1. **Permission:** First launch asks for access. If denied, the screen explains why and shows "Open settings". No crash or blank screen.
2. **Capture:** Tapping the shutter opens the editor with the photo the right way up. Going back returns to the camera (retake).
3. **Draw:** With the pen tool, strokes follow the finger smoothly in the chosen colour and size. Undo removes the last element. Clear all asks for confirmation.
4. **Stickers:** Tapping a sticker places it at the canvas centre. It can be dragged and pinched to resize. Tapping selects it; the delete button removes it. Undo covers sticker actions.
5. **Export:** The saved gallery image matches the screen (without selection UI), a toast confirms, and the editor resets.
6. **Discard:** A confirmation appears; confirming returns to the camera and deletes the temp file. The Android back button triggers the same confirmation when there are edits.

Phase 1 is complete when all six pass on one real iPhone and one mid-range Android phone.

## 6. Dependencies

| Package                                                                                                             | Added in step |
| ------------------------------------------------------------------------------------------------------------------- | ------------- |
| `expo`, `typescript`, `expo-router`                                                                                 | 1             |
| `eslint`, `eslint-config-expo`, `eslint-config-prettier`, `prettier`                                                | 2             |
| `husky`, `lint-staged`                                                                                              | 3             |
| `jest`, `jest-expo`, `@testing-library/react-native`                                                                | 4             |
| `nativewind`, `tailwindcss@^3`, `prettier-plugin-tailwindcss`, `react-native-safe-area-context`                     | 5             |
| `expo-font`, `expo-splash-screen`, `@expo-google-fonts/bricolage-grotesque`, `@expo-google-fonts/plus-jakarta-sans` | 6             |
| `expo-dev-client`                                                                                                   | 7             |
| `zustand`                                                                                                           | 12            |
| `expo-image-manipulator`, `expo-file-system`, `expo-media-library`                                                  | 14            |
| `expo-camera`                                                                                                       | 16            |
| `@shopify/react-native-skia`, `react-native-reanimated`, `react-native-gesture-handler`                             | 18            |

Install with `npx expo install` to get versions matching the Expo SDK.

## 7. Steps

Each step is focused on one thing and maps to one commit. See `CONVENTIONS.md` for the working agreement and definition of done. Track status in `PROGRESS.md`.

### Foundation

#### Step 1: Scaffold the project

- 1.1 Create an Expo app with the TypeScript template
- 1.2 Move to the `src/` layout (`src/app` for expo-router)
- 1.3 Enable `strict` in `tsconfig.json` and add the `@/*` path alias
- 1.4 Create the empty folder structure (`.gitkeep` files)

#### Step 2: Linting and formatting

- 2.1 ESLint flat config with the Expo preset and boundary rules
- 2.2 Prettier, `eslint-config-prettier`, `.prettierignore`, `.editorconfig`
- 2.3 Add `lint`, `lint:fix`, `format`, `format:check`, `typecheck` scripts
- 2.4 Format the codebase once

#### Step 3: Pre-commit hooks

- 3.1 Install Husky and add the `prepare` script
- 3.2 Configure lint-staged
- 3.3 Add `.husky/pre-commit` (lint-staged + typecheck)
- 3.4 Verify by staging a deliberately broken file (then revert)

#### Step 4: Unit testing setup

- 4.1 Install `jest-expo` and React Native Testing Library
- 4.2 Jest config, path alias mapping, setup file
- 4.3 One sample test; add related tests to lint-staged

#### Step 5: Styling system

- 5.1 Install NativeWind + `tailwindcss@^3`; Babel and Metro config
- 5.2 `global.css` and `nativewind-env.d.ts`
- 5.3 `constants/palette.js` + `tailwind.config.js` (colours, fonts, type scale)
- 5.4 Add `prettier-plugin-tailwindcss`

#### Step 6: Fonts and root layout

- 6.1 Install font packages and `expo-splash-screen`
- 6.2 `_layout.tsx`: load fonts, hold splash, `SafeAreaProvider`, light status bar

#### Step 7: Development build

- 7.1 Install `expo-dev-client`; set app name, bundle IDs, dark UI style in `app.json`
- 7.2 Add a development profile to `eas.json`; build and run on a device

#### Step 8: Navigation skeleton

- 8.1 Placeholder `camera-screen/` and `editor-screen/` with `index.ts`
- 8.2 `app/index.tsx` and `app/editor.tsx` re-exporting the screens
- 8.3 Stack settings (no header, dark background)

### Domain and infrastructure

#### Step 9: Domain types and constants

- 9.1 `types/editor.ts`, `types/photo.ts`, `types/sticker.ts`
- 9.2 `constants/colors.ts`, `brush-sizes.ts`, `canvas.ts`

#### Step 10: Utilities

- 10.1 `utils/id.ts`
- 10.2 `utils/geometry.ts` (fit rectangle, screen ↔ photo coordinates)
- 10.3 Unit tests

#### Step 11: Button components

- 11.1 `ui/button.tsx` (primary, secondary, ghost, danger)
- 11.2 `ui/icon-button.tsx`

#### Step 12: Feedback components

- 12.1 `ui/confirm-dialog.tsx`
- 12.2 `ui/toast.tsx` + `store/toast` + `useToast` (installs `zustand`)

#### Step 13: Service contracts and dependency injection

- 13.1 `types/services.ts` interfaces
- 13.2 `ServicesProvider` + `useServices`, mounted in `_layout.tsx`
- 13.3 Mocks in `services/__mocks__/`

#### Step 14: Expo service implementations

- 14.1 `services/expo/image-processor.ts`
- 14.2 `services/expo/file-store.ts`
- 14.3 `services/expo/image-saver.ts` (+ photo library permission text in `app.json`)
- 14.4 Wire in `services/index.ts` (composition root)
- 14.5 Unit tests with library mocks

#### Step 15: Editor store

- 15.1 Document slice
- 15.2 Tool slice
- 15.3 Selection slice
- 15.4 History slice
- 15.5 Compose in `store/editor/index.ts` with devtools; `reset()`; `selectors.ts`
- 15.6 Unit tests per slice

### Camera

#### Step 16: Camera permission

- 16.1 Install `expo-camera`; permission text via `app.json` plugin
- 16.2 `hooks/use-camera-permission.ts`
- 16.3 `shared/permission-gate.tsx`

#### Step 17: Photo capture

- 17.1 Camera preview in `camera-screen.tsx`, paused when unfocused
- 17.2 `shutter-button.tsx`
- 17.3 Capture → `imageProcessor.normalize` → `setPhoto` → navigate to editor

### Canvas and drawing

#### Step 18: Canvas dependencies

- 18.1 Install Skia, Reanimated, Gesture Handler; Reanimated Babel plugin
- 18.2 Wrap the root in `GestureHandlerRootView`

#### Step 19: Photo on the canvas

- 19.1 `hooks/use-canvas-layout.ts`
- 19.2 `editor-canvas.tsx` draws the photo with `fit="contain"`
- 19.3 Renderer registry contract + empty registry; canvas renders `elements`

#### Step 20: Pen tool

- 20.1 `utils/path.ts` (SkPath ↔ SVG string) with tests
- 20.2 `stroke-renderer.tsx` + registry entry
- 20.3 `Tool` contract + `use-pen-tool.ts`
- 20.4 Tool registry; gesture detector and live stroke preview in the canvas

#### Step 21: Drawing controls

- 21.1 `color-swatches.tsx`
- 21.2 `brush-sizes.tsx`
- 21.3 `toolbar.tsx` (tool switching, undo, clear all with confirm)
- 21.4 `editor-top-bar.tsx` layout (actions not wired)

### Stickers

#### Step 22: Sticker assets

- 22.1 Export stickers from Figma into `assets/stickers/`
- 22.2 `constants/stickers.ts` manifest

#### Step 23: Sticker sheet and placement

- 23.1 `ui/bottom-sheet.tsx`
- 23.2 `sticker-sheet.tsx` grid
- 23.3 `sticker-renderer.tsx` + registry entry
- 23.4 Tap to add at canvas centre

#### Step 24: Select tool

- 24.1 Hit-test helper in `geometry.ts` with tests
- 24.2 `use-select-tool.ts` (tap select, drag, pinch; one history entry per gesture)
- 24.3 Selection outline and delete button

### Finishing flows

#### Step 25: Export

- 25.1 `services/expo/image-exporter.ts`
- 25.2 `hooks/use-export-image.ts`
- 25.3 Wire the Export button

#### Step 26: Discard and unsaved-changes guard

- 26.1 `hooks/use-discard.ts`
- 26.2 `hooks/use-unsaved-changes-guard.ts`
- 26.3 Wire the Discard button

#### Step 27: Polish and documentation

- 27.1 Loading states and error toasts
- 27.2 Run acceptance criteria on two devices; fix failures
- 27.3 `README.md`: setup, scripts, architecture, extending tools/elements

## 8. Open questions

| #   | Question                                    | Default if unanswered  |
| --- | ------------------------------------------- | ---------------------- |
| 1   | Export: gallery, share sheet, or both?      | Gallery only           |
| 2   | Export format and resolution?               | PNG, screen resolution |
| 3   | Gallery import as a photo source?           | Not in Phase 1         |
| 4   | Portrait only or landscape too?             | Portrait only          |
| 5   | Expo allowed, or bare RN CLI required?      | Expo with dev build    |
| 6   | Standalone feature or part of a larger app? | Standalone             |

## 9. Prerequisites

- Sticker files exported from Figma before Step 22 (the Figma link cannot be accessed by the agent).
- A physical iPhone and Android phone for testing (simulators have no real camera).
- An Expo account for EAS development builds (Step 7).
