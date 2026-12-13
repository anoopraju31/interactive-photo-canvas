# Progress

Current phase: **Phase 1** ([spec](phases/PHASE-1.md))
Current step: **Step 23: Sticker sheet and placement**

Status legend: ⬜ Not started · 🟡 In progress · 🔍 In review · ✅ Done (committed) · ⏸ Blocked

Update this file after every commit: set the status, fill in the commit message and date, and move "Current step".

## Phase 1

| Step | Title                             | Status | Commit message                                                                  | Date       |
| ---- | --------------------------------- | ------ | ------------------------------------------------------------------------------- | ---------- |
| 1    | Scaffold the project              | ✅     | chore(app): scaffold expo app with router, strict typescript and src layout     | 2026-12-13 |
| 2    | Linting and formatting            | ✅     | chore(config): add eslint and prettier with boundary rules                      | 2026-12-13 |
| 3    | Pre-commit hooks                  | ✅     | chore(config): add husky pre-commit hook with lint-staged                       | 2026-12-13 |
| 4    | Unit testing setup                | ✅     | chore(config): add jest with jest-expo and react native testing library         | 2026-12-13 |
| 5    | Styling system                    | ✅     | chore(config): add nativewind and tailwind design tokens                        | 2026-12-13 |
| 6    | Fonts and root layout             | ✅     | feat(app): load brand fonts and set up root layout                              | 2026-12-13 |
| 7    | Development build                 | ✅     | chore(config): add expo dev client and eas development profile                  | 2026-12-13 |
| 8    | Navigation skeleton               | ✅     | feat(app): add camera and editor route skeleton                                 | 2026-12-13 |
| 9    | Domain types and constants        | ✅     | feat(editor): add domain types and editor constants                             | 2026-12-13 |
| 10   | Utilities                         | ✅     | feat(editor): add id and geometry utilities with tests                          | 2026-12-13 |
| 11   | Button components                 | ✅     | feat(ui): add button and icon button components                                 | 2026-12-13 |
| 12   | Feedback components               | ✅     | feat(ui): add confirm dialog and toast with zustand store                       | 2026-12-13 |
| 13   | Service contracts and DI          | ✅     | feat(services): add service contracts and services provider                     | 2026-12-13 |
| 14   | Expo service implementations      | ✅     | feat(services): add expo image processor, file store and image saver            | 2026-12-13 |
| 15   | Editor store                      | ✅     | feat(store): add editor store with document, tool, selection and history slices | 2026-12-13 |
| 16   | Camera permission                 | ✅     | feat(camera): add camera permission hook and permission gate                    | 2026-12-13 |
| 17   | Photo capture                     | ✅     | feat(camera): add camera preview, shutter and capture flow                      | 2026-12-13 |
| 18   | Canvas dependencies               | ✅     | chore(deps): add skia and gesture handler with jest support                     | 2026-12-13 |
| 19   | Photo on the canvas               | ✅     | feat(editor): render captured photo on a skia canvas with renderer registry     | 2026-12-13 |
| 20   | Pen tool                          | ✅     | feat(editor): add pen tool with live stroke preview                             | 2026-12-13 |
| 21   | Drawing controls                  | ✅     | feat(editor): add colour swatches, brush sizes, toolbar and top bar             | 2026-12-13 |
| 22   | Sticker assets                    | ✅     | feat(stickers): add svg sticker library and manifest                            | 2026-12-13 |
| 23   | Sticker sheet and placement       | 🔍     |                                                                                 |            |
| 24   | Select tool                       | ⬜     |                                                                                 |            |
| 25   | Export                            | ⬜     |                                                                                 |            |
| 26   | Discard and unsaved-changes guard | ⬜     |                                                                                 |            |
| 27   | Polish and documentation          | ⬜     |                                                                                 |            |

## Acceptance criteria

| #   | Criterion  | iOS | Android |
| --- | ---------- | --- | ------- |
| 1   | Permission | ⬜  | ⬜      |
| 2   | Capture    | ⬜  | ⬜      |
| 3   | Draw       | ⬜  | ⬜      |
| 4   | Stickers   | ⬜  | ⬜      |
| 5   | Export     | ⬜  | ⬜      |
| 6   | Discard    | ⬜  | ⬜      |

## Decision log

| Date       | Decision                                                              | Reason                                    |
| ---------- | --------------------------------------------------------------------- | ----------------------------------------- |
| 2026-12-13 | Expo with development build                                           | Native modules needed; keeps Expo tooling |
| 2026-12-13 | `expo-camera` over VisionCamera                                       | Still-photo capture only; simpler setup   |
| 2026-12-13 | Skia for the canvas                                                   | GPU drawing, layering, snapshots          |
| 2026-12-13 | Zustand, one editor store with slices                                 | Simple, testable, scalable                |
| 2026-12-13 | NativeWind 4 + Tailwind v3                                            | NativeWind 4 does not support Tailwind v4 |
| 2026-12-13 | Single `elements` list with discriminated union                       | New element types without store changes   |
| 2026-12-13 | Renderer and tool registries                                          | Open/closed extension points              |
| 2026-12-13 | Services behind interfaces + `ServicesProvider`                       | Dependency inversion, testability         |
| 2026-12-13 | Snapshot-based undo                                                   | Simple; redo is a small addition          |
| 2026-12-13 | Dark-only UI, Grape/Bubblegum/Lime palette, Bricolage + Jakarta fonts | Young, vibrant look; photo stands out     |
| 2026-12-13 | Conventional Commits, one commit per step, developer commits          | Easy review                               |

## Notes

_Add blockers, deviations from the spec, and follow-ups here._

- Step 1: scaffolded on Expo SDK 58 (RN 0.88, TS 6). `react-native-safe-area-context` installed in Step 1 (Expo Router requires it), not Step 5.
- Before Step 5: confirm NativeWind 4 works with the Reanimated version in SDK 58. (`palette.js` is fine: Expo's base tsconfig already sets `allowJs`.)
- Before Step 13: `ImageExporter` uses `SkImage`, but Skia is installed in Step 18. Add that interface in Step 25 instead.
- Before Step 14: check the SDK 58 `expo-file-system` API.
- Clear all is undoable as one history entry (decided in Step 15; FR-7 did not specify).
- Step 2: added `react-dom` (matching `react`) to fix an npm peer conflict from Expo Router web tabs; added `eslint-import-resolver-typescript` so import rules resolve `@/`; `no-explicit-any` scoped to TS files; added `.gitattributes` (LF) so `format:check` passes on Windows checkouts. `prettier-plugin-tailwindcss` is left for Step 5.
- Step 3: lint-staged runs eslint and prettier only; the related-tests command is added in Step 4 with Jest. Hook check (3.4) is left to the developer.
- Step 4: TS 6 no longer auto-includes `@types/*`, so `tsconfig.json` sets `types: ["jest"]`. RNTL 14 needs `test-renderer` and has async `render`. Jest packages installed with `npm i -D` (`expo install` puts them in `dependencies`). `src/__tests__/smoke.test.tsx` is temporary; remove it when real tests land (Step 10).
- Step 5: NativeWind 4.2 needs Reanimated, so `react-native-reanimated` + `react-native-worklets` are installed here instead of Step 18. `babel-preset-expo` added as a dev dep (custom `babel.config.js` must resolve it). `nativewind-env.d.ts` also references `expo/types` (declares `*.css`; TS 6 checks side-effect imports). Tailwind colours are replaced, not extended, so only palette tokens exist; `fontWeight` core plugin is disabled so `font-bold`/`font-medium` are family tokens only. Expo CLI adds `nativewind-env.d.ts` to tsconfig `include` on start (harmless).
- Step 6: fonts imported per weight (`@expo-google-fonts/<family>/<weight>`) so only the 5 used faces are bundled. Splash uses named imports (`import/namespace` cannot follow its platform re-exports). On a font load error the app renders with system fonts instead of hanging on the splash. Splash colour and dark `userInterfaceStyle` are left for Step 7 (`app.json`).
- Step 7: bundle ID `com.anoopraju.interactivephotocanvas` (iOS + Android) is a default; confirm before the first store build, it cannot change after publishing. `supportsTablet: false` (portrait phone app). Splash and root background use `ink-950`. Icons are still the template defaults. The EAS build and on-device run (7.2) are done by the developer. As of Step 8, `eas init` has not been run (no `extra.eas.projectId` in `app.json`).
- Step 8: placeholder screens have temporary links (camera → editor, editor → back) to exercise navigation; they are replaced in Steps 17 and 26. Stack uses `palette.ink[950]` for `contentStyle` so no white flash between screens.
- Step 9: values not in the spec, chosen as defaults: brush sizes 4 / 8 / 16 pt (default 8), default pen colour white, sticker pinch scale 0.25–4, selection dash 6/4 with 6 pt padding. `PEN_COLORS` and `BRUSH_SIZES` carry a `label` for accessibility. Sticker `rotation` is in radians. Added shared `Size`, `Point`, `Rect` types to `types/editor.ts` for geometry (Step 10).
- Step 10: removed the temporary smoke test. `geometry.ts` also has `photoScale`, `rectCenter` and `clamp` (needed for export scaling, sticker placement and pinch limits). Hit-testing is still Step 24.1. `coverage/` is not in `.gitignore` yet.
- Step 11: added `@expo/vector-icons` (not bundled in SDK 58) using Feather, and `expo-asset` (required by `expo-font` at runtime; its config plugin was added to `app.json`). Buttons are 44 pt tall (`min-h-11`), use `active:scale-[0.97]`, and `Button` has a `loading` state for Export. Small component tests added for press, disabled, loading and accessibility state.
- Step 12: `ui/` cannot read stores, so `ui/toast.tsx` is presentational and a new `components/shared/toast-host.tsx` reads `store/toast`, runs the 2.5 s auto-hide and is mounted in `_layout.tsx`. Toast types live in `types/toast.ts`. A newer toast replaces the current one; `hide(id)` ignores stale ids. The toast animates with RN `Animated`, not Reanimated, because Reanimated 4.7 fails to load under Jest. **Step 18 must fix this**: with Jest, `initializers.native.ts` calls `setCSSEventHandler` on the JS fallback module, which throws even through `react-native-reanimated/mock`. `jest.setup.ts` now mocks `react-native-safe-area-context`.
- Step 13: `ImageExporter` left out of `Services` until Step 25 (needs Skia `SkImage`). `services/index.ts` (composition root) exists now with placeholder implementations that throw `ServiceError('not-implemented')`, so the provider can be mounted; Step 14 swaps in the Expo ones. Typed errors: `ServiceError` + `isServiceError` in `services/errors.ts`, codes in `types/services.ts`. `ServicesContext` lives in `hooks/use-services.ts` (hooks must not import components). Mock factory: `services/__mocks__/create-mock-services.ts`.
- Step 14: SDK 58 APIs: `ImageManipulator.manipulate(uri, { maxWidth, maxHeight })` (downsamples while decoding) + `renderAsync`/`saveAsync`; expo-file-system `File`/`Paths.cache`; expo-media-library new API (`requestPermissionsAsync(true, ['photo'])`, `Asset.create`) because the old functions throw at runtime in SDK 58. Normalized photo is JPEG at `PHOTO_JPEG_QUALITY` 0.9. `normalize` does not delete the original capture; the capture hook (Step 17) should remove it with `fileStore.remove`. EXIF orientation is assumed to be baked in by the manipulator: verify on device in Step 17. Jest `testTimeout` raised to 15 s (coverage runs timed out). **Follow-up (before store release):** the media-library plugin adds `READ_MEDIA_IMAGES` and `READ/WRITE_EXTERNAL_STORAGE` on Android; write-only saving may not need them, and Play restricts `READ_MEDIA_IMAGES`. Test on device, then consider `android.blockedPermissions`.
- Step 15: history rule: discrete actions (`addElement`, `removeElement`, `clearElements`) call `pushHistory()` themselves; `updateElement` does not, so gestures call `pushHistory()` once at start. `removeElement`/`clearElements`/`undo`/`setTool` keep the selection valid (cleared if its element is gone; tool switch clears it). History capped at `MAX_HISTORY` 50. Slice and store types in `store/editor/types.ts`; `test-helpers.ts` has fixtures and `resetEditorStore`. Devtools enabled in dev and no-ops without the Redux DevTools extension. Selectors: `selectCanUndo`, `selectHasEdits`, `selectSelectedElement`.
- Step 16: `expo-camera` config plugin added by hand (`expo install` did not add it) with the camera message and microphone off (no `RECORD_AUDIO`, no mic usage string). Permission states: `loading` / `undetermined` / `denied` (can ask again) / `blocked` (Settings only) / `granted`. The hook re-checks on return to foreground, so changes in Settings apply without a restart. `PermissionGate` takes the status as a prop (no store or hook inside) so it can be reused, e.g. for photo library access. `CameraScreen` wraps its placeholder in the gate; Step 17 replaces the placeholder. The hook uses `expo-camera` directly (no service): permission UI is part of the camera screen per ARCHITECTURE.md §7.
- Step 17: capture logic is in a new `hooks/use-capture-photo.ts` (screen stays a container). `skipProcessing` stays off, so the camera returns correctly oriented pixels (resolves the Step 14 orientation question; still confirm on device). Each capture deletes the raw file and the previous photo, then `reset()` + `setPhoto()`. Errors show "Couldn't take the photo. Try again." `CameraView` is unmounted when the screen is not focused (the `active` prop is iOS-only); the shutter waits for `onCameraReady` after each remount. The wireframe's top-left [x] is left out: the camera is the root screen, so there is nothing to close. The editor still shows a placeholder until Step 19.
- Step 18: installed Skia 2.14 and Gesture Handler 3.3. No Reanimated Babel plugin added (18.1): `babel-preset-expo` already adds the Worklets plugin when the package is installed, and listing it again would run it twice. **Jest fix for Reanimated (from Step 12):** `jest.resolver.js` swaps Reanimated's `initializers.native` for the portable file (it throws under Jest), and `jest.setup.ts` mocks Worklets and Reanimated with their shipped mocks. Gesture Handler's and Skia's jest setup files are in `setupFiles`; Skia is added to `transformIgnorePatterns`. Tests that need real Skia (CanvasKit) add the docblock `@jest-environment @shopify/react-native-skia/jestEnv.js`. **Skia 2.x API change:** `SkPath` is immutable; build paths with `Skia.PathBuilder.Make()` … `.build()`. Step 20 (`utils/path.ts`, live stroke) must use the builder.
- Step 19: the Skia canvas is sized to the photo (largest photo-shaped rect that fits, centred, rounded `md`) instead of filling the area with a letterboxed photo. Canvas space = photo display space, strokes cannot fall outside the photo, and a snapshot is exactly photo + edits (simplifies Step 25). The renderer registry keeps the strict mapped type from day one with `null`-rendering placeholders for `stroke` and `sticker` (replaced in Steps 20 and 23); `CanvasElementView` dispatches by `type`. `features/editor/renderers/index.tsx` is `.tsx` (it renders JSX). Editor redirects to the camera if there is no photo. In Jest, NativeWind drops inline `style` on views that also have `className`, so assert sizes on non-className elements.
- Step 20: Gesture Handler 3 hook API (`usePanGesture`; the `Gesture.Pan()` builder is legacy in v3); callbacks are auto-workletized. The live stroke is an SVG string in a shared value (`.get()`/`.set()`, required by the React Compiler lint) parsed by a derived value each move; on release the same string becomes `svgPath` (no SkPath → string conversion). Points are clamped to the canvas; coordinates rounded to 0.1. Tool contract extended: `useTool(ctx)` returns `{ gesture, overlay? }` (overlay = Skia nodes above elements, e.g. live stroke) instead of only a gesture. The canvas keys its tool surface by `activeTool`, so switching tools remounts it and hook order stays stable. `ToolGesture = PanGesture | ComposedGesture`; `sticker`/`select` use a disabled pan placeholder until Steps 23/24. Pure helpers `buildStroke`/`clampToCanvas` in `tools/stroke.ts`. **Check on device:** a tap without movement may not activate the pan, so tap-to-dot may not draw.
- Step 21: undo is in the top bar (DESIGN.md wireframe) rather than the toolbar (spec 21.3), and it works now. Discard and Export render disabled until Steps 26 and 25 pass handlers. The Stickers tool button is disabled until Step 23. Clear all confirm: "Clear everything?" / "This removes all drawings and stickers. You can undo it." / Cancel · Clear (danger); disabled on an empty canvas. Swatches and sizes are radio groups for screen readers; the pen row has a fixed height (canvas does not jump when it hides) and 8 pt side padding so 8 × 44 pt targets fit a 375 pt wide phone.
- Step 22: 8 SVG stickers from Figma (120 pt wide viewBoxes; only paths, groups, rects, clip paths, fills, strokes and opacity). `StickerDefinition` gained `format: 'svg' | 'png'` so a sticker that needs effects can fall back to PNG. Manifest order puts positive stickers first. `constants/stickers.test.ts` checks every file is listed, sizes match each viewBox, and no unsupported SVG features are used. DESIGN.md §11 updated (SVG, export settings, allowed features) and the §6.4 wireframe labels. SVG drawing can only be checked on device (Skia's Jest environment cannot draw SVG).
- Step 23: sticker `scale` 1 = default size (40% of canvas width), so renderers get `canvasSize` (added to `ElementRendererProps`); `stickerRect` in `geometry.ts` gives the drawn rect and will be reused for hit-testing in Step 24. Decoded stickers are cached per app session in `features/editor/stickers/` (new folder: asset cache + `StickerGraphic`, shared by the canvas renderer and the sheet thumbnails), because the canvas remounts its elements on every tool switch and they would otherwise reload and flicker. The Stickers toolbar button opens the sheet instead of selecting a `sticker` tool (it shows active while the sheet is open); the `sticker` tool id stays registered with the no-op tool. Picking calls `placeSticker`: add at canvas centre (one undo step), switch to Select, select the new sticker. The bottom sheet fades its backdrop with the Modal and slides the sheet up with a Reanimated entering animation (250 ms ease-out); on close both fade. `rotation` is not applied (always 0 in Phase 1). Sticker drawing itself is only checkable on device.
