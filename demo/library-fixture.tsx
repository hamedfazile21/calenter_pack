import { useState } from "react";
import type { Locale } from "../src";
import { Calender } from "../src";

/** Isolated integration fixture, opened by browser tests with ?fixture. */
export function LibraryFixture() {
  const [value, setValue] = useState<string | null>("1996-05-15");
  const [locale, setLocale] = useState<Locale | undefined>(undefined);
  const [unstyle, setUnstyle] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [allowFuture, setAllowFuture] = useState<boolean | undefined>(undefined);
  const [view, setView] = useState<"modal" | "dropdown">("dropdown");
  return (
    <main>
      <label htmlFor="fixture-language">Language</label>
        <select id="fixture-language" value={locale ?? "en"} onChange={(e) => setLocale(e.target.value as Locale)}>
          <option value="en">English</option>
          <option value="fa">Farsi</option>
          <option value="fa-AF">Dari</option>
        </select>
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
          setValue((v) => (v === "1996-05-16" ? "1996-05-15" : "1996-05-16"))
        }
      >
        External value
      </button>
      <button>Outside</button>
      <form onSubmit={(e) => e.preventDefault()}>
        <Calender
          defaultOpen={false}
          locale={locale}
          value={value}
          onChange={setValue}
          label="Appointment"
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
      <Calender defaultOpen={false} label="Independent" name="independent" defaultValue="1996-05-15" allowFuture={allowFuture} />
    </main>
  );
}
