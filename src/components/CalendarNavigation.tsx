import type { CalenderPart } from "../Calender.js";

type Props = {
  cls: (part: CalenderPart) => string | undefined;
  rtl: boolean;
  monthName: string;
  year: string;
  picker: "days" | "months" | "years";
  text: { month: string; year: string };
  previousLabel: string;
  nextLabel: string;
  previousDisabled: boolean;
  nextDisabled: boolean;
  move: (delta: number) => void;
  togglePicker: (picker: "months" | "years") => void;
};

function Chevron({ right }: { right: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d={right ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} />
    </svg>
  );
}

export function CalendarNavigation({
  cls, rtl, monthName, year, picker, text, previousLabel, nextLabel,
  previousDisabled, nextDisabled, move, togglePicker,
}: Props) {
  return (
      <div className={cls("navigation")}>
        <button
          type="button"
          className={cls("previous")}
          aria-label={previousLabel}
          disabled={previousDisabled}
          onClick={() => move(-1)}
        >
          <Chevron right={rtl} />
        </button>
        <p className={cls("monthTitle")} aria-live="polite">
          
          <>
            <button
              type="button"
              className={cls("monthSelect")}
              aria-label={`${text.month}: ${monthName}`}
              aria-pressed={picker === "months"}
              onClick={() => togglePicker("months")}
            >
              {monthName}{!rtl && ","}
            </button>{" "}
          </>
          
          <button
            type="button"
            className={cls("yearSelect")}
            aria-label={`${text.year}: ${year}`}
            aria-pressed={picker === "years"}
            onClick={() => togglePicker("years")}
          >
            {year}
          </button>
        </p>
        <button
          type="button"
          className={cls("next")}
          aria-label={nextLabel}
          disabled={nextDisabled}
          onClick={() => move(1)}
        >
          <Chevron right={!rtl} />
        </button>
      </div>
  );
}
