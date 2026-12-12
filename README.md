# calender

A React component package starter using TypeScript, TSX, npm, and ES modules. The package name is `calender`.

## Usage

After installing this package in a React app:

```tsx
import { Calender } from 'calender';

export function App() {
  return <Calender className="my-calendar">My calendar</Calender>;
}
```

`Calender` is a starter component, ready for your calendar UI implementation. It accepts standard div props and children. React 18 or 19 is required as a peer dependency; the consuming app supplies React.

## Development

```sh
npm install
npm run dev
```

Build your component in `src/Calender.tsx`, add other components in `src/`, and export the public API from `src/index.ts`.
Use `.js` extensions in relative imports (for example, `export { example } from './example.js'`), so compiled imports work in Node.js.

## Commands

- `npm run dev`: compile whenever source files change.
- `npm run typecheck`: check types without generating files.
- `npm run build`: clean and generate JavaScript and type declarations in `dist/`.
- `npm run clean`: remove generated output.
- `npm pack --dry-run`: build and preview the package contents.
- `npm pack`: build and create an installable package archive.

The package exposes `dist/index.js` and its TypeScript declarations through the root export. Consumers use ES module imports.
React stays an external dependency and is not bundled into the output.

To try the package locally, run `npm pack` and install the resulting archive in a React app with `npm install /path/to/calender-0.1.0.tgz`.

## Publishing

Before publishing, choose an available package name (or a scoped name), fill in the description and author, and choose a license. The starter uses `UNLICENSED` until you decide.

Run `npm run typecheck` and `npm pack --dry-run`, then publish with `npm publish` when ready. The `prepack` script builds the package automatically.
