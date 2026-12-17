import { useEffect, useId, useMemo, useRef, useState } from "react";
import type {
  ComponentPropsWithoutRef,
  KeyboardEvent,
  Ref,
} from "react";
import { dateValue } from "./date.js";
import { getCalendar, MIN_DATE, MAX_DATE } from "./calendar.js";
import type { Calendar } from "./calendar.js";
import type { Day, Locale } from "./date.js";
import { digitFormatter, localeDefaults, localize, type Localization } from "./locale.js";
import { CalendarNavigation } from "./components/CalendarNavigation.js";
import { CalendarIcon, ClearIcon } from "./components/icons.js";
import { colorVariables, type CalenderColors, type CalenderTheme } from "./theme.js";
import { defaultStyles, layoutStyles } from "./styles.js";

export type CalenderPart =
  | "root"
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
  | "months"
  | "years"
  | "monthOption"
  | "yearOption"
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
  /** Date in the selected calendar (YYYY-MM-DD, Latin digits). */
  value?: string | null;
  /** Initial date in the selected calendar. */
  defaultValue?: string | null;
  /** Selected calendar date (YYYY-MM-DD), or null for empty or invalid input. */
  onChange?: (value: string | null) => void;
  /** Optional controlled input text in the selected calendar, including incomplete edits. */
  inputValue?: string;
  onInputChange?: (text: string) => void;
  onInvalid?: (text: string) => void;
  /** Inline calendar or popup trigger. @default "input" */
  type?: "calender" | "input" | "button";
  /** Popup presentation. @default "dropdown" */
  view?: "modal" | "dropdown";
  open?: boolean;
  /** Start the uncontrolled popup open. @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Display language and digits. @default "fa" */
  locale?: Locale;
  /** Override individual month names, weekdays, labels, direction or digits. */
  localization?: Localization;
  /** Digits for onChange and form submissions. @default "latin" */
  outputDigits?: "latin" | "locale";
  /** Calendar system. Arabic uses civil Hijri. @default "persian" */
  calendar?: Calendar;
  timeZone?: string;
  /** Allow dates after today in timeZone. Explicit date bounds still apply. @default true */
  allowFuture?: boolean;
  /** Inclusive Gregorian ISO lower bound. */
  minDate?: string;
  /** Inclusive Gregorian ISO upper bound. */
  maxDate?: string;
  /** Receives a Gregorian ISO date, independent of the display calendar. */
  isDateDisabled?: (date: string) => boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Show a clear button when a value is present. @default true */
  clearable?: boolean;
  closeOnSelect?: boolean;
  /** Show the month heading and picker. @default true */
  showMonth?: boolean;
  /** Show the year heading and picker. @default true */
  showYear?: boolean;
  showToday?: boolean;
  /** Remove default appearance while retaining layout, positioning, and styling hooks. @default false */
  unstyle?: boolean;
  /** Use the device color scheme with "system". @default "light" */
  theme?: CalenderTheme;
  /** Optional per-theme CSS color overrides. */
  colors?: CalenderColors;
  className?: string;
  classNamePrefix?: string;
  classNames?: CalenderClassNames;
  id?: string;
  name?: string;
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
    type = "input",
    view = "dropdown",
    locale = "fa",
    calendar = "persian",
    unstyle = false,
    classNamePrefix = "calender",
    disabled = false,
    readOnly = false,
    closeOnSelect = true,
    clearable = true,
    showMonth = true,
    showYear = true,
    allowFuture = true,
  } = p;
  const adapter = getCalendar(calendar);
  const { toISO: gregorian, fromISO: parseISO, today } = adapter;
  const defaults = useMemo(() => localeDefaults(locale, calendar), [locale, calendar]);
  const { names, text, rtl } = localize(defaults, calendar, p.localization);
  const symbols = p.localization?.digits ?? defaults.digits;
  const numbers = useMemo(() => digitFormatter(symbols), [symbols]);
  const { format, digits } = numbers;
  const parse = (value: string) => adapter.parse(numbers.latin(value));
  const output = (day: Day) => p.outputDigits === "locale" ? digits(dateValue(day)) : dateValue(day);
  const previousNumbers = useRef(numbers);
  const previousCalendar = useRef(calendar);
  const uid = useId();
  const id = p.id ?? uid;
  const [internalValue, setInternalValue] = useState(p.defaultValue ?? null);
  const value = p.value === undefined ? internalValue : p.value;
  const previousValue = useRef(value);
  const lastEmitted = useRef<string | null | undefined>(undefined);
  const [draft, setDraft] = useState(() => {
    const d = value && parse(value);
    return d ? format(d) : "";
  });
  const raw = p.inputValue ?? draft;
  const inline = type === "calender";
  const [internalOpen, setInternalOpen] = useState(p.defaultOpen ?? false);
  const isOpen = inline || ((p.open ?? internalOpen) && !disabled && !readOnly);
  const current = today(p.timeZone);
  const min = parseISO(p.minDate ?? MIN_DATE);
  const configuredMax = parseISO(p.maxDate ?? MAX_DATE);
  if (!min || !configuredMax || gregorian(min) > gregorian(configuredMax))
    throw new RangeError(
      "Calender: minDate and maxDate must be valid ISO dates in ascending order within the supported date range.",
    );
  const max = !allowFuture && gregorian(current) < gregorian(configuredMax)
    ? current
    : configuredMax;
  const minISO = gregorian(min),
    maxISO = gregorian(max);
  const clamp = (day: Day) =>
    gregorian(day) < minISO ? min : gregorian(day) > maxISO ? max : day;
  const selected = parse(raw);
  const [storedMonth, setMonth] = useState<Day>(() => clamp(selected ?? current));
  const month = previousCalendar.current === calendar
    ? storedMonth
    : clamp(parseISO(getCalendar(previousCalendar.current).toISO(storedMonth)) ?? current);
  const [picker, setPicker] = useState<"days" | "months" | "years">("days");
  useEffect(() => {
    if ((picker === "months" && !showMonth) || (picker === "years" && !showYear))
      setPicker("days");
  }, [picker, showMonth, showYear]);
  const [yearPage, setYearPage] = useState(
    () => Math.floor(month.jy / 12) * 12,
  );
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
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
        `calender__${part}`,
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
      setPicker("days");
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
    emit(day ? output(day) : null);
    if (!inline && closeOnSelect) {
      returnFocus.current = input.current ?? trigger.current;
      setOpen(false);
    }
  }
  useEffect(() => {
    const presentationChanged = previousNumbers.current !== numbers || previousCalendar.current !== calendar;
    const oldNumbers = previousNumbers.current;
    const previousAdapter = getCalendar(previousCalendar.current);
    if (previousValue.current !== value && value !== lastEmitted.current) {
      const day = value && parse(value);
      setDraft(day ? format(day) : "");
    } else if (presentationChanged) {
      setDraft((draft) => {
        const day = previousAdapter.parse(oldNumbers.latin(draft));
        const converted = day && parseISO(previousAdapter.toISO(day));
        return converted ? format(converted) : draft;
      });
    }
    if (previousCalendar.current !== calendar) {
      setMonth((day) => clamp(parseISO(previousAdapter.toISO(day)) ?? current));
      setPicker("days");
    }
    previousValue.current = value;
    previousNumbers.current = numbers;
    previousCalendar.current = calendar;
    lastEmitted.current = undefined;
  }, [value, numbers, calendar]);
  useEffect(() => {
    if (inline) return;
    const el = dialog.current;
    if (isOpen && view === "modal" && el && !el.open) el.showModal();
    if (!isOpen && el?.open) el.close();
    if (!isOpen) setPicker("days");
    if (isOpen) {
      const target = view === "modal" ? el : panel.current;
      const focusTarget =
        picker === "days"
          ? target?.querySelector<HTMLButtonElement>('[data-focus-day="true"]')
          : (target?.querySelector<HTMLButtonElement>(
              '[data-picker-option][aria-pressed="true"]:not(:disabled)',
            ) ??
            target?.querySelector<HTMLButtonElement>(
              "[data-picker-option]:not(:disabled)",
            ));
      focusTarget?.focus();
    }
  }, [isOpen, view, picker, inline]);
  useEffect(() => {
    input.current?.setCustomValidity(invalid ? text.invalid : "");
  }, [invalid, text.invalid, type]);
  useEffect(() => {
    if (inline || !isOpen || view !== "dropdown") return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false, false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  });
  const weekday = (day: Day) => (adapter.toDayNumber(day) + 1 - adapter.weekStart + 7) % 7;
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, day: Day) {
    const offsets: Record<string, number> = {
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: -weekday(day),
      End: 6 - weekday(day),
    };
    const offset = offsets[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    const next = adapter.fromDayNumber(adapter.toDayNumber(day) + offset);
    if (blocked(next)) return;
    setMonth(next);
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLButtonElement>(`[data-date="${gregorian(next)}"]`)
        ?.focus(),
    );
  }
  const length = adapter.monthLength(month.jy, month.jm);
  const days = Array.from({ length }, (_, i) => ({ ...month, jd: i + 1 }));
  const focused =
    days.find((d) => d.jd === month.jd && !blocked(d)) ??
    days.find((d) => !blocked(d));
  const monthIndex = (day: Day) => day.jy * 12 + day.jm - 1;
  function move(delta: number) {
    if (picker === "years") {
      setYearPage((year) => year + delta * 12);
      return;
    }
    const index = monthIndex(month) + delta * (picker === "months" ? 12 : 1);
    setMonth(
      clamp({ jy: Math.floor(index / 12), jm: (index % 12) + 1, jd: 1 }),
    );
  }
  function togglePicker(next: "months" | "years") {
    if (next === "years") setYearPage(Math.floor(month.jy / 12) * 12);
    setPicker((previous) => (previous === next ? "days" : next));
  }
  function pickerKeyboard(event: KeyboardEvent<HTMLButtonElement>) {
    const offsets: Record<string, number> = {
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowUp: -3,
      ArrowDown: 3,
    };
    const items = Array.from(
      event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>(
        "[data-picker-option]",
      ),
    );
    const index = items.indexOf(event.currentTarget);
    const offset = offsets[event.key];
    if (offset === undefined && event.key !== "Home" && event.key !== "End")
      return;
    event.preventDefault();
    let next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : index + offset!;
    const step =
      event.key === "End" || (offset !== undefined && offset < 0) ? -1 : 1;
    while (items[next]?.disabled) next += step;
    items[next]?.focus();
  }
  const previousDisabled =
    picker === "years"
      ? yearPage <= min.jy
      : picker === "months"
        ? month.jy <= min.jy
        : monthIndex(month) <= monthIndex(min);
  const nextDisabled =
    picker === "years"
      ? yearPage + 11 >= max.jy
      : picker === "months"
        ? month.jy >= max.jy
        : monthIndex(month) >= monthIndex(max);
  const previousLabel =
    picker === "years"
      ? text.previousYears
      : picker === "months"
        ? text.previousYear
        : text.previous;
  const nextLabel =
    picker === "years"
      ? text.nextYears
      : picker === "months"
        ? text.nextYear
        : text.next;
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
      <CalendarNavigation
        cls={cls}
        rtl={rtl}
        comma={!rtl && defaults.lang.split("-")[0] === "en"}
        monthName={showMonth ? names[month.jm - 1]! : null}
        year={showYear ? digits(month.jy) : null}
        picker={picker}
        text={text}
        previousLabel={previousLabel}
        nextLabel={nextLabel}
        previousDisabled={previousDisabled}
        nextDisabled={nextDisabled}
        move={move}
        togglePicker={togglePicker}
      />
      {picker === "months" ? (
        <div className={cls("months")} role="group" aria-label={text.months}>
          {names.map((name, i) => {
            const isDisabled =
              monthIndex({ ...month, jm: i + 1 }) < monthIndex(min) ||
              monthIndex({ ...month, jm: i + 1 }) > monthIndex(max);
            return (
              <button
                type="button"
                key={name}
                className={cls("monthOption", {
                  isSelected: month.jm === i + 1,
                  isDisabled,
                })}
                data-picker-option
                data-month={i + 1}
                aria-pressed={month.jm === i + 1}
                disabled={isDisabled}
                onKeyDown={pickerKeyboard}
                onClick={() => {
                  setMonth(clamp({ ...month, jm: i + 1, jd: 1 }));
                  setPicker("days");
                }}
              >
                {name}
              </button>
            );
          })}
        </div>
      ) : picker === "years" ? (
        <div className={cls("years")} role="group" aria-label={text.years}>
          {Array.from({ length: 12 }, (_, i) => yearPage + i).map((year) => {
            const isDisabled = year < min.jy || year > max.jy;
            return (
              <button
                type="button"
                key={year}
                className={cls("yearOption", {
                  isSelected: month.jy === year,
                  isDisabled,
                })}
                data-picker-option
                data-year={year}
                aria-pressed={month.jy === year}
                disabled={isDisabled}
                onKeyDown={pickerKeyboard}
                onClick={() => {
                  setMonth(clamp({ ...month, jy: year, jd: 1 }));
                  setPicker("days");
                }}
              >
                {digits(year)}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className={cls("weekdays")} aria-hidden="true">
            {text.weekdays.map((d, index) => (
              <span className={cls("weekday")} key={index}>
                {d}
              </span>
            ))}
          </div>
          <div className={cls("days")} role="group" aria-label={text.days}>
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
                isDisabled = disabled || readOnly || blocked(day);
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
        </>
      )}
    </>
  );
  return (
    <div
      ref={root}
      className={cls("root")}
      dir={rtl ? "rtl" : "ltr"}
      lang={defaults.lang}
      data-type={type}
      data-calendar={calendar}
      data-theme={p.theme ?? "light"}
      style={p.colors && !unstyle ? colorVariables(p.colors) : undefined}
      data-unstyled={unstyle}
      onKeyDown={(e) => {
        if (!inline && isOpen && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <style>{layoutStyles}{!unstyle && defaultStyles}</style>
      {p.name && (
        <input
          type="hidden"
          name={p.name}
          value={selected && !invalid ? output(selected) : ""}
          disabled={disabled}
        />
      )}
      {!inline && (
        <div className={cls("control")} data-invalid={invalid}>
          {type === "input" && (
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
              placeholder={p.placeholder ?? text.placeholder}
              value={raw}
              disabled={disabled}
              readOnly={readOnly}
              required={p.required}
              aria-label={p.inputProps?.["aria-label"] ?? text.date}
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
                else if (day && !blocked(day)) emit(output(day));
                else {
                  emit(null);
                  p.onInvalid?.(text);
                }
              }}
            />
          )}
          {clearable && raw && (
            <button
              type="button"
              className={cls("clear")}
              aria-label={text.clear}
              disabled={disabled || readOnly}
              onClick={() => choose(null)}
            >
              <ClearIcon className={cls("icon")} />
            </button>
          )}
          <button
            type="button"
            ref={trigger}
            id={type === "button" ? id : undefined}
            className={cls("trigger")}
            aria-label={type === "input" ? text.open : undefined}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            aria-controls={isOpen ? `${id}-panel` : undefined}
            disabled={disabled || readOnly}
            onClick={() => setOpen(!isOpen)}
          >
            {type === "button" && <bdi>{raw || p.placeholder || text.title}</bdi>}
            <CalendarIcon className={cls("icon")} />
          </button>
        </div>
      )}
      {inline ? (
        <fieldset
          id={id}
          className={cls("panel")}
          data-view="inline"
          aria-label={p.title ?? text.title}
          disabled={disabled}
        >
          {content}
        </fieldset>
      ) : view === "modal" ? (
        <dialog
          onKeyDown={trapFocus}
          ref={dialog}
          id={`${id}-panel`}
          className={cls("panel")}
          data-view="modal"
          aria-label={p.title ?? text.title}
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
            aria-label={p.title ?? text.title}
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
