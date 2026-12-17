import type { CalenderPart } from "../Calender.js";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons.js";

type Props = {
  cls: (part: CalenderPart) => string | undefined;
  rtl: boolean;
  comma: boolean;
  monthName: string | null;
  year: string | null;
  picker: "days" | "months" | "years";
  text: { month: string; year: string };
  previousLabel: string;
  nextLabel: string;
  previousDisabled: boolean;
  nextDisabled: boolean;
  move: (delta: number) => void;
  togglePicker: (picker: "months" | "years") => void;
};

export function CalendarNavigation({
  cls, rtl, comma, monthName, year, picker, text, previousLabel, nextLabel,
  previousDisabled, nextDisabled, move, togglePicker,
}: Props) {
  const PreviousIcon = rtl ? ChevronRightIcon : ChevronLeftIcon;
  const NextIcon = rtl ? ChevronLeftIcon : ChevronRightIcon;
  return (
      <div className={cls("navigation")}>
        <button
          type="button"
          className={cls("previous")}
          aria-label={previousLabel}
          disabled={previousDisabled}
          onClick={() => move(-1)}
        >
          <PreviousIcon width="16" height="16" />
        </button>
        {(monthName || year) && (
          <p className={cls("monthTitle")} aria-live="polite">
            {monthName && (
              <button
                type="button"
                className={cls("monthSelect")}
                aria-label={`${text.month}: ${monthName}`}
                aria-pressed={picker === "months"}
                onClick={() => togglePicker("months")}
              >
                {monthName}{comma && year && ","}
              </button>
            )}
            {monthName && year && " "}
            {year && (
              <button
                type="button"
                className={cls("yearSelect")}
                aria-label={`${text.year}: ${year}`}
                aria-pressed={picker === "years"}
                onClick={() => togglePicker("years")}
              >
                {year}
              </button>
            )}
          </p>
        )}
        <button
          type="button"
          className={cls("next")}
          aria-label={nextLabel}
          disabled={nextDisabled}
          onClick={() => move(1)}
        >
          <NextIcon width="16" height="16" />
        </button>
      </div>
  );
}
