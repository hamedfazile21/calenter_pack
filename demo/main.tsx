import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  MIN_YEAR,
  today,
  parse,
  gregorian,
  fromGregorian,
} from "./date";
import type { Locale } from "../src";
import { format as formatLocalized } from "../src/date";
import "./style.css";
import { Calender } from "../src/index";
import { LibraryFixture } from "./library-fixture";

function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const [raw, setRaw] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [saveCount, setSaveCount] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [calendarView, setCalendarView] = useState<"modal" | "dropdown">(
    "modal",
  );
  const input = useRef<HTMLInputElement>(null);
  const current = today();
  const isAf = locale === "fa-AF";
  function save(event: FormEvent) {
    event.preventDefault();
    const value = parse(raw);
    if (raw.trim() && !value) {
      setError(true);
      setMessage("");
      input.current?.focus();
      return;
    }
    setSaved(value ? gregorian(value) : null);
    setSaveCount((n) => n + 1);
    setError(false);
    setMessage("به صورت آزمایشی ذخیره شد.");
  }
  function sample() {
    setRaw(formatLocalized(fromGregorian("1996-05-15"), locale));
    setSaved("1996-05-15");
    setError(false);
    setMessage("نمونهٔ ساختگی بارگذاری شد.");
  }
  return (
    <main>
      <header className="masthead">
        <a href="./" className="brand">
          <span className="brand-icon">◈</span> SHAMSI{" "}
          <span className="brand-light">/ playground</span>
        </a>
        <span className="badge">INTERACTIVE PROTOTYPE</span>
      </header>
      <section className="intro">
        <span className="eyebrow">01 — EMPLOYEE DETAILS</span>
        <h1>
          A familiar date.
          <br />
          <em>A simple beginning.</em>
        </h1>
        <p>
          Try a Solar Hijri birth date in English, Dari or Farsi.
          <br />
          One field, three language options, the same day.
        </p>
      </section>
      <div className="workspace">
        <section className="form-card" dir={locale === "en" ? "ltr" : "rtl"} lang={locale}>
          <div className="card-heading">
            <div>
              <span className="eyebrow">فرم آزمایشی</span>
              <h2>{isAf ? "مشخصات کارمند" : "اطلاعات کارمند"}</h2>
            </div>
            <span className="avatar" aria-hidden="true">
              م
            </span>
          </div>
          <fieldset className="locale">
            <legend>
              زبان نمایش <span lang="en">/ Display language</span>
            </legend>
            <div className="segmented">
              {(["en", "fa-AF", "fa-IR"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={locale === l}
                  onClick={() => {
                    setLocale(l);
                    const day = parse(raw);
                    if (day) setRaw(formatLocalized(day, l));
                  }}
                >
                  {l === "en" ? "English" : l === "fa-AF" ? "دری · افغانستان" : "فارسی · ایران"}
                  <small>{l}</small>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="locale">
            <legend>Calendar appearance</legend>
            <div className="segmented">
              {(["modal", "dropdown"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={calendarView === mode}
                  onClick={() => setCalendarView(mode)}
                >
                  {mode === "modal" ? "Modal" : "Dropdown"}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="employee">
            <span>کارمند نمونه</span>
            <strong>مینا — DEMO 001</strong>
            <small>اطلاعات ساختگی · Synthetic data</small>
          </div>
          <form onSubmit={save} noValidate>
            <label id="dob-label" htmlFor="dob">
              تاریخ تولد <span lang="en">/ Date of birth</span>
              <small className="optional">اختیاری</small>
            </label>
            <Calender
              id="dob"
              inputRef={input}
              inputValue={raw}
              locale={locale}
              view={calendarView}
              maxDate={gregorian(current)}
              title={locale === "en" ? "Select date of birth" : "انتخاب تاریخ تولد"}
              placeholder={locale === "en" ? "1375/02/26" : "۱۳۷۵/۰۲/۲۶"}
              inputProps={{
                "aria-labelledby": "dob-label",
                "aria-invalid": error,
                "aria-describedby": error
                  ? "date-help date-error"
                  : "date-help",
              }}
              onInputChange={(text) => {
                setRaw(text);
                setError(false);
                setMessage("");
              }}
            />
            <p id="date-help" className="help">
              سال / ماه / روز · YYYY/MM/DD
              <br />
              ارقام فارسی، عربی یا لاتین · Persian, Arabic-Indic or Latin digits
            </p>
            {error && (
              <p id="date-error" role="alert" className="error">
                تاریخ معتبر وارد کنید. Invalid date: use YYYY/MM/DD, a real day
                from {MIN_YEAR} through today. Nothing was saved.
              </p>
            )}
            <div className="actions">
              <button className="primary" type="submit">
                ذخیره · Save <span>←</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRaw("");
                  setError(false);
                  setMessage("");
                  input.current?.focus();
                }}
              >
                پاک کردن · Clear
              </button>
            </div>
            <div className="secondary-actions">
              <button type="button" onClick={sample}>
                بارگذاری نمونه · Load sample
              </button>
              <button
                type="button"
                onClick={() => {
                  setRaw("");
                  setError(false);
                  setMessage("");
                }}
              >
                بازنشانی · Reset
              </button>
            </div>
            <p className="status" role="status">
              {message}
            </p>
          </form>
        </section>
        <aside className="notes">
          <span className="note-number">01 / 03</span>
          <h2>
            Less paging.
            <br />
            More choosing.
          </h2>
          <p>
            Open the calendar and jump straight to a birth year. Or type a date
            in the way that feels natural.
          </p>
          <div className="note-line" />
          <span className="note-label">BUILT FOR A QUICK TRY</span>
          <ul>
            <li>Saturday-first calendar with language-aware direction</li>
            <li>English, Dari & Farsi labels</li>
            <li>Date-only Gregorian storage</li>
          </ul>
          <p className="quiet">
            The date is optional. Clear + Save stores null. Reset clears the
            draft; the last saved value stays below. Refresh starts a fresh
            session.
          </p>
        </aside>
      </div>
      <section className="saved-panel" aria-labelledby="saved-title">
        <div>
          <span className="eyebrow">LOCAL SIMULATION</span>
          <h2 id="saved-title">What gets saved</h2>
          <p>Gregorian date only. No timestamp. Nothing leaves this page.</p>
        </div>
        <div className="saved-code">
          <code data-testid="saved">
            {JSON.stringify({ dateOfBirth: saved }, null, 2)}
          </code>
          <span data-testid="save-count">
            {saveCount === 0
              ? "No submissions yet"
              : `${saveCount} successful submission${saveCount > 1 ? "s" : ""}`}
          </span>
        </div>
      </section>
      <details className="rule">
        <summary>Conversion rule & an open validation case</summary>
        <p>
          This prototype uses the{" "}
          <a href="https://github.com/jalaali/jalaali-js">
            jalaali-js Borkowski algorithm
          </a>{" "}
          for all locales. The language switch changes labels only. Supported
          birth dates: Shamsi {MIN_YEAR} through today in Kabul.
        </p>
        <p>
          <strong>Open validation case:</strong> 1 Hamal 1371 is reported as
          March 20 vs. March 21, 1992. This library returns{" "}
          {gregorian({ jy: 1371, jm: 1, jd: 1 })}. Historical Afghan accuracy
          has not been verified; a locale label does not establish a different
          historical calendar rule.
        </p>
      </details>
      <footer>
        SHAMSI / A small prototype, ready for your feedback.
        <span>React + TypeScript</span>
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  new URLSearchParams(location.search).has("fixture") ? (
    <LibraryFixture />
  ) : (
    <App />
  ),
);
