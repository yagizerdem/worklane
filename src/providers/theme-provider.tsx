import { createContext, useContext, useEffect, useState } from "react";
import {
  defaultThemePalette,
  isThemePalette,
  themePaletteStorageKey,
  type ThemePalette,
} from "@lib/theme-palettes";

type Theme = "dark" | "light" | "system";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  palette: ThemePalette;
  setPalette: (palette: ThemePalette) => void;
};

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
  palette: defaultThemePalette,
  setPalette: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof window === "undefined"
      ? defaultTheme
      : (localStorage.getItem(storageKey) as Theme) || defaultTheme,
  );

  const [palette, setPalette] = useState<ThemePalette>(() => {
    if (typeof window === "undefined") return defaultThemePalette;
    const storedPalette = localStorage.getItem(themePaletteStorageKey);
    return isThemePalette(storedPalette) ? storedPalette : defaultThemePalette;
  });

  useEffect(() => {
    window.document.documentElement.dataset.palette = palette;
  }, [palette]);

  useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";

      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme);
      setTheme(theme);
    },
    palette,
    setPalette: (palette: ThemePalette) => {
      localStorage.setItem(themePaletteStorageKey, palette);
      setPalette(palette);
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};
