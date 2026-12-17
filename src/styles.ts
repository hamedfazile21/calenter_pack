import { themeStyles } from "./theme.js";

// Layout remains available in unstyled mode; appearance is scoped per instance.
// The low-priority layer lets ordinary CSS and Tailwind utilities override defaults.
export const layoutStyles = `@layer calender {
:where(.calender__root) {
  position:relative;
  display:block;
}
:where(.calender__root *) {
  box-sizing:border-box;
}
:where(.calender__control) {
  display:flex;
  align-items:center;
  gap:2px;
  padding:0 2px;
}
:where(.calender__input) {
  width:100%;
  min-width:0;
}
:where(.calender__trigger,.calender__clear,.calender__close,.calender__previous,.calender__next,.calender__today) {
  display:inline-flex;
  flex-shrink:0;
  align-items:center;
  justify-content:center;
  min-width:30px;
  min-height:30px;
  padding:5px;
  cursor:pointer;
}
:where(.calender__icon) {
  width:18px;
  height:18px;
  display:block;
}
:where(.calender__panel) {
  padding:8px;
  width:258px;
  max-width:calc(100vw - 24px);
  max-height:calc(100dvh - 24px);
  overflow:auto;
  box-sizing:border-box;
}
:where(.calender__panel[data-view="inline"]) {
  margin:0;
  min-width:0;
  max-width:100%;
  max-height:none;
  border:0;
}
:where(.calender__root[data-type="button"] .calender__trigger) {
  flex:1;
  min-width:0;
  gap:8px;
  justify-content:space-between;
}
:where(.calender__trigger bdi) {
  overflow:hidden;
  white-space:nowrap;
  text-overflow:ellipsis;
}
:where(.calender__panel[data-view="dropdown"]) {
  position:absolute;
  width:min(100%, 258px);
  inset-block-start:calc(100% + 7px);
  inset-inline-end:0;
  z-index:50;
}
:where(.calender__panel[data-view="modal"]) {
  margin:auto;
}
:where(.calender__header) {
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-bottom:8px;
}
:where(.calender__title) {
  margin:0;
}
:where(.calender__navigation) {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:4px;
  min-height:40px;
  margin-bottom:8px;
}
:where(.calender__previous,.calender__next) {
  width:30px;
  height:30px;
}
:where(.calender__monthTitle) {
  flex:1;
  min-width:0;
  text-align:center;
  margin:0;
}
:where(.calender__monthSelect,.calender__yearSelect) {
  min-width:0;
  min-height:30px;
  padding:0;
  cursor:pointer;
}
:where(.calender__weekdays,.calender__days) {
  display:grid;
  grid-template-columns:repeat(7,minmax(0,1fr));
  gap:2px 0;
}
:where(.calender__weekdays) {
  margin-bottom:4px;
}
:where(.calender__weekday) {
  overflow-wrap:anywhere;
  text-align:center;
  padding:5px 0;
}
:where(.calender__day,.calender__monthOption,.calender__yearOption) {
  display:flex;
  align-items:center;
  justify-content:center;
  width:32px;
  max-width:100%;
  justify-self:center;
  min-width:0;
  aspect-ratio:1;
  padding:0;
  cursor:pointer;
}
:where(.calender__months,.calender__years) {
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:4px;
  min-height:200px;
  padding:0;
}
:where(.calender__monthOption,.calender__yearOption) {
  width:max-content;
  height:30px;
  aspect-ratio:auto;
  align-self:center;
  padding:3px 4px;
  overflow-wrap:anywhere;
}
:where(.calender__root button:disabled) {
  cursor:not-allowed;
}
:where(.calender__root input:disabled,.calender__root select:disabled) {
  cursor:not-allowed;
}
:where(.calender__footer) {
  margin-top:8px;
  padding-top:6px;
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:6px;
}
}`;

export const defaultStyles = `@layer calender {
${themeStyles}
:where(.calender__root:not([data-unstyled="true"])) {
  font:14px/1.5 "Segoe UI",Arial,sans-serif;
  color:var(--calender-text);
  -webkit-font-smoothing:antialiased;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__control) {
  border:1px solid var(--calender-border);
  border-radius:6px;
  background:var(--calender-background);
  box-shadow:none;
  transition:border-color .15s ease,box-shadow .15s ease;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__control:focus-within) {
  border-color:var(--calender-accent);
  box-shadow:0 0 0 3px color-mix(in srgb,var(--calender-accent) 12%,transparent);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__input) {
  font:inherit;
  font-variant-numeric:tabular-nums;
  border:0;
  background:transparent;
  color:inherit;
  outline:none;
  letter-spacing:.025em;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__input)::placeholder {
  color:var(--calender-muted);
  opacity:1;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__trigger,.calender__root:not([data-unstyled="true"]) .calender__clear,.calender__root:not([data-unstyled="true"]) .calender__close,.calender__root:not([data-unstyled="true"]) .calender__previous,.calender__root:not([data-unstyled="true"]) .calender__next,.calender__root:not([data-unstyled="true"]) .calender__today) {
  font:inherit;
  border:0;
  border-radius:4px;
  background:transparent;
  color:var(--calender-muted);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__clear,.calender__root:not([data-unstyled="true"]) .calender__close) {
  font-size:20px;
  line-height:1;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__panel) {
  font:inherit;
  color:inherit;
  background:var(--calender-background);
  border:1px solid var(--calender-border);
  border-radius:6px;
  box-shadow:0 0 4px 1px var(--calender-shadow);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__panel)::backdrop {
  background:var(--calender-backdrop);
  backdrop-filter:blur(3px);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__title) {
  font-size:15px;
  font-weight:600;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__previous,.calender__root:not([data-unstyled="true"]) .calender__next) {
  border-radius:50%;
  color:var(--calender-accent);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__monthTitle) {
  font-weight:400;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__monthSelect,.calender__root:not([data-unstyled="true"]) .calender__yearSelect) {
  font:inherit;
  border:0;
  border-radius:4px;
  background:transparent;
  color:inherit;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__yearSelect) {
  font-variant-numeric:tabular-nums;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__monthSelect[aria-pressed="true"],.calender__root:not([data-unstyled="true"]) .calender__yearSelect[aria-pressed="true"]) {
  color:var(--calender-accent);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__weekday) {
  font-size:12px;
  font-weight:400;
  color:var(--calender-accent);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__day,.calender__root:not([data-unstyled="true"]) .calender__monthOption,.calender__root:not([data-unstyled="true"]) .calender__yearOption) {
  font:inherit;
  font-size:13px;
  font-variant-numeric:tabular-nums;
  border:1px solid transparent;
  border-radius:50%;
  background:transparent;
  color:inherit;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__day[data-today="true"]) {
  background:var(--calender-accent);
  border-color:var(--calender-background);
  color:var(--calender-accent-text);
  box-shadow:0 0 0 2px var(--calender-accent);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__monthOption,.calender__root:not([data-unstyled="true"]) .calender__yearOption) {
  border-radius:10px;
}
@media (hover:hover) {
:where(.calender__root:not([data-unstyled="true"]) button:not(:disabled):not(.calender__monthSelect):not(.calender__yearSelect):hover) {
  background:var(--calender-hover);
  color:var(--calender-accent);
}
}
:where(.calender__root:not([data-unstyled="true"]) .calender__day[data-selected="true"],.calender__root:not([data-unstyled="true"]) .calender__monthOption[aria-pressed="true"],.calender__root:not([data-unstyled="true"]) .calender__yearOption[aria-pressed="true"]) {
  background:var(--calender-accent);
  border-color:var(--calender-background);
  color:var(--calender-accent-text);
  font-weight:400;
  box-shadow:0 0 0 2px var(--calender-accent);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__monthOption[aria-pressed="true"],.calender__root:not([data-unstyled="true"]) .calender__yearOption[aria-pressed="true"]) {
  border-color:var(--calender-accent);
  box-shadow:0 1px 4px var(--calender-shadow);
}
:where(.calender__root:not([data-unstyled="true"]) button:disabled) {
  color:var(--calender-disabled);
  box-shadow:none;
}
:where(.calender__root:not([data-unstyled="true"]) input:disabled,.calender__root:not([data-unstyled="true"]) select:disabled) {
  opacity:.5;
}
:where(.calender__root:not([data-unstyled="true"]) button:focus-visible,.calender__root:not([data-unstyled="true"]) select:focus-visible) {
  outline:2px solid var(--calender-accent);
  outline-offset:2px;
}
:where(.calender__root:not([data-unstyled="true"]) .calender__footer) {
  border-top:1px solid var(--calender-border);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__hint) {
  font-size:10px;
  color:var(--calender-muted);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__control[data-invalid="true"]) {
  border-color:var(--calender-error);
}
:where(.calender__root:not([data-unstyled="true"]) .calender__control[data-invalid="true"]:focus-within) {
  box-shadow:0 0 0 3px color-mix(in srgb,var(--calender-error) 7%,transparent);
}
@media (prefers-reduced-motion:no-preference) {
:where(.calender__root:not([data-unstyled="true"]) button) {
  transition:background-color .15s ease,color .15s ease,box-shadow .15s ease;
}
}
@media (prefers-reduced-motion:reduce) {
:where(.calender__root:not([data-unstyled="true"]) .calender__control) {
  transition:none;
}
}
}`;
