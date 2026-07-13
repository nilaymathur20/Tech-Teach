import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark";
type Density = "compact" | "comfortable" | "spacious";

interface SettingsState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  language: string;
  setLanguage: (l: string) => void;
  density: Density;
  setDensity: (d: Density) => void;
  codeFontSize: number;
  setCodeFontSize: (n: number) => void;
  reducedMotion: boolean;
  setReducedMotion: (b: boolean) => void;
}

const SettingsContext = createContext<SettingsState | null>(null);

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem("theme") === "dark" ? "dark" : "light"));
  const [language, setLanguageState] = useState<string>(() => localStorage.getItem("language") || "en");
  const [density, setDensityState] = useState<Density>(() => (localStorage.getItem("density") as Density) || "comfortable");
  const [codeFontSize, setCodeFontSizeState] = useState<number>(() => Number(localStorage.getItem("codeFontSize")) || 14);
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => localStorage.getItem("reducedMotion") === "true");

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark"); else root.classList.remove("dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Apply density
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-density", density);
    localStorage.setItem("density", density);
  }, [density]);

  // Apply language
  useEffect(() => {
    document.documentElement.setAttribute("lang", language);
    localStorage.setItem("language", language);
  }, [language]);

  // Apply motion
  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) root.setAttribute("data-reduced-motion", "true"); else root.removeAttribute("data-reduced-motion");
    localStorage.setItem("reducedMotion", String(reducedMotion));
  }, [reducedMotion]);

  // Apply code font size CSS var
  useEffect(() => {
    document.documentElement.style.setProperty("--code-font-size", `${codeFontSize}px`);
    localStorage.setItem("codeFontSize", String(codeFontSize));
  }, [codeFontSize]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  const setLanguage = useCallback((l: string) => setLanguageState(l), []);
  const setDensity = useCallback((d: Density) => setDensityState(d), []);
  const setCodeFontSize = useCallback((n: number) => setCodeFontSizeState(n), []);
  const setReducedMotion = useCallback((b: boolean) => setReducedMotionState(b), []);

  const value = useMemo<SettingsState>(() => ({
    theme, setTheme,
    language, setLanguage,
    density, setDensity,
    codeFontSize, setCodeFontSize,
    reducedMotion, setReducedMotion,
  }), [theme, language, density, codeFontSize, reducedMotion, setTheme, setLanguage, setDensity, setCodeFontSize, setReducedMotion]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
};

export default SettingsContext;


