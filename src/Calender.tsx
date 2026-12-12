import { useEffect, useId, useRef, useState } from "react";
import type {
  ComponentPropsWithoutRef,
  KeyboardEvent,
  ReactNode,
  Ref,
} from "react";
import {
  d2j,
  digits,
  format,
  gregorian,
  j2d,
  jalaaliMonthLength,
  MIN_YEAR,
  months,
  parse,
  parseISO,
  today,
} from "./date.js";
import type { Day, Locale } from "./date.js";
import { defaultStyles } from "./styles.js";

export type CalenderPart =
  | "root"
  | "label"
  | "control"
  | "input"
  | "trigger"
  | "icon"
  | "clear"
  | "panel"
  | "header"
  | "title"
  | "close"
  | "navigation"
  | "previous"
  | "next"
  | "monthSelect"
  | "yearSelect"
  | "option"
  | "monthTitle"
  | "weekdays"
  | "weekday"
  | "days"
  | "emptyDay"
  | "day"
  | "footer"
  | "today"
  | "hint";
export type CalenderState = {
  isOpen: boolean;
  isDisabled: boolean;
  isSelected: boolean;
  isToday: boolean;
  date: string | null;
};
export type CalenderClassNames = Partial<
  Record<CalenderPart, string | ((state: CalenderState) => string)>
>;
export type CalenderProps = {
  /** Gregorian date-only ISO string (YYYY-MM-DD). */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  /** Optional controlled Shamsi input text, including incomplete edits. */
  inputValue?: string;
  onInputChange?: (text: string) => void;
  onInvalid?: (text: string) => void;
  /** Popup presentation. @default "dropdown" */
  view?: "modal" | "dropdown";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  locale?: Locale;
  timeZone?: string;
  minDate?: string;
  maxDate?: string;
  isDateDisabled?: (date: string) => boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Show a clear button when a value is present. @default true */
  clearable?: boolean;
  closeOnSelect?: boolean;
  showToday?: boolean;
  /** Remove the default styles and classes. @default false */
  unstyle?: boolean;
  className?: string;
  classNamePrefix?: string;
  classNames?: CalenderClassNames;
  id?: string;
  name?: string;
  label?: ReactNode;
  placeholder?: string;
  title?: string;
  inputRef?: Ref<HTMLInputElement>;
  inputProps?: Omit<
    ComponentPropsWithoutRef<"input">,
    "value" | "defaultValue" | "onChange" | "type" | "name"
  >;
};
export function Calender(p: CalenderProps) {
  const {
    view = "dropdown",
    locale = "fa-AF",
    unstyle = false,
    classNamePrefix = "calender",
    disabled = false,
    readOnly = false,
    closeOnSelect = true,
    clearable = true,
    showToday = true,
  } = p;
  const uid = useId();
  const id = p.id ?? uid;
  const [internalValue, setInternalValue] = useState(p.defaultValue ?? null);
  const value = p.value === undefined ? internalValue : p.value;
  const lastEmitted = useRef<string | null | undefined>(undefined);
  const [draft, setDraft] = useState(() => {
    const d = parseISO(value);
    return d ? format(d) : "";
  });
  const raw = p.inputValue ?? draft;
  const [internalOpen, setInternalOpen] = useState(p.defaultOpen ?? false);
  const isOpen = (p.open ?? internalOpen) && !disabled && !readOnly;
  const current = today(p.timeZone);
  const min = p.minDate ? parseISO(p.minDate) : { jy: MIN_YEAR, jm: 1, jd: 1 };
  const max = p.maxDate ? parseISO(p.maxDate) : { jy: 3177, jm: 12, jd: 29 };
  if (!min || !max || gregorian(min) > gregorian(max))
    throw new RangeError(
      "Calender: minDate and maxDate must be valid ISO dates in ascending order (Shamsi 1200–3177).",
    );
  const minISO = gregorian(min),
    maxISO = gregorian(max);
  const clamp = (day: Day) =>
    gregorian(day) < minISO ? min : gregorian(day) > maxISO ? max : day;
  const selected = parse(raw);
  const [month, setMonth] = useState<Day>(() => clamp(selected ?? current));
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const names = months[locale];
  const blocked = (day: Day) => {
    const iso = gregorian(day);
    return iso < minISO || iso > maxISO || !!p.isDateDisabled?.(iso);
  };
  const invalid = !!raw.trim() && (!selected || blocked(selected));
  const cls = (part: CalenderPart, state: Partial<CalenderState> = {}) => {
    const custom = p.classNames?.[part];
    const full = {
      isOpen,
      isDisabled: disabled,
      isSelected: false,
      isToday: false,
      date: null,
      ...state,
    };
    return (
      [
        !unstyle && `calender__${part}`,
        !unstyle &&
          classNamePrefix !== "calender" &&
          `${classNamePrefix}__${part}`,
        typeof custom === "function" ? custom(full) : custom,
        part === "root" && p.className,
      ]
        .filter(Boolean)
        .join(" ") || undefined
    );
  };
  function setOpen(next: boolean, restore = true) {
    if (next && (disabled || readOnly)) return;
    if (next) {
      returnFocus.current = document.activeElement as HTMLElement;
      setMonth(clamp(selected ?? current));
    }
    setInternalOpen(next);
    p.onOpenChange?.(next);
    if (!next && restore)
      requestAnimationFrame(() => {
        if (!dialog.current?.open) returnFocus.current?.focus();
      });
  }
  function setText(text: string) {
    setDraft(text);
    p.onInputChange?.(text);
  }
  function emit(next: string | null) {
    lastEmitted.current = next;
    setInternalValue(next);
    p.onChange?.(next);
  }
  function choose(day: Day | null) {
    if (day && blocked(day)) return;
    setText(day ? format(day) : "");
    emit(day ? gregorian(day) : null);
    if (closeOnSelect) {
      returnFocus.current = input.current;
      setOpen(false);
    }
  }
  useEffect(() => {
    if (value !== lastEmitted.current) {
      const day = parseISO(value);
      setDraft(day ? format(day) : "");
    }
    lastEmitted.current = undefined;
  }, [value]);
  useEffect(() => {
    const el = dialog.current;
    if (isOpen && view === "modal" && el && !el.open) el.showModal();
    if (!isOpen && el?.open) el.close();
    if (isOpen) {
      const target = view === "modal" ? el : panel.current;
      target
        ?.querySelector<HTMLButtonElement>('[data-focus-day="true"]')
        ?.focus();
    }
  }, [isOpen, view]);
  useEffect(() => {
    input.current?.setCustomValidity(
      invalid ? "Enter a valid, available Shamsi date (YYYY/MM/DD)." : "",
    );
  }, [invalid]);
  useEffect(() => {
    if (!isOpen || view !== "dropdown") return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false, false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  });
  const weekday = (day: Day) => (j2d(day.jy, day.jm, day.jd) + 2) % 7;
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, day: Day) {
    const offsets: Record<string, number> = {
      ArrowLeft: 1,
      ArrowRight: -1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: -weekday(day),
      End: 6 - weekday(day),
    };
    const offset = offsets[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    const next = d2j(j2d(day.jy, day.jm, day.jd) + offset);
    if (blocked(next)) return;
    setMonth(next);
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLButtonElement>(`[data-date="${gregorian(next)}"]`)
        ?.focus(),
    );
  }
  const length = jalaaliMonthLength(month.jy, month.jm);
  const days = Array.from({ length }, (_, i) => ({ ...month, jd: i + 1 }));
  const focused =
    days.find((d) => d.jd === month.jd && !blocked(d)) ??
    days.find((d) => !blocked(d));
  const monthIndex = (day: Day) => day.jy * 12 + day.jm - 1;
  function move(delta: number) {
    const index = monthIndex(month) + delta;
    setMonth(
      clamp({ jy: Math.floor(index / 12), jm: (index % 12) + 1, jd: 1 }),
    );
  }
  function trapFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const elements = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not(:disabled):not([tabindex="-1"]), select:not(:disabled)',
      ),
    );
    const first = elements[0],
      last = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  const content = (
    <>
      <div className={cls("header")}>
        <h2 id={`${id}-title`} className={cls("title")}>
          {p.title ?? "انتخاب تاریخ"}
        </h2>
        <button
          type="button"
          className={cls("close")}
          aria-label="Close calendar"
          onClick={() => setOpen(false)}
        >
          ×
        </button>
      </div>
      <div className={cls("navigation")}>
        <button
          type="button"
          className={cls("previous")}
          aria-label="Previous month"
          disabled={monthIndex(month) <= monthIndex(min)}
          onClick={() => move(-1)}
        >
          →
        </button>
        <select
          className={cls("monthSelect")}
          aria-label="Month"
          value={month.jm}
          onChange={(e) =>
            setMonth(clamp({ ...month, jm: Number(e.target.value), jd: 1 }))
          }
        >
          {names.map((name, i) => (
            <option
              className={cls("option")}
              key={name}
              value={i + 1}
              disabled={
                monthIndex({ ...month, jm: i + 1 }) < monthIndex(min) ||
                monthIndex({ ...month, jm: i + 1 }) > monthIndex(max)
              }
            >
              {name}
            </option>
          ))}
        </select>
        <select
          className={cls("yearSelect")}
          aria-label="Year"
          value={month.jy}
          onChange={(e) =>
            setMonth(clamp({ ...month, jy: Number(e.target.value), jd: 1 }))
          }
        >
          {Array.from(
            { length: max.jy - min.jy + 1 },
            (_, i) => max.jy - i,
          ).map((year) => (
            <option className={cls("option")} key={year} value={year}>
              {digits(year)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={cls("next")}
          aria-label="Next month"
          disabled={monthIndex(month) >= monthIndex(max)}
          onClick={() => move(1)}
        >
          ←
        </button>
      </div>
      <p className={cls("monthTitle")} aria-live="polite">
        {names[month.jm - 1]} {digits(month.jy)}
      </p>
      <div className={cls("weekdays")} aria-hidden="true">
        {["ش", "ی", "د", "س", "چ", "پ", "ج"].map((d) => (
          <span className={cls("weekday")} key={d}>
            {d}
          </span>
        ))}
      </div>
      <div
        className={cls("days")}
        role="group"
        aria-label="Days; use arrow keys to navigate"
      >
        {Array.from({ length: weekday({ ...month, jd: 1 }) }, (_, i) => (
          <span
            className={cls("emptyDay")}
            key={`empty-${i}`}
            aria-hidden="true"
          />
        ))}
        {days.map((day) => {
          const iso = gregorian(day),
            isSelected = !!selected && gregorian(selected) === iso,
            isToday = iso === gregorian(current),
            isDisabled = blocked(day);
          return (
            <button
              type="button"
              key={iso}
              className={cls("day", {
                date: iso,
                isSelected,
                isToday,
                isDisabled,
              })}
              data-date={iso}
              data-selected={isSelected}
              data-today={isToday}
              data-focus-day={day.jd === focused?.jd}
              aria-label={`${digits(day.jd)} ${names[month.jm - 1]} ${digits(month.jy)}`}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              disabled={isDisabled}
              tabIndex={day.jd === focused?.jd ? 0 : -1}
              onKeyDown={(e) => keyboard(e, day)}
              onClick={() => choose(day)}
            >
              {digits(day.jd)}
            </button>
          );
        })}
      </div>
      <div className={cls("footer")}>
        {showToday && (
          <button
            type="button"
            className={cls("today")}
            disabled={blocked(current)}
            onClick={() => choose(current)}
          >
            امروز · Today
          </button>
        )}
        <span className={cls("hint")}>↑ ↓ ← → · Enter · Esc</span>
      </div>
    </>
  );
  return (
    <div
      ref={root}
      className={cls("root")}
      dir="rtl"
      lang={locale}
      onKeyDown={(e) => {
        if (isOpen && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      {!unstyle && <style>{defaultStyles}</style>}
      {p.label && (
        <label className={cls("label")} htmlFor={id}>
          {p.label}
        </label>
      )}
      <div className={cls("control")} data-invalid={invalid}>
        <input
          {...p.inputProps}
          ref={(node) => {
            input.current = node;
            if (typeof p.inputRef === "function") p.inputRef(node);
            else if (p.inputRef) p.inputRef.current = node;
          }}
          id={id}
          className={
            [cls("input"), p.inputProps?.className].filter(Boolean).join(" ") ||
            undefined
          }
          type="text"
          dir="ltr"
          autoComplete={p.inputProps?.autoComplete ?? "off"}
          placeholder={p.placeholder ?? "سال / ماه / روز"}
          value={raw}
          disabled={disabled}
          readOnly={readOnly}
          required={p.required}
          aria-label={
            p.inputProps?.["aria-label"] ?? (p.label ? undefined : "Date")
          }
          aria-invalid={p.inputProps?.["aria-invalid"] ?? invalid}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${id}-panel` : undefined}
          onClick={(e) => {
            p.inputProps?.onClick?.(e);
            if (!e.defaultPrevented && !isOpen) setOpen(true);
          }}
          onKeyDown={(e) => {
            p.inputProps?.onKeyDown?.(e);
            if (
              !e.defaultPrevented &&
              (e.key === "ArrowDown" || e.key === "Enter") &&
              !isOpen
            ) {
              e.preventDefault();
              setOpen(true);
            }
          }}
          onChange={(e) => {
            const text = e.target.value;
            setText(text);
            const day = parse(text);
            if (!text.trim()) emit(null);
            else if (day && !blocked(day)) emit(gregorian(day));
            else {
              emit(null);
              p.onInvalid?.(text);
            }
          }}
        />
        {p.name && (
          <input
            type="hidden"
            name={p.name}
            value={selected && !invalid ? gregorian(selected) : ""}
            disabled={disabled}
          />
        )}
        {clearable && raw && (
          <button
            type="button"
            className={cls("clear")}
            aria-label="Clear date"
            disabled={disabled || readOnly}
            onClick={() => choose(null)}
          >
            ×
          </button>
        )}
        <button
          type="button"
          className={cls("trigger")}
          aria-label="باز کردن تقویم / Open calendar"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${id}-panel` : undefined}
          disabled={disabled || readOnly}
          onClick={() => setOpen(!isOpen)}
        >
          <svg
            className={cls("icon")}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="16" rx="3" />
            <path d="M7 3v4M17 3v4M3 11h18M7 15h2m3 0h2m3 0h1M7 18h2m3 0h2" />
          </svg>
        </button>
      </div>
      {view === "modal" ? (
        <dialog
          onKeyDown={trapFocus}
          ref={dialog}
          id={`${id}-panel`}
          className={cls("panel")}
          data-view="modal"
          aria-labelledby={`${id}-title`}
          onCancel={(e) => {
            e.preventDefault();
            setOpen(false);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              const r = e.currentTarget.getBoundingClientRect();
              if (
                e.clientX < r.left ||
                e.clientX > r.right ||
                e.clientY < r.top ||
                e.clientY > r.bottom
              )
                setOpen(false);
            }
          }}
        >
          {content}
        </dialog>
      ) : (
        isOpen && (
          <div
            ref={panel}
            id={`${id}-panel`}
            className={cls("panel")}
            data-view="dropdown"
            role="dialog"
            aria-labelledby={`${id}-title`}
            onBlur={(e) => {
              if (e.relatedTarget && !root.current?.contains(e.relatedTarget))
                setOpen(false, false);
            }}
          >
            {content}
          </div>
        )
      )}
    </div>
  );
}
