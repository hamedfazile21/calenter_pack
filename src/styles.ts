// Low-priority layer lets ordinary CSS and Tailwind utilities override defaults.
export const defaultStyles = `@layer calender {
:where(.calender__root) {position:relative;display:block;font-family:Inter,Arial,sans-serif;color:#24352f;font-size:14px;--calender-accent:#27624b;--calender-muted:#76867e}
:where(.calender__root *) {box-sizing:border-box}
:where(.calender__label) {display:block;font-weight:600;margin-bottom:9px}
:where(.calender__control) {display:flex;align-items:center;border:1px solid #cbd7d0;border-radius:12px;background:#fff;overflow:hidden;box-shadow:0 2px 4px #233f2d04}
:where(.calender__control:focus-within) {border-color:var(--calender-accent);box-shadow:0 0 0 3px #27624b18}
:where(.calender__input) {font:inherit;width:100%;min-width:0;padding:14px 16px;border:0;background:transparent;color:inherit;outline:none;letter-spacing:1px}
:where(.calender__trigger,.calender__clear,.calender__close,.calender__previous,.calender__next,.calender__today) {font:inherit;display:inline-flex;align-items:center;justify-content:center;min-width:40px;min-height:40px;border:0;border-radius:9px;background:transparent;color:inherit;cursor:pointer;padding:8px}
:where(.calender__icon) {width:20px;height:20px;display:block}
:where(.calender__panel) {color:#24352f;font:14px Inter,Arial,sans-serif;background:white;border:1px solid #dce5df;border-radius:18px;padding:22px;width:350px;max-width:calc(100vw - 24px);box-shadow:0 18px 65px #163b2924;max-height:calc(100dvh - 24px);overflow:auto;box-sizing:border-box}
:where(.calender__panel[data-view="dropdown"]) {position:absolute;inset-block-start:calc(100% + 8px);inset-inline-end:0;z-index:50}
:where(.calender__panel[data-view="modal"]) {margin:auto}
:where(.calender__panel)::backdrop {background:#142c2459;backdrop-filter:blur(4px)}
:where(.calender__header) {display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
:where(.calender__title) {margin:0;font-size:17px;font-weight:600}
:where(.calender__navigation) {display:flex;align-items:center;gap:8px}
:where(.calender__monthSelect,.calender__yearSelect) {font:inherit;min-width:0;flex:1;border:0;border-radius:8px;background:transparent;color:inherit;padding:9px 5px;cursor:pointer}
:where(.calender__months,.calender__years) {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;min-height:240px}
:where(.calender__monthOption,.calender__yearOption) {font:inherit;min-width:0;min-height:48px;padding:8px 4px;border:0;border-radius:10px;background:transparent;color:inherit;cursor:pointer;overflow-wrap:anywhere}
:where(.calender__monthOption:hover,.calender__yearOption:hover,.calender__monthSelect:hover,.calender__yearSelect:hover) {background:#edf4ef}
:where(.calender__monthOption[aria-pressed="true"],.calender__yearOption[aria-pressed="true"]) {background:var(--calender-accent,#27624b);color:white}
:where(.calender__monthSelect[aria-pressed="true"],.calender__yearSelect[aria-pressed="true"]) {color:var(--calender-accent,#27624b);background:#edf4ef}
:where(.calender__monthTitle) {text-align:center;font-weight:600;margin:22px 0 14px}
:where(.calender__weekdays,.calender__days) {display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
:where(.calender__weekday) {text-align:center;font-size:11px;color:#76867e;padding:8px 0}
:where(.calender__day) {font:inherit;min-width:0;min-height:40px;padding:0;border:1px solid transparent;border-radius:10px;background:transparent;color:inherit;cursor:pointer}
:where(.calender__day:hover,.calender__trigger:hover,.calender__clear:hover,.calender__close:hover,.calender__previous:hover,.calender__next:hover,.calender__today:hover) {background:#edf4ef}
:where(.calender__day[data-today="true"]) {border-color:#8aac98}
:where(.calender__day[data-selected="true"]) {background:var(--calender-accent,#27624b);color:white;box-shadow:0 3px 8px #27624b25}
:where(.calender__root button:disabled,.calender__root input:disabled,.calender__root select:disabled) {opacity:.35;cursor:not-allowed}
:where(.calender__root button:focus-visible,.calender__root select:focus-visible) {outline:2px solid #27624b;outline-offset:2px}
:where(.calender__footer) {border-top:1px solid #edf1ee;margin-top:16px;padding-top:12px;display:flex;justify-content:space-between;align-items:center;gap:8px}
:where(.calender__hint) {font-size:10px;color:#76867e}
:where(.calender__control[data-invalid="true"]) {border-color:#c34a4a}
}`;
