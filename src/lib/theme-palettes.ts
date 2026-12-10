export const themePalettes = [
  {
    id: "worklane",
    label: "Worklane",
    description: "Cobalt blue on paper",
    swatch: { light: "oklch(0.52 0.19 264)", dark: "oklch(0.74 0.14 264)" },
  },
  {
    id: "sunlight",
    label: "Sunlight",
    description: "Warm amber and cream",
    swatch: { light: "oklch(0.75 0.16 70)", dark: "oklch(0.81 0.15 75)" },
  },
  {
    id: "ocean",
    label: "Ocean",
    description: "Calm sea blue",
    swatch: { light: "oklch(0.55 0.12 220)", dark: "oklch(0.76 0.11 210)" },
  },
  {
    id: "forest",
    label: "Forest",
    description: "Fresh green",
    swatch: { light: "oklch(0.52 0.13 155)", dark: "oklch(0.75 0.14 155)" },
  },
  {
    id: "dusk",
    label: "Dusk",
    description: "Rose and plum",
    swatch: { light: "oklch(0.55 0.2 345)", dark: "oklch(0.75 0.15 345)" },
  },
  {
    id: "graphite",
    label: "Graphite",
    description: "Neutral grays",
    swatch: { light: "oklch(0.205 0 0)", dark: "oklch(0.922 0 0)" },
  },
] as const;

export type ThemePalette = (typeof themePalettes)[number]["id"];

export const defaultThemePalette: ThemePalette = "worklane";

export const themePaletteStorageKey = "worklane-ui-palette";

export function isThemePalette(value: unknown): value is ThemePalette {
  return themePalettes.some((palette) => palette.id === value);
}
