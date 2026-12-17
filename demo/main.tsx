import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Calender, type Calendar, type Locale } from "../src";
import { LibraryFixture } from "./library-fixture";
import "./style.css";

const defaults = {
  calendar: "persian" as Calendar,
  locale: "fa" as Locale,
  view: "dropdown" as "dropdown" | "modal",
  label: "",
  placeholder: "",
  className: "violet",
  clearable: true,
  allowFuture: true,
  disabled: false,
  readOnly: false,
  unstyle: false,
};

const switches = ["clearable", "allowFuture", "disabled", "readOnly", "unstyle"] as const;

function App() {
  const [settings, setSettings] = useState(defaults);
  const [revision, restart] = useState(0);

  function update(changes: Partial<typeof defaults>) {
    setSettings(current => ({ ...current, ...changes }));
  }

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
              {...settings}
              placeholder={settings.placeholder || undefined}
              defaultOpen={false}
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
              <option value="en">English</option>
              <option value="ar">Arabic</option>
            </select>
          </label>
          <label>view
            <select value={settings.view} onChange={e => update({ view: e.target.value as "modal" | "dropdown" })}>
              <option value="dropdown">Dropdown</option>
              <option value="modal">Modal</option>
            </select>
          </label>
          <label>label
            <input placeholder="None" value={settings.label} onChange={e => update({ label: e.target.value })} />
          </label>
          <label>placeholder
            <input placeholder="Locale default" value={settings.placeholder} onChange={e => update({ placeholder: e.target.value })} />
          </label>
          <div className="accent" role="group" aria-label="className">
            className
            <div>
              {["violet", "blue", "teal", "rose", "slate"].map(color => (
                <button key={color} className={color} aria-label={color} title={color}
                  disabled={settings.unstyle} aria-pressed={settings.className === color}
                  onClick={() => update({ className: color })} />
              ))}
            </div>
          </div>
          <div className="switches">
            {switches.map(key => (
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
