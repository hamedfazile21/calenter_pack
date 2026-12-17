# Calender

A React + TypeScript date picker with Persian (default), Gregorian, and Arabic (civil Hijri) calendars. It supports Persian (`fa`, default), Dari (`fa-AF`), English (`en`), and Arabic (`ar`), Afghan month names for Persian, polished default styles, dropdown and modal views, and per-part customization. React 18 or 19 is required.

```tsx
import { useState } from 'react';
import { Calender } from 'calender';

export function App() {
  const [date, setDate] = useState<string | null>(null);
  return (
    <Calender
      value={date}
      onChange={setDate}
      name="dateOfBirth"
      view="dropdown" // or "modal"
      locale="fa" // default; or "en", "fa-AF", "ps-AF", "ar"
      calendar="persian" // or "gregorian", "arabic"
      clearable
      allowFuture={false} // Birth dates cannot be in the future
    />
  );
}
```

Pass each option directly as a React prop. Styles are included automatically; no CSS import is needed.

## Values and forms

`value`, `defaultValue`, `onChange`, and the hidden form field use the selected calendar’s date in `YYYY-MM-DD` with Latin digits by default. For example, the same day is `1375-02-26` in Persian, `1996-05-15` in Gregorian, and `1416-12-26` in civil Hijri. When migrating from Gregorian-only values, convert stored dates before passing them to a Persian or Hijri calendar.

`minDate`, `maxDate`, `isDateDisabled`, `data-date`, and the day styling callback’s `date` keep using Gregorian ISO dates so restrictions and selectors remain stable across calendars.

The visible input uses the selected calendar’s `YYYY/MM/DD` and accepts the configured digits as well as Latin, Persian, and Arabic-Indic digits. Empty or invalid input emits `null`; invalid text remains visible, sets `aria-invalid`, and blocks native form submission. `onInvalid` reports invalid edits. `name` adds a hidden field containing the valid selected-calendar date or an empty string.

Use `value` + `onChange` for a controlled date or `defaultValue` for an uncontrolled date. To control the draft text too, use `inputValue` + `onInputChange`; the caller must update that text when changing the date externally. Do not switch between controlled and uncontrolled modes during a component's lifetime.

## Props

| Prop | Default / behavior |
| --- | --- |
| `view` | `'dropdown'`; also `'modal'`. Clicking the input or calendar button opens it. |
| `calendar` | `'persian'` (default), `'gregorian'`, or `'arabic'` (civil Hijri). Changes the input, month/year pickers, and day grid. Determines the calendar used for the returned date. |
| `type` | `'input'` (default) opens the popup from an editable field. `'button'` shows a date or placeholder button. `'calender'` always displays the calendar inline without a trigger. |
| `showMonth`, `showYear` | Both default to `true`. Set either to `false` to hide its heading and picker. The previous and next arrows remain available. |
| `theme` | `'light'` (default), `'dark'`, or `'system'`. |
| `colors` | Optional per-mode color overrides of type `CalenderColors`. |
| `locale` | Language tag such as `fa` (default), `fa-AF`, `ps-AF`, `en`, or `ar`. |
| `localization` | Optional overrides for months, weekdays, labels, direction, and digits. |
| `outputDigits` | `"latin"` (default) or `"locale"` for the digits used in `onChange` and the hidden form field. |
| `timeZone` | `'Asia/Kabul'`; determines today. |
| `allowFuture` | `true`; set to `false` to disable dates after today in `timeZone`, including typed dates and month/year navigation. Explicit `minDate`, `maxDate`, and `isDateDisabled` restrictions still apply. |
| `value`, `defaultValue`, `onChange` | Date in the selected calendar or `null`. |
| `inputValue`, `onInputChange`, `onInvalid` | Draft-text control and invalid-edit notification. |
| `minDate`, `maxDate` | Inclusive ISO bounds; default Shamsi 1200/01/01–3177/12/29. Invalid bounds throw `RangeError`. |
| `isDateDisabled(date)` | Disable individual ISO dates. |
| `open`, `defaultOpen`, `onOpenChange` | The popup starts closed. Use `defaultOpen` to start open or `open` to control visibility. |
| `disabled`, `readOnly`, `required` | Standard input behavior; disabled/readonly prevent opening. |
| `clearable` | `true`; show a clear button when a value is present. |
| `closeOnSelect`, `showToday` | Both `true`. |
| `id`, `name`, `placeholder`, `title` | Input identity, form field, placeholder, and dialog title. |
| `inputRef`, `inputProps` | Input ref and additional native attributes/events, including ARIA attributes. |
| `unstyle` | `false`; removes default colors, typography, borders, shadows, and hover/active effects. Layout, dropdown/modal positioning, sizing, and all generated and caller classes remain. |
| `className`, `classNames`, `classNamePrefix` | Root class, per-part classes/callbacks, and additional prefixed hooks. |

English uses Latin digits and left-to-right layout. Persian, Dari, and Pashto use Persian digits and right-to-left layout. Arabic uses Arabic-Indic digits and right-to-left layout. The calendar system is independent of language. Gregorian weeks start on Sunday; Persian and Arabic weeks start on Saturday. Switching calendars reformats a valid uncontrolled draft and preserves the same day. For a controlled calendar, supply the converted `value` when changing `calendar`. Custom `title` and `placeholder` text is supplied by the caller. When controlling `inputValue`, the caller owns the displayed text, including reformatting it on language or calendar changes.

Click the month or year heading to replace the day grid with a month grid or a page of 12 years. The arrows browse years in month view and pages in year view. Choosing a month/year returns to the days without committing a date. The `monthSelect` and `yearSelect` styling hooks now refer to heading buttons. Grid choices respect `minDate` and `maxDate`; `isDateDisabled` continues to apply to individual days.

## Custom languages and regional names

Use `locale` for the language and `calendar` for date calculations. Override only the names your region uses differently. For example, this changes two transliterations and keeps the other ten English month names.

```tsx
<Calender
  locale="en"
  calendar="persian"
  localization={{ months: { 2: "Saur", 3: "Jauza" } }}
/>
```

Month keys are 1–12 in the active calendar. Supply seven weekdays starting with Saturday. The component reorders them for Gregorian calendars. Use ten distinct digit characters in order from zero to nine. You can reuse a typed configuration across components.

```tsx
import type { Localization } from "calender";

const regional: Localization = {
  direction: "rtl",
  digits: "۰۱۲۳۴۵۶۷۸۹",
  labels: { title: "انتخاب روز", open: "نمایش تقویم" },
};

<Calender
  locale="fa-AF"
  localization={regional}
  defaultValue="1405-01-01"
  outputDigits="locale"
/>
```

With these digits, selecting the first day of 1405 returns `۱۴۰۵-۰۱-۰۱`. Omit `outputDigits` to receive `1405-01-01`. The separator stays the same and clearing still emits `null`. Changing the display settings alone does not fire `onChange`.

The built-in locales retain their existing names. For additional language tags, browser `Intl` support determines the available month names, weekdays, and digits. UI messages use Persian, Pashto, Arabic, or English by language, with English as the fallback. Supply `localization.labels` for other translations, including accessible button names and the `invalid` message. The package exports `CalendarLabels` for the complete set. Explicit overrides take precedence.

## Display types

```tsx
<Calender type="calender" onChange={setDate} />
<Calender type="input" view="dropdown" />
<Calender type="button" view="modal" placeholder="Choose a date" />
```

The inline calendar stays visible after selection and ignores popup settings such as `view`, `open`, and `closeOnSelect`. Only `input` renders an editable text field. All three types support `value`, `onChange`, and a hidden form field in the selected calendar when `name` is provided.

## Themes

Choose a fixed theme or use `system` to follow the device through CSS `prefers-color-scheme`. The input and popup share the same palette in dropdown and modal views.

```tsx
<Calender
  theme="system"
  colors={{
    light: { background: "#ffffff", text: "#18181b", accent: "#6441c4" },
    dark: {
      background: "var(--app-surface, #18181b)",
      text: "#fafafa",
      accent: "#c4b5fd",
      accentText: "#1e123f",
    },
  }}
/>
```

Both palettes and every field are optional. Omitted colors keep their built-in defaults. Use `accentText` for text on selected dates and options. Other keys are `background`, `text`, `accent`, `muted`, `border`, `hover`, `disabled`, `error`, `shadow`, and `backdrop`. The package exports `CalenderTheme` and `CalenderColors`.

The root exposes `data-theme` and CSS variables such as `--calender-background`, `--calender-text`, and `--calender-accent-text`. Setting a variable directly on the root overrides the active palette in both modes. Use `colors` for per-mode overrides. With `unstyle`, the calendar skips the built-in palettes and color overrides.

## CSS and Tailwind

Each visual part has a stable `calender__PART` class. `classNames` accepts strings or callbacks with `{ isOpen, isDisabled, isSelected, isToday, date }`. Day callbacks receive their own date and state. The root also accepts `className`. `classNamePrefix="booking"` adds `booking__PART` hooks alongside the standard hooks.

Available parts:

```text
root control input trigger icon clear panel header title close
navigation previous next monthSelect yearSelect option monthTitle
weekdays weekday days emptyDay day footer today hint
months years monthOption yearOption
```

Days expose `data-date`, `data-selected`, and `data-today`; panels expose `data-view`. Defaults use the low-specificity `calender` CSS layer and the accent variable `--calender-accent`.

```tsx
<Calender
  classNames={{
    input: 'text-sm tracking-wide',
    panel: 'rounded-2xl shadow-xl',
    day: ({ isSelected }) => isSelected
      ? 'bg-indigo-600 text-white'
      : 'hover:bg-indigo-50',
  }}
/>
```

Tailwind classes are forwarded unchanged. Keep complete utility strings in files scanned by your Tailwind setup. When keeping defaults, declare the `calender` layer before your utility layer in the application's CSS (for example `@layer calender, theme, base, components, utilities;` before Tailwind's import). Unlayered custom CSS also overrides the defaults.

`unstyle` removes the default appearance while preserving the calendar's structure: dropdown positioning, modal centering, navigation, spacing, sizing, and day/month/year grids. Default and prefixed classes stay available alongside caller classes, so you can supply your own colors, typography, borders, and state styles:

```tsx
<Calender
  unstyle
  classNames={{
    root: 'font-sans text-slate-900',
    control: 'rounded-lg border border-slate-300 bg-white',
    input: 'border-0 bg-transparent',
    panel: 'rounded-xl border border-slate-200 bg-white shadow-xl',
    day: ({ isSelected, isDisabled }) =>
      `rounded-full border-0 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-transparent hover:bg-indigo-50'} ${isDisabled ? 'opacity-30' : ''}`,
  }}
/>
```

The same appearance classes work with dropdown and modal views. Native browser styles and focus indicators still apply when unstyled. Styled and unstyled instances can coexist without sharing the default appearance. Modal mode uses native `<dialog>` for focus containment; dropdown mode is positioned below the input and can be clipped by an ancestor with `overflow: hidden`. Escape closes either view; outside click closes the dropdown. Arrow keys move through dates following the locale’s layout direction, Home/End move within the week, and Enter selects.

## Development

```sh
npm install
npm run demo
npm run build
npm run demo:build
npm test
```

The demo at http://localhost:5173 uses the actual library and includes modal/dropdown switches. Change the calendar, language, input text, and appearance in the live preview. Select a date to try `clearable`, or turn off `allowFuture` to disable dates after today. Browser tests cover both desktop and mobile viewports; Chrome defaults to `/usr/bin/google-chrome` (`CHROME_PATH` overrides it).

`npm run typecheck` checks the library; `npm run demo:typecheck` checks the demo. `npm pack --dry-run` previews the compiled package. `jalaali-js` is a runtime dependency; React remains a peer dependency.

## Conversion scope

Persian uses jalaali-js's Borkowski algorithm. Arabic uses the tabular civil Hijri calendar (`islamic-civil`), which can differ from local moon-sighting calendars. All three calendars share the existing supported ISO range, 1821-03-21 through 3799-03-19 (Shamsi 1200–3177). Historical Afghan accuracy has not been independently verified: the reported March 20 versus March 21, 1992 discrepancy for 1 Hamal 1371 remains open; this implementation returns March 21. A language switch does not imply a different historical calendar rule.
