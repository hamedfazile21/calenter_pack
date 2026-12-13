// Low-priority layer lets ordinary CSS and Tailwind utilities override defaults.
export const defaultStyles = `@layer calender {
:where(.calender__root) {
  --calender-accent:#2563eb;
  --calender-muted:#64748b;
  --calender-hover:#eff6ff;
  --calender-border:#e2e8f0;
  position:relative;
  display:block;
  font:14px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;
  color:#1e293b;
  -webkit-font-smoothing:antialiased;
}
:where(.calender__root *) {box-sizing:border-box}
:where(.calender__label) {display:block;font-weight:500;margin-bottom:8px;color:#334155}
:where(.calender__control) {
  display:flex;
  align-items:center;
  gap:2px;
  padding:2px;
  border:1px solid var(--calender-border);
  border-radius:4px;
  background:#fff;
  box-shadow:none;
  transition:border-color .15s ease,box-shadow .15s ease;
}
:where(.calender__control:focus-within) {
  border-color:var(--calender-accent);
  box-shadow:0 0 0 3px color-mix(in srgb,var(--calender-accent) 12%,transparent);
}
:where(.calender__input) {
  font:inherit;
  font-variant-numeric:tabular-nums;
  width:100%;
  min-width:0;
  padding:6px 8px;
  border:0;
  background:transparent;
  color:inherit;
  outline:none;
  letter-spacing:.025em;
}
:where(.calender__input)::placeholder {color:#94a3b8;opacity:1}
:where(.calender__trigger,.calender__clear,.calender__close,.calender__previous,.calender__next,.calender__today) {
  font:inherit;
  display:inline-flex;
  flex-shrink:0;
  align-items:center;
  justify-content:center;
  min-width:30px;
  min-height:30px;
  padding:5px;
  border:0;
  border-radius:4px;
  background:transparent;
  color:var(--calender-muted);
  cursor:pointer;
}
:where(.calender__icon) {width:18px;height:18px;display:block}
:where(.calender__clear,.calender__close) {font-size:20px;line-height:1}
:where(.calender__panel) {
  font:inherit;
  color:inherit;
  background:#fff;
  border:1px solid var(--calender-border);
  border-radius:6px;
  padding:10px;
  width:300px;
  max-width:calc(100vw - 24px);
  max-height:calc(100dvh - 24px);
  overflow:auto;
  box-sizing:border-box;
  box-shadow:0 8px 20px -8px #0f172a20,0 2px 6px -2px #0f172a10;
}
:where(.calender__panel[data-view="dropdown"]) {
  position:absolute;
  width:min(100%, 280px);
  inset-block-start:calc(100% + 7px);
  inset-inline-end:0;
  z-index:50;
}
:where(.calender__panel[data-view="modal"]) {margin:auto}
:where(.calender__panel)::backdrop {background:#0f172a40;backdrop-filter:blur(3px)}
:where(.calender__header) {display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
:where(.calender__title) {margin:0;font-size:15px;font-weight:600}
:where(.calender__navigation) {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:4px;
  margin-bottom:6px;
}
:where(.calender__previous,.calender__next) {color:var(--calender-accent)}
:where(.calender__monthTitle) {flex:1;min-width:0;text-align:center;font-weight:600;margin:0}
:where(.calender__monthSelect,.calender__yearSelect) {
  font:inherit;
  min-width:0;
  min-height:30px;
  padding:0;
  border:0;
  border-radius:4px;
  background:transparent;
  color:inherit;
  cursor:pointer;
}
:where(.calender__yearSelect) {font-variant-numeric:tabular-nums}
:where(.calender__monthSelect[aria-pressed="true"],.calender__yearSelect[aria-pressed="true"]) {
  color:var(--calender-accent);
  background:var(--calender-hover);
}
:where(.calender__weekdays,.calender__days) {
  display:grid;
  grid-template-columns:repeat(7,minmax(0,1fr));
  gap:2px;
}
:where(.calender__weekdays) {margin-bottom:4px}
:where(.calender__weekday) {text-align:center;font-size:11px;font-weight:500;color:var(--calender-muted);padding:4px 0}
:where(.calender__day) {
  font:inherit;
  font-size:13px;
  font-variant-numeric:tabular-nums;
  display:flex;
  align-items:center;
  justify-content:center;
  width:100%;
  min-width:0;
  aspect-ratio:1;
  padding:0;
  border:1px solid transparent;
  border-radius:4px;
  background:transparent;
  color:inherit;
  cursor:pointer;
}
:where(.calender__day[data-today="true"]) {border-color:var(--calender-accent);color:var(--calender-accent);font-weight:600}
:where(.calender__months,.calender__years) {
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:4px;
  min-height:220px;
  padding:0;
}
:where(.calender__monthOption,.calender__yearOption) {
  font:inherit;
  font-size:13px;
  font-variant-numeric:tabular-nums;
  min-width:0;
  min-height:44px;
  padding:0;
  border:1px solid transparent;
  border-radius:4px;
  background:transparent;
  color:inherit;
  cursor:pointer;
  overflow-wrap:anywhere;
}
@media (hover:hover) {
  :where(.calender__root button:not(:disabled):hover) {background:var(--calender-hover);color:var(--calender-accent)}
}
:where(.calender__day[data-selected="true"],.calender__monthOption[aria-pressed="true"],.calender__yearOption[aria-pressed="true"]) {
  background:var(--calender-accent);
  border-color:var(--calender-accent);
  color:#fff;
  font-weight:600;
  box-shadow:none;
}
:where(.calender__root button:disabled) {color:#cbd5e1;cursor:not-allowed;box-shadow:none}
:where(.calender__root input:disabled,.calender__root select:disabled) {opacity:.5;cursor:not-allowed}
:where(.calender__root button:focus-visible,.calender__root select:focus-visible) {
  outline:2px solid var(--calender-accent);
  outline-offset:2px;
}
:where(.calender__footer) {border-top:1px solid var(--calender-border);margin-top:8px;padding-top:6px;display:flex;justify-content:space-between;align-items:center;gap:6px}
:where(.calender__hint) {font-size:10px;color:var(--calender-muted)}
:where(.calender__control[data-invalid="true"]) {border-color:#dc2626}
:where(.calender__control[data-invalid="true"]:focus-within) {box-shadow:0 0 0 3px #dc262612}
@media (prefers-reduced-motion:no-preference) {
  :where(.calender__root button) {transition:background-color .15s ease,color .15s ease,box-shadow .15s ease}
}
@media (prefers-reduced-motion:reduce) {
  :where(.calender__control) {transition:none}
}
}`;
