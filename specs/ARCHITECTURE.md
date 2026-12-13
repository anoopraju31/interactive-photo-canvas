# Architecture

## 1. Tech stack

| Concern               | Choice                                             | Notes                                                           |
| --------------------- | -------------------------------------------------- | --------------------------------------------------------------- |
| Framework             | React Native via **Expo** (development build)      | Expo Go cannot load the native modules we need                  |
| Language              | **TypeScript** (`strict`)                          |                                                                 |
| Routing               | `expo-router`                                      | File-based routes in `src/app`                                  |
| Styling               | **NativeWind 4** + **Tailwind CSS v3**             | NativeWind 4 does not support Tailwind v4. Pin `tailwindcss@^3` |
| State                 | **Zustand**                                        | One editor store composed from slices                           |
| Camera                | `expo-camera`                                      | Can be swapped for VisionCamera later                           |
| Canvas                | `@shopify/react-native-skia`                       | GPU 2D rendering + snapshots                                    |
| Gestures              | `react-native-gesture-handler`                     | Pan, pinch, tap                                                 |
| Animation / UI thread | `react-native-reanimated`                          | Live stroke and gesture state                                   |
| Image processing      | `expo-image-manipulator`                           | Orientation fix + resize                                        |
| Files                 | `expo-file-system`                                 | Temp files                                                      |
| Gallery               | `expo-media-library`                               | Save exported image                                             |
| Fonts                 | `expo-font`, `@expo-google-fonts/*`                | Bricolage Grotesque + Plus Jakarta Sans                         |
| Testing               | Jest (`jest-expo`) + React Native Testing Library  |                                                                 |
| Quality               | ESLint (flat config), Prettier, Husky, lint-staged | See `CONVENTIONS.md`                                            |

## 2. Folder structure

```
src/
  app/                              routes only, re-export screens
    _layout.tsx                     providers, fonts, splash
    index.tsx                       → CameraScreen
    editor.tsx                      → EditorScreen

  features/
    editor/                         editor engine (extension points)
      renderers/
        types.ts                    ElementRenderer<T> contract
        stroke-renderer.tsx
        sticker-renderer.tsx
        index.ts                    registry: element.type → renderer
      tools/
        types.ts                    Tool contract, ToolContext
        use-pen-tool.ts
        use-select-tool.ts
        index.ts                    registry: toolId → tool

  components/
    ui/                             primitives, no app knowledge
      button.tsx, icon-button.tsx, confirm-dialog.tsx, toast.tsx, bottom-sheet.tsx
    shared/                         composed, used by 2+ screens
      permission-gate.tsx, screen-header.tsx, services-provider.tsx
    screens/
      camera-screen/
        camera-screen.tsx, shutter-button.tsx, index.ts
      editor-screen/
        editor-screen.tsx, editor-canvas.tsx, toolbar.tsx,
        color-swatches.tsx, brush-sizes.tsx, sticker-sheet.tsx,
        editor-top-bar.tsx, index.ts

  hooks/
    use-services.ts, use-camera-permission.ts, use-canvas-layout.ts,
    use-export-image.ts, use-discard.ts, use-unsaved-changes-guard.ts, use-toast.ts

  store/
    editor/
      index.ts                      useEditorStore (slices + devtools)
      document-slice.ts, tool-slice.ts, selection-slice.ts, history-slice.ts
      selectors.ts
    toast/
      index.ts

  services/
    expo/
      image-processor.ts, file-store.ts, image-saver.ts, image-exporter.ts
    __mocks__/                      test doubles
    index.ts                        composition root: picks implementations

  assets/
    stickers/                       exported from Figma

  constants/
    palette.js                      single source of colours (Tailwind + Skia)
    colors.ts, brush-sizes.ts, canvas.ts, stickers.ts

  utils/
    id.ts, geometry.ts, path.ts

  types/
    editor.ts, photo.ts, sticker.ts, services.ts
```

### Folder roles

| Folder                           | Holds                                                     | May import                                                |
| -------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- |
| `app/`                           | Route files only                                          | `components/screens`                                      |
| `components/screens/*`           | Containers: wire store + hooks to presentational children | everything below                                          |
| `components/shared/`             | Composed components used by 2+ screens                    | `ui`, `hooks`, `store`, `types`, `constants`, `utils`     |
| `components/ui/`                 | Pure, styled primitives                                   | `constants`, `utils`, `types` only                        |
| `features/editor/`               | Renderer and tool registries                              | `store`, `types`, `constants`, `utils`, `hooks`           |
| `hooks/`                         | Orchestration and reusable logic                          | `store`, `services` (via `useServices`), `types`, `utils` |
| `store/`                         | Zustand stores, pure state logic                          | `types`, `constants`, `utils` only                        |
| `services/`                      | Platform/library adapters                                 | `types`, `constants`, `utils` only                        |
| `types/`, `constants/`, `utils/` | Shared building blocks                                    | nothing app-specific                                      |

The boundaries are enforced by ESLint `import/no-restricted-paths` (see `CONVENTIONS.md`).

```
app → screens → shared → ui
         ↓
  hooks / features → store
         ↓
     services (through interfaces)
         ↓
 types / constants / utils
```

## 3. SOLID in practice

| Principle                 | Applied as                                                                                                                                                                                                      |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Single responsibility** | One job per service (process, store files, save, export). One concern per store slice. Screens are containers; children are presentational (props in, UI out).                                                  |
| **Open/closed**           | The canvas renders through a **renderer registry** and handles input through a **tool registry**. New element types and tools are added as new files and registry entries; `editor-canvas.tsx` is not modified. |
| **Liskov substitution**   | All renderers satisfy `ElementRenderer<T>`, all tools satisfy `Tool`, all service implementations satisfy their interface. Mocks and real implementations are interchangeable.                                  |
| **Interface segregation** | Small, focused interfaces (`ImageProcessor`, `FileStore`, `ImageSaver`, `ImageExporter`). Components take only the props they use. Selectors return only the state they need.                                   |
| **Dependency inversion**  | Hooks and screens depend on interfaces in `types/services.ts`. Concrete Expo implementations are chosen once in `services/index.ts` and supplied by `ServicesProvider`.                                         |

## 4. Domain model

All canvas content is a single ordered list of elements. Array order is the draw order (last = on top).

```ts
// types/editor.ts
type BaseElement = { id: string; createdAt: number };

export type StrokeElement = BaseElement & {
  type: 'stroke';
  svgPath: string; // serializable; converted to SkPath at render time
  color: string;
  width: number;
};

export type StickerElement = BaseElement & {
  type: 'sticker';
  stickerId: string; // key into constants/stickers.ts
  x: number; // centre, canvas coordinates
  y: number;
  scale: number;
  rotation: number; // 0 in Phase 1, supported in Phase 2
};

export type CanvasElement = StrokeElement | StickerElement;

export type ToolId = 'pen' | 'sticker' | 'select';
```

```ts
// types/photo.ts
export type Photo = { uri: string; width: number; height: number };
```

Rules:

- Store data is **plain and serializable** (no `SkPath`, `SkImage`, or functions in the store). This makes persistence (drafts) a later drop-in.
- Coordinates are stored in **canvas space**. Conversion to photo space happens only at export (`utils/geometry.ts`).

## 5. State management (Zustand)

One store, `useEditorStore`, composed from slices:

| Slice     | State                                | Actions                                                                     |
| --------- | ------------------------------------ | --------------------------------------------------------------------------- |
| Document  | `photo`, `elements`                  | `setPhoto`, `addElement`, `updateElement`, `removeElement`, `clearElements` |
| Tool      | `activeTool`, `color`, `strokeWidth` | `setTool`, `setColor`, `setStrokeWidth`                                     |
| Selection | `selectedId`                         | `select`, `clearSelection`                                                  |
| History   | `past: CanvasElement[][]`            | `pushHistory`, `undo`; derived `canUndo`                                    |
| Root      | —                                    | `reset()` (the only way to clear everything)                                |

```ts
export const useEditorStore = create<EditorStore>()(
  devtools(
    (...a) => ({
      ...createDocumentSlice(...a),
      ...createToolSlice(...a),
      ...createSelectionSlice(...a),
      ...createHistorySlice(...a),
      reset: () => a[0](initialState),
    }),
    { name: 'editor' },
  ),
);
```

Rules:

1. **The in-progress stroke never goes into Zustand.** It lives in a Reanimated shared value while the finger moves and is committed with `addElement` on gesture end.
2. **History is snapshot-based.** Every mutating action that should be undoable calls `pushHistory()` first. For continuous gestures (sticker drag/pinch), push once at gesture start, then `updateElement` freely.
3. **Read with selectors.** `useEditorStore((s) => s.color)`; use `useShallow` for multiple values.
4. **The store is pure.** Slices never call services. Hooks call a service, then call store actions.
5. Phase 1 uses no `persist` and no `immer`. Both can be added without changing the public API.

A small separate `store/toast` holds toast messages.

## 6. Extension points (registries)

### Renderers

```ts
// features/editor/renderers/types.ts
export type ElementRenderer<T extends CanvasElement> = React.FC<{
  element: T;
  isSelected: boolean;
  canvasSize: Size; // stickers are sized relative to the canvas width
}>;

// features/editor/renderers/index.ts
export const renderers: {
  [K in CanvasElement['type']]: ElementRenderer<Extract<CanvasElement, { type: K }>>;
} = {
  stroke: StrokeRenderer,
  sticker: StickerRenderer,
};
```

The mapped type makes TypeScript fail the build if a new element type is added without a renderer.

### Tools

```ts
// features/editor/tools/types.ts
export type ToolContext = { canvasSize: Size };
export type ToolHandle = {
  gesture: PanGesture | ComposedGesture; // Gesture Handler 3 hook API
  overlay?: ReactNode; // Skia nodes above the elements, e.g. the live stroke
};
export interface Tool {
  id: ToolId;
  useTool(ctx: ToolContext): ToolHandle;
}
```

The canvas asks the registry for the active tool, attaches its gesture to a single `GestureDetector` and draws its overlay. Only one tool's gesture is active at a time, which avoids drawing/sticker gesture conflicts. The tool surface is keyed by the tool id, so switching tools remounts it and each tool can use its own hooks.

## 7. Services and dependency injection

```ts
// types/services.ts
export interface ImageProcessor {
  normalize(uri: string): Promise<Photo>;
}
export interface FileStore {
  writeBase64(data: string, ext: 'png' | 'jpg'): Promise<string>;
  remove(uri: string): Promise<void>;
}
export interface ImageSaver {
  requestPermission(): Promise<boolean>;
  save(uri: string): Promise<void>;
}
export interface ImageExporter {
  export(image: SkImage): Promise<string>;
}

export type Services = {
  imageProcessor: ImageProcessor;
  fileStore: FileStore;
  imageSaver: ImageSaver;
  imageExporter: ImageExporter;
};
```

- `services/index.ts` is the **composition root**: the only file that imports concrete implementations.
- `ServicesProvider` (in `components/shared`) supplies them through React context; `useServices()` reads them.
- Tests render with a provider holding mocks from `services/__mocks__/`.
- Camera capture itself stays in the camera screen (it needs the `CameraView` ref); only post-processing goes through `ImageProcessor`.

## 8. Main flows

### Capture

```
CameraScreen → takePictureAsync() → imageProcessor.normalize(uri)
  → editorStore.setPhoto(photo) → router.push('/editor')
```

`normalize` fixes EXIF orientation and resizes to a long edge of about 2048 px to limit memory use.

### Draw

```
Pan start  → shared value path.moveTo
Pan update → path.lineTo (UI thread, live preview)
Pan end    → pushHistory → addElement({ type: 'stroke', svgPath, color, width })
```

### Sticker

```
StickerSheet tap → pushHistory → addElement(sticker at canvas centre)
Select tool: tap → select(id); drag/pinch start → pushHistory; update → updateElement
```

### Export

```
useExportImage:
  imageSaver.requestPermission()
  → canvasRef.makeImageSnapshot()
  → imageExporter.export(image)       (encode PNG → fileStore.writeBase64)
  → imageSaver.save(uri)
  → toast "Saved to gallery" → fileStore.remove(temp files) → reset() → back to camera
```

### Discard

```
useDiscard: confirm → fileStore.remove(photo.uri) → reset() → back to camera
useUnsavedChangesGuard: intercepts Android back / iOS swipe when elements.length > 0
```

## 9. Canvas layering

```
<Canvas ref={canvasRef}>
  <Image image={photo} fit="contain" rect={fitRect} />   // layer 1: photo
  {elements.map(el => renderers[el.type])}               // layer 2: strokes + stickers, in order
  <LiveStroke path={sharedPath} />                       // layer 3: in-progress stroke
  <SelectionOutline />                                   // layer 4: UI only
</Canvas>
```

The selection outline is hidden during snapshot (cleared selection before export) so it never appears in the saved image.

## 10. Known constraints

- NativeWind classes do not apply inside a Skia `<Canvas>`. Skia elements receive raw values from `constants/palette.js`.
- `GestureHandlerRootView` must wrap the app root.
- The Reanimated Babel plugin must be listed last.
- Phase 1 export is at screen resolution. Full resolution needs an off-screen `Skia.Surface` and scaling by `photoWidth / canvasWidth` (Phase 2).
