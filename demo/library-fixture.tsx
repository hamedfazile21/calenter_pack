import { useState } from "react";
import type { Calendar, Locale } from "../src";
import { Calender } from "../src";
import { getCalendar } from "../src/calendar";
import { dateValue } from "../src/date";

/** Isolated integration fixture, opened by browser tests with ?fixture. */
export function LibraryFixture() {
  const [value, setValue] = useState<string | null>("1375-02-26");
  const [calendar, setCalendar] = useState<Calendar>("persian");
  const [locale, setLocale] = useState<Locale | undefined>(undefined);
  const [regional, setRegional] = useState(false);
  const [localizedOutput, setLocalizedOutput] = useState(false);
  const [unstyle, setUnstyle] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [allowFuture, setAllowFuture] = useState<boolean | undefined>(undefined);
  const [view, setView] = useState<"modal" | "dropdown">("dropdown");
  function externalDate(iso: string) {
    return dateValue(getCalendar(calendar).fromISO(iso)!);
  }

  function changeCalendar(next: Calendar) {
    const from = getCalendar(calendar);
    const day = value && from.parse(value);
    if (day) {
      const converted = getCalendar(next).fromDayNumber(from.toDayNumber(day));
      setValue(dateValue(converted));
    }
    setCalendar(next);
  }

  return (
    <main>
      <label htmlFor="fixture-calendar">Calendar system</label>
      <select id="fixture-calendar" value={calendar} onChange={(e) => changeCalendar(e.target.value as Calendar)}>
        <option value="persian">Persian</option>
        <option value="gregorian">Gregorian</option>
        <option value="arabic">Arabic</option>
      </select>
      <label htmlFor="fixture-language">Language</label>
        <select id="fixture-language" value={locale ?? "fa"} onChange={(e) => setLocale(e.target.value as Locale)}>
          <option value="ps-AF">Pashto</option>
          <option value="bn-BD">Bengali</option>
          <option value="en">English</option>
          <option value="fa">Farsi</option>
          <option value="fa-AF">Dari</option>
          <option value="ar">Arabic</option>
        </select>
      <button onClick={() => setRegional(v => !v)}>Regional overrides</button>
      <button onClick={() => setLocalizedOutput(v => !v)}>Localized output</button>
      <button onClick={() => setUnstyle((v) => !v)}>Toggle unstyle</button>
      <button onClick={() => setDisabled((v) => !v)}>Toggle disabled</button>
      <button onClick={() => setReadOnly((v) => !v)}>Toggle readonly</button>
      <button onClick={() => setAllowFuture((v) => !(v ?? true))}>Toggle future dates</button>
      <button
        onClick={() => setView((v) => (v === "modal" ? "dropdown" : "modal"))}
      >
        Toggle view
      </button>
      <button
        onClick={() =>
          setValue((v) => (v === externalDate("1996-05-16") ? externalDate("1996-05-15") : externalDate("1996-05-16")))
        }
      >
        External value
      </button>
      <button>Outside</button>
      <form onSubmit={(e) => e.preventDefault()}>
        <Calender
          defaultOpen={false}
          calendar={calendar}
          theme="system"
          colors={{ dark: { background: "var(--fixture-bg, #121826)", text: "#eeeeff" } }}
          locale={locale}
          outputDigits={localizedOutput ? "locale" : "latin"}
          {...regional && { localization: {
            months: { 2: "Local month" },
            weekdays: ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"],
            labels: { open: "Pick appointment", invalid: "Invalid appointment" },
            direction: "rtl",
            digits: "०१२३४५६७८९",
          } }}
          value={value}
          onChange={setValue}
          inputProps={{ "aria-label": "Appointment" }}
          name="appointment"
          minDate="1996-05-10"
          maxDate="1996-05-19"
          isDateDisabled={(date) => date === "1996-05-17"}
          clearable
          unstyle={unstyle}
          disabled={disabled}
          readOnly={readOnly}
          view={view}
          classNames={{
            root: "custom-root",
            input: "custom-input",
            day: (state) =>
              state.isSelected ? "custom-selected" : "custom-day",
          }}
        />
      </form>
      <output data-testid="value">{value ?? "null"}</output>
      <Calender locale={locale} defaultOpen={false} inputProps={{ "aria-label": "Independent" }} name="independent" defaultValue="1375-02-26" allowFuture={allowFuture} />
    </main>
  );
}
