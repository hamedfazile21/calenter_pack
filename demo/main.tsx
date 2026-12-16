import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Calender, type Calendar, type CalenderProps } from "../src";
import { LibraryFixture } from "./library-fixture";
import "./style.css";

const toggle = (enabled: boolean) => enabled ? ["On", "Off"] : ["Off", "On"];
const options = {
  calendar: ["persian", "gregorian", "arabic"],
  view: ["Dropdown", "Modal"], locale: ["Persian", "English", "Arabic", "Dari"], timeZone: ["Asia/Kabul", "Local", "UTC", "America/New_York"],
  value: ["Uncontrolled", "Empty", "2026-03-21"], defaultValue: ["Empty", "2026-03-21"],
  open: ["Uncontrolled", "Open", "Closed"], defaultOpen: toggle(true),
  allowFuture: toggle(true), minDate: ["None", "2000-01-01", "2020-01-01"],
  maxDate: ["None", "2030-12-31", "2040-12-31"], isDateDisabled: ["None", "Fridays"],
  disabled: toggle(false), readOnly: toggle(false), required: toggle(false),
  clearable: toggle(true), closeOnSelect: toggle(true), showToday: toggle(true),
  label: ["None", "Travel date", "Date of birth"], title: ["Default", "Choose a day"],
  placeholder: ["Default", "Year / Month / Day"], inputValue: ["Uncontrolled", "1405/01/01", "Empty"],
  unstyle: toggle(false), className: ["None", "Violet accent"], classNames: ["None", "Round days"],
  classNamePrefix: ["Default", "custom"], id: ["Automatic", "travel-date"], name: ["None", "travelDate"],
  inputProps: ["Default", "Numeric keyboard"], inputRef: ["None", "Attach ref"],
  onChange: ["Off", "Log event"], onInputChange: ["Off", "Log event"],
  onInvalid: ["Off", "Log event"], onOpenChange: ["Off", "Log event"],
} satisfies Record<keyof CalenderProps, string[]>;
type Key = keyof typeof options;
const keys = Object.keys(options) as Key[];
const defaults = Object.fromEntries(keys.map(key => [key, options[key][0]])) as Record<Key, string>;

function App() {
  const [settings, setSettings] = useState(defaults);
  const [event, setEvent] = useState("");
  const [revision, restart] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const s = settings;
  const enabled = (key: Key) => s[key] === "On";
  const log = (key: Key, value: unknown) => {
    if (s[key] === "Log event") setEvent(key + "(" + JSON.stringify(value) + ")");
  };
  const props: CalenderProps = {
    calendar: s.calendar as Calendar,
    locale: s.locale === "Arabic" ? "ar" : s.locale === "Persian" ? "fa" : s.locale === "Dari" ? "fa-AF" : "en",
    view: s.view === "Modal" ? "modal" : "dropdown",
    timeZone: s.timeZone === "Local" ? Intl.DateTimeFormat().resolvedOptions().timeZone : s.timeZone,
    value: s.value === "Uncontrolled" ? undefined : s.value === "Empty" ? null : s.value,
    defaultValue: s.defaultValue === "Empty" ? null : s.defaultValue,
    inputValue: s.inputValue === "Uncontrolled" ? undefined : s.inputValue === "Empty" ? "" : s.inputValue,
    open: s.open === "Uncontrolled" ? undefined : s.open === "Open",
    defaultOpen: enabled("defaultOpen") ? undefined : false, allowFuture: enabled("allowFuture"),
    minDate: s.minDate === "None" ? undefined : s.minDate,
    maxDate: s.maxDate === "None" ? undefined : s.maxDate,
    isDateDisabled: s.isDateDisabled === "Fridays" ? date => new Date(date).getUTCDay() === 5 : undefined,
    disabled: enabled("disabled"), readOnly: enabled("readOnly"), required: enabled("required"),
    clearable: enabled("clearable"), closeOnSelect: enabled("closeOnSelect"), showToday: enabled("showToday"),
    unstyle: enabled("unstyle"), className: s.className === "None" ? undefined : "violet",
    classNames: s.classNames === "None" ? undefined : { day: "round-day" },
    classNamePrefix: s.classNamePrefix === "Default" ? undefined : s.classNamePrefix,
    id: s.id === "Automatic" ? undefined : s.id, name: s.name === "None" ? undefined : s.name,
    label: s.label === "None" ? undefined : s.label, title: s.title === "Default" ? undefined : s.title,
    placeholder: "Select Date",
    inputProps: s.inputProps === "Default" ? undefined : { inputMode: "numeric" },
    inputRef: s.inputRef === "None" ? undefined : ref,
    onChange: value => log("onChange", value), onInputChange: text => log("onInputChange", text),
    onInvalid: text => log("onInvalid", text), onOpenChange: open => {
      log("onOpenChange", open);
      if (s.open !== "Uncontrolled") setSettings(current => ({ ...current, open: open ? "Open" : "Closed" }));
    },
  };
  return <main className="playground">
    <h1>Calendar playground</h1>
    <section className="preview" aria-label="Calendar preview">
      <div className="sample"><Calender key={revision} {...props} /></div>
    </section>
    <div className="settings-heading"><h2>Calendar props</h2>
      <button onClick={() => { setSettings(defaults); setEvent(""); restart(n => n + 1); }}>Reset defaults</button>
    </div>
    <section className="settings" aria-label="Calendar props">{keys.map(key =>
      <label key={key}>{key}<select value={s[key]}
        disabled={(key === "defaultValue" && s.value !== "Uncontrolled") || (key === "defaultOpen" && s.open !== "Uncontrolled")}
        onChange={e => { setSettings({ ...s, [key]: e.target.value }); restart(n => n + 1); }}>
        {options[key].map(option => <option key={option}>{option}</option>)}
      </select></label>)}</section>
    <output aria-live="polite">{event}</output>
  </main>;
}
createRoot(document.getElementById("root")!).render(
  new URLSearchParams(location.search).has("fixture") ? <LibraryFixture /> : <App />,
);
