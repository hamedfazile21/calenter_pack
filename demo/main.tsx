import { useRef, useState } from "react";
import type { KeyboardEvent, FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  MIN_YEAR,
  months,
  digits,
  today,
  format,
  parse,
  gregorian,
  fromGregorian,
  jalaaliMonthLength,
  j2d,
  d2j,
} from "./date";
import type { Day, Locale } from "./date";
import "./style.css";

function App() {
  const [locale, setLocale] = useState<Locale>("fa-AF");
  const [raw, setRaw] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [saveCount, setSaveCount] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [view, setView] = useState<Day>(today);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const current = today();
  const selected = parse(raw);
  const names = months[locale];
  const isAf = locale === "fa-AF";
  const length = jalaaliMonthLength(view.jy, view.jm);
  const first = fromDayToWeekday({ ...view, jd: 1 });
  function open() {
    setView(selected ?? current);
    dialog.current?.showModal();
  }
  function choose(day: Day) {
    setRaw(format(day));
    setError(false);
    setMessage("");
    dialog.current?.close();
    input.current?.focus();
  }
  function changeMonth(delta: number) {
    const month = view.jy * 12 + view.jm - 1 + delta;
    setView({ jy: Math.floor(month / 12), jm: (month % 12) + 1, jd: 1 });
  }
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, day: Day) {
    const offsets: Record<string, number> = {
      ArrowLeft: 1,
      ArrowRight: -1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: -fromDayToWeekday(day),
      End: 6 - fromDayToWeekday(day),
    };
    const offset = offsets[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    const next = d2j(j2d(day.jy, day.jm, day.jd) + offset);
    if (next.jy < MIN_YEAR || gregorian(next) > gregorian(current)) return;
    setView(next);
    requestAnimationFrame(() =>
      grid.current
        ?.querySelector<HTMLButtonElement>(`[data-day="${next.jd}"]`)
        ?.focus(),
    );
  }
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
    setRaw(format(fromGregorian("1996-05-15")));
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
          Try a Solar Hijri birth date in Dari or Persian.
          <br />
          One field, two languages, the same day.
        </p>
      </section>
      <div className="workspace">
        <section className="form-card" dir="rtl" lang={locale}>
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
              {(["fa-AF", "fa-IR"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={locale === l}
                  onClick={() => setLocale(l)}
                >
                  {l === "fa-AF" ? "دری · افغانستان" : "فارسی · ایران"}
                  <small>{l}</small>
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
            <label htmlFor="dob">
              تاریخ تولد <span lang="en">/ Date of birth</span>
              <small className="optional">اختیاری</small>
            </label>
            <div className={`date-input ${error ? "invalid" : ""}`}>
              <input
                ref={input}
                id="dob"
                dir="ltr"
                autoComplete="off"
                placeholder="۱۳۷۵/۰۲/۲۶"
                value={raw}
                aria-invalid={error}
                aria-describedby={error ? "date-help date-error" : "date-help"}
                onChange={(e) => {
                  setRaw(e.target.value);
                  setError(false);
                  setMessage("");
                }}
              />
              <button
                type="button"
                aria-label="باز کردن تقویم / Open calendar"
                aria-haspopup="dialog"
                onClick={open}
              >
                ▦
              </button>
            </div>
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
                  setView(current);
                }}
              >
                بازنشانی · Reset
              </button>
            </div>
            <p className="status" role="status">
              {message}
            </p>
          </form>
          <dialog
            ref={dialog}
            aria-labelledby="calendar-title"
            lang={locale}
            dir="rtl"
            onClick={(e) => {
              if (e.target === dialog.current) dialog.current.close();
            }}
          >
            <div className="calendar">
              <div className="calendar-title">
                <h2 id="calendar-title">انتخاب تاریخ تولد</h2>
                <button
                  type="button"
                  aria-label="Close calendar"
                  onClick={() => dialog.current?.close()}
                >
                  ×
                </button>
              </div>
              <div className="calendar-nav">
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={view.jy === MIN_YEAR && view.jm === 1}
                  onClick={() => changeMonth(-1)}
                >
                  →
                </button>
                <label className="selector">
                  <span>ماه / Month</span>
                  <select
                    aria-label="Month"
                    value={view.jm}
                    onChange={(e) =>
                      setView({ ...view, jm: Number(e.target.value), jd: 1 })
                    }
                  >
                    {names.map((name, i) => (
                      <option value={i + 1} key={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="selector">
                  <span>سال / Year</span>
                  <select
                    aria-label="Year"
                    value={view.jy}
                    onChange={(e) =>
                      setView({ ...view, jy: Number(e.target.value), jd: 1 })
                    }
                  >
                    {Array.from(
                      { length: current.jy - MIN_YEAR + 1 },
                      (_, i) => current.jy - i,
                    ).map((y) => (
                      <option value={y} key={y}>
                        {digits(y)}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={view.jy === current.jy && view.jm === 12}
                  onClick={() => changeMonth(1)}
                >
                  ←
                </button>
              </div>
              <p className="month-title" aria-live="polite">
                {names[view.jm - 1]} {digits(view.jy)}
              </p>
              <div className="weekdays" aria-hidden="true">
                {["ش", "ی", "د", "س", "چ", "پ", "ج"].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div
                className="days"
                ref={grid}
                role="group"
                aria-label="Days; use arrow keys to navigate"
              >
                {Array.from({ length: first }, (_, i) => (
                  <span key={`blank-${i}`} />
                ))}
                {Array.from({ length }, (_, i) => i + 1).map((d) => {
                  const day = { ...view, jd: d };
                  const iso = gregorian(day);
                  const active = selected && gregorian(selected) === iso;
                  return (
                    <button
                      type="button"
                      key={d}
                      data-day={d}
                      aria-label={`${digits(d)} ${names[view.jm - 1]} ${digits(view.jy)}`}
                      aria-pressed={Boolean(active)}
                      aria-current={
                        iso === gregorian(current) ? "date" : undefined
                      }
                      disabled={iso > gregorian(current)}
                      className={active ? "selected" : ""}
                      tabIndex={d === Math.min(view.jd, length) ? 0 : -1}
                      onKeyDown={(e) => keyboard(e, day)}
                      onClick={() => choose(day)}
                    >
                      {digits(d)}
                    </button>
                  );
                })}
              </div>
              <p className="help">
                سال را مستقیم انتخاب کنید · Choose any year directly.
                <br />
                Arrow keys: move · Enter: select · Esc: close
              </p>
            </div>
          </dialog>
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
            <li>Saturday-first, right-to-left calendar</li>
            <li>Dari & Iranian month names</li>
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
          for both locales. The language switch changes labels only. Supported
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
function fromDayToWeekday(day: Day) {
  return (j2d(day.jy, day.jm, day.jd) + 2) % 7;
}

createRoot(document.getElementById("root")!).render(<App />);
