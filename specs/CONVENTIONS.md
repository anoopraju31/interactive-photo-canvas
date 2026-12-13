# Conventions

## 1. Working agreement

- Work is done **one step at a time** from the current phase spec (`specs/phases/PHASE-N.md`).
- Each step is focused on **a single thing** and maps to **one commit**.
- The agent implements a step, stops, and lists changed files. It does **not** start the next step until asked.
- **The agent never runs git commands that change history** (`commit`, `push`, `rebase`, `reset`, etc.). The developer reviews and commits.
- Before committing, the developer asks the agent for a commit message. The agent replies with a single Conventional Commit line (and an optional short body).
- After each commit, `specs/PROGRESS.md` is updated.

## 2. Definition of done (per step)

- [ ] `npm run lint` passes with zero warnings
- [ ] `npm run typecheck` passes
- [ ] `npm test` passes; new logic in `store/`, `utils/`, `services/` has tests
- [ ] App builds and runs on a device
- [ ] Diff contains only that step's changes
- [ ] `PROGRESS.md` updated

## 3. Commit messages

Format: [Conventional Commits](https://www.conventionalcommits.org/)

```
<type>(<scope>): <short summary in imperative, lowercase, no period>
```

| Type       | Use for                              |
| ---------- | ------------------------------------ |
| `feat`     | New user-facing behaviour            |
| `fix`      | Bug fix                              |
| `chore`    | Tooling, config, dependencies        |
| `refactor` | Code change without behaviour change |
| `test`     | Adding or changing tests only        |
| `docs`     | Documentation only                   |
| `style`    | Formatting only                      |

Scopes: `app`, `camera`, `editor`, `store`, `services`, `ui`, `stickers`, `config`, `deps`, `specs`.

Examples:

```
chore(config): add eslint and prettier
feat(editor): add pen tool with live stroke preview
test(store): cover history slice undo
```

## 4. Naming

| Thing              | Convention                            | Example                                 |
| ------------------ | ------------------------------------- | --------------------------------------- |
| Folders            | kebab-case                            | `editor-screen/`                        |
| Files              | kebab-case                            | `color-swatches.tsx`, `use-pen-tool.ts` |
| Components         | PascalCase export                     | `export function ColorSwatches()`       |
| Hooks              | `use` + camelCase                     | `useCanvasLayout`                       |
| Types / interfaces | PascalCase, no `I` prefix             | `ImageSaver`, `CanvasElement`           |
| Constants          | SCREAMING_SNAKE_CASE for fixed values | `PEN_COLORS`, `MAX_STROKE_WIDTH`        |
| Store slices       | `create<Name>Slice`                   | `createHistorySlice`                    |
| Tests              | `<file>.test.ts(x)` next to the file  | `geometry.test.ts`                      |

## 5. TypeScript

- `strict: true`. No `any` (lint error); use `unknown` and narrow.
- Prefer `type` for unions and data shapes, `interface` for service/tool contracts.
- Use discriminated unions (`type` field) for variants; exhaustive `switch` with a `never` check.
- Export types from `types/`; do not redeclare them locally.
- Use `as const` for constant arrays used as unions.
- Path alias `@/` for everything under `src/`. No `../../` beyond one level.

## 6. Components

- **Named exports** only (route files under `app/` are the exception: they need a default export).
- **Containers vs presentational.** Screen files (`*-screen.tsx`) read the store and hooks and pass props down. Child components receive props and render; they do not read the store unless they are a clear, self-contained unit (e.g. `toolbar.tsx` may read tool state).
- One component per file. Small private sub-components may live in the same file if not reused.
- Props type named `<Component>Props` and declared above the component.
- No inline business logic in JSX; extract to a hook.
- Each screen folder has an `index.ts` that exports only the screen.

## 7. Styling

- Use NativeWind `className` for all RN views and text.
- Use **design tokens only** (`bg-ink-950`, `text-lime`, `font-display`). No raw hex values in components.
- Skia elements cannot use `className`; import values from `constants/palette.js` / `constants/colors.ts`.
- Switch font **families**, not weights (`font-bold` maps to the `PlusJakartaSans_700Bold` family). Do not use Tailwind's weight classes like `font-semibold` on text.
- Class order is handled by `prettier-plugin-tailwindcss`.

## 8. State (Zustand)

- Always use selectors: `useEditorStore((s) => s.color)`. Use `useShallow` for multiple fields.
- Never put non-serializable values (`SkPath`, `SkImage`, functions) in state.
- Slices never import services or components.
- Undoable actions call `pushHistory()` before mutating.
- `reset()` is the only way to clear editor state.

## 9. Services

- Every service implements an interface from `types/services.ts`.
- Only `services/index.ts` imports concrete implementations.
- Consume services with `useServices()`; never import `services/expo/*` from components or hooks.
- Services throw typed errors; hooks catch them and show a toast.

## 10. Testing

- Unit test: store slices, utils, services (with library mocks), hooks with logic.
- Component tests only where behaviour matters (permission gate, confirm dialog).
- Render with a test `ServicesProvider` holding mocks from `services/__mocks__/`.
- Pre-commit runs tests related to staged files.

## 11. Linting, formatting and pre-commit hooks

### ESLint (`eslint.config.js`)

```js
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  { ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*', 'coverage/*'] },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'import/no-cycle': 'error',
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/components/ui',
              from: ['./src/store', './src/services', './src/features', './src/hooks'],
            },
            { target: './src/store', from: ['./src/components', './src/services', './src/hooks'] },
            { target: './src/services', from: ['./src/components', './src/store', './src/hooks'] },
          ],
        },
      ],
    },
  },
]);
```

### Prettier (`.prettierrc`)

```json
{
  "singleQuote": true,
  "semi": true,
  "trailingComma": "all",
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

### Scripts (`package.json`)

```json
{
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "typecheck": "tsc --noEmit",
    "test": "jest",
    "prepare": "husky"
  },
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": [
      "eslint --fix --max-warnings=0",
      "prettier --write",
      "jest --bail --findRelatedTests --passWithNoTests"
    ],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```

### Husky (`.husky/pre-commit`)

```sh
npx lint-staged
npm run typecheck
```

Commits are blocked on lint errors or warnings, type errors, or failing related tests. Do not bypass with `--no-verify`.

## 12. Dependencies

- Install Expo-compatible versions with `npx expo install <pkg>`.
- `tailwindcss` stays on `^3` while on NativeWind 4.
- Each new dependency is added in the step that first needs it and recorded in the phase spec.
