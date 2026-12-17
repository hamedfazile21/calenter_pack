import type { CSSProperties } from "react";

const light = {
  background: "#fff",
  text: "#111",
  border: "#cbd5e1",
  muted: "#64748b",
  accent: "#007bff",
  accentText: "#fff",
  hover: "#eff6ff",
  disabled: "#cbd5e1",
  error: "#dc2626",
  shadow: "#94a3b866",
  backdrop: "#0f172a40",
};

const dark: typeof light = {
  background: "#18181b",
  text: "#fafafa",
  border: "#3f3f46",
  muted: "#a1a1aa",
  accent: "#60a5fa",
  accentText: "#101827",
  hover: "#27272a",
  disabled: "#71717a",
  error: "#f87171",
  shadow: "#00000066",
  backdrop: "#00000080",
};

export type CalenderTheme = "light" | "dark" | "system";
export type CalenderColors = {
  light?: Partial<typeof light>;
  dark?: Partial<typeof light>;
};

const keys = Object.keys(light) as (keyof typeof light)[];
function cssName(key: keyof typeof light) {
  return key === "accentText" ? "accent-text" : key;
}

// Keep caller values on the instance. Only built-in defaults enter the stylesheet.
export function colorVariables(colors: CalenderColors): CSSProperties {
  const variables: Record<string, string> = {};
  for (const mode of ["light", "dark"] as const) {
    const palette = colors[mode];
    if (!palette) continue;
    for (const key of keys) {
      const value = palette[key];
      if (value) variables[`--calender-${mode}-${cssName(key)}`] = value;
    }
  }
  return variables;
}

function paletteStyles(mode: "light" | "dark") {
  const defaults = mode === "light" ? light : dark;
  return `color-scheme:${mode};\n` + keys.map(key => {
    const name = cssName(key);
    return `--calender-${name}:var(--calender-${mode}-${name},${defaults[key]});`;
  }).join("\n");
}

const styled = '.calender__root:not([data-unstyled="true"])';
export const themeStyles = `
:where(${styled}) { ${paletteStyles("light")} }
:where(${styled}[data-theme="dark"]) { ${paletteStyles("dark")} }
@media (prefers-color-scheme: dark) {
  :where(${styled}[data-theme="system"]) { ${paletteStyles("dark")} }
}
`;
