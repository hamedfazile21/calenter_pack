import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Calender, type Calendar, type CalenderTheme, type Locale } from "../src";
import { LibraryFixture } from "./library-fixture";
import "./style.css";

const accents = {
  violet: ["#6743dc", "#b49bff"],
  blue: ["#007bff", "#60a5fa"],
  teal: ["#008675", "#5eead4"],
  rose: ["#d33265", "#fda4af"],
  slate: ["#38465b", "#cbd5e1"],
} as const;
const accentNames = Object.keys(accents) as (keyof typeof accents)[];

const defaults = {
  type: "input" as "input" | "button" | "calender",
  calendar: "persian" as Calendar,
  locale: "fa" as Locale,
  view: "dropdown" as "dropdown" | "modal",
  placeholder: "",
  theme: "light" as CalenderTheme,
  accent: "violet" as keyof typeof accents,
  showMonth: true,
  showYear: true,
  clearable: true,
  allowFuture: true,
  disabled: false,
  readOnly: false,
  unstyle: false,
};

const switches = ["showMonth", "showYear", "clearable", "allowFuture", "disabled", "readOnly", "unstyle"] as const;

function App() {
  const [settings, setSettings] = useState(defaults);
  const [revision, restart] = useState(0);

  function update(changes: Partial<typeof defaults>) {
    setSettings(current => ({ ...current, ...changes }));
  }

  const { accent, ...props } = settings;
  const [light, dark] = accents[accent];
  return (
    <main className="playground">
      <header>
        <svg width="38" height="38" viewBox="0 0 38 38" fill="none" aria-hidden="true">
          <rect width="38" height="38" rx="10" fill="currentColor" />
          <g stroke="white" strokeWidth="1.8" strokeLinecap="round">
            <rect x="9" y="10" width="20" height="19" rx="3" />
            <path d="M14 8v5m10-5v5M9 16h20m-15 5h1m4 0h1m4 0h1m-11 4h1m4 0h1" />
          </g>
        </svg>
        <h1>Calendar playground</h1>
      </header>
      <div className="workspace">
        <section className="preview" aria-label="Calendar preview">
          <h2>Live preview</h2>
          <div className="sample">
            <Calender
              key={revision}
              {...props}
              colors={{ light: { accent: light }, dark: { accent: dark } }}
              placeholder={settings.placeholder || undefined}
            />
          </div>
        </section>
        <section className="settings" aria-label="Calendar props">
          <div className="settings-heading">
            <h2>Calendar props</h2>
            <button onClick={() => { update(defaults); restart(n => n + 1); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
              </svg>
              Reset defaults
            </button>
          </div>
          <label>type
            <select value={settings.type} onChange={e => update({ type: e.target.value as typeof settings.type })}>
              <option value="input">Input</option>
              <option value="button">Button</option>
              <option value="calender">Calendar</option>
            </select>
          </label>
          <label>calendar
            <select value={settings.calendar} onChange={e => update({ calendar: e.target.value as Calendar })}>
              <option value="persian">Persian</option>
              <option value="gregorian">Gregorian</option>
              <option value="arabic">Arabic (Hijri)</option>
            </select>
          </label>
          <label>locale
            <select value={settings.locale} onChange={e => update({ locale: e.target.value as Locale })}>
              <option value="fa">Persian</option>
              <option value="fa-AF">Dari</option>
              <option value="ps-AF">Pashto</option>
              <option value="en">English</option>
              <option value="ar">Arabic</option>
            </select>
          </label>
          {settings.type !== "calender" && <label>view
            <select value={settings.view} onChange={e => update({ view: e.target.value as "modal" | "dropdown" })}>
              <option value="dropdown">Dropdown</option>
              <option value="modal">Modal</option>
            </select>
          </label>}
          <label>theme
            <select disabled={settings.unstyle} value={settings.theme} onChange={e => update({ theme: e.target.value as CalenderTheme })}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </label>
          {settings.type !== "calender" && <label>placeholder
            <input placeholder="Locale default" value={settings.placeholder} onChange={e => update({ placeholder: e.target.value })} />
          </label>}
          <div className="accent" data-theme={settings.theme} role="group" aria-label="colors.accent">
            colors.accent
            <div>
              {accentNames.map(color => (
                <button key={color} style={{ color: `light-dark(${accents[color][0]}, ${accents[color][1]})` }} aria-label={color} title={color}
                  disabled={settings.unstyle} aria-pressed={accent === color}
                  onClick={() => update({ accent: color })} />
              ))}
            </div>
          </div>
          <div className="switches">
            {switches.map(key => settings.type === "calender" && key === "clearable" ? null : (
              <label key={key}>{key}
                <input type="checkbox" role="switch" checked={settings[key]}
                  onChange={e => update({ [key]: e.target.checked })} />
              </label>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  new URLSearchParams(location.search).has("fixture") ? <LibraryFixture /> : <App />,
);
