# Shamsi calendar prototype

The `demo/` app is independent of the library starter; no package build or publication is needed.

```sh
npm install
npm run demo
```

Open http://localhost:5173. On a phone on the same network, use the Network URL Vite prints (allow port 5173 through your local firewall if needed).

- `npm run demo:build`: typecheck and build only the browser demo.
- `npm run demo:typecheck`: check the demo types.
- `npm test`: Playwright Chrome tests at desktop and mobile viewport sizes. Chrome defaults to `/usr/bin/google-chrome`; set `CHROME_PATH` if installed elsewhere.
- `npm run typecheck`: existing library typecheck, without emitting a package.

The optional DOB uses YYYY/MM/DD or YYYY-MM-DD input, accepting Persian, Arabic-Indic, and Latin digits. Supported years start at Shamsi 1200; future birth dates are rejected. Today is determined in Asia/Kabul. Save parses the current draft and rejects invalid text without submitting a prior value. Empty Save writes null. Load sample loads the synthetic Gregorian `1996-05-15`. Reset clears only the draft; the saved panel remains. Saves are in React memory and disappear on refresh.

Conversion uses **jalaali-js's Borkowski algorithm**, independent of display language: https://github.com/jalaali/jalaali-js. Both locale choices use this same rule, with explicit Afghan Dari and Iranian Persian month-name tables. Calendar arithmetic, leap years, month lengths, and conversion are delegated to the library. No timestamp is stored.

**Open validation case:** 1 Hamal 1371 has a reported March 20 versus March 21, 1992 discrepancy. The chosen library returns March 21. Historical Afghan accuracy has not been established; the test records this implementation's output, not an authoritative Afghan result. This remains open and does not block the UI prototype.

Browser tests cover direct year selection, unchanged dates across locale switches, invalid input followed by Save, digit scripts, clearing/resetting, empty opening, keyboard navigation, and viewport overflow. Actual phone hardware, assistive technology, cross-browser behavior, and historical Afghan calendar validation remain manual follow-up work.

---

## Original library starter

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
