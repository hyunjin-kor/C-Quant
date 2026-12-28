import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode
} from "react";
import { getBridge, type AppLocale, type AppSettings } from "./desktopBridge";

/**
 * Theme, language and motion preferences.
 *
 * localStorage is read first because it is available before the first paint. The
 * settings file holds the same values for the tray menu and the notifications of the
 * main process, and is brought in line whenever the window starts.
 */

type Preferences = Pick<AppSettings, "theme" | "reducedMotion"> & { locale: AppLocale };

type ThemeContextValue = Preferences & {
  /** "system" resolved to what is on screen. */
  effectiveTheme: "light" | "dark";
  setPreferences: (changes: Partial<Preferences>) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEYS: Record<keyof Preferences, string> = {
  theme: "cquant:theme",
  locale: "cquant:locale",
  reducedMotion: "cquant:reducedMotion"
};

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function followDarkQuery(onChange: () => void) {
  darkQuery.addEventListener("change", onChange);
  return () => darkQuery.removeEventListener("change", onChange);
}

function readStored(): Partial<Preferences> {
  const theme = localStorage.getItem(STORAGE_KEYS.theme);
  const locale = localStorage.getItem(STORAGE_KEYS.locale);
  const reducedMotion = localStorage.getItem(STORAGE_KEYS.reducedMotion);
  return {
    ...(theme === "light" || theme === "dark" || theme === "system" ? { theme } : {}),
    ...(locale === "ko" || locale === "en" ? { locale } : {}),
    ...(reducedMotion === null ? {} : { reducedMotion: reducedMotion === "true" })
  };
}

const defaults = (): Preferences => ({
  theme: "light",
  locale: navigator.language.toLowerCase().startsWith("ko") ? "ko" : "en",
  reducedMotion: false
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preferences, setState] = useState<Preferences>(() => ({ ...defaults(), ...readStored() }));
  // Chromium sends no event for a change that a render has already read, so the value must
  // come from the query at every render.
  const systemIsDark = useSyncExternalStore(followDarkQuery, () => darkQuery.matches);

  const setPreferences = useCallback((changes: Partial<Preferences>) => {
    setState((current) => ({ ...current, ...changes }));
    for (const [key, value] of Object.entries(changes)) {
      localStorage.setItem(STORAGE_KEYS[key as keyof Preferences], String(value));
    }
    // A failure is logged by the main process; the values above stay valid without it.
    getBridge()
      ?.saveAppSettings(changes)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getBridge()
      ?.getAppSettings()
      .then(({ theme, locale, reducedMotion }) => {
        if (cancelled) return;
        setPreferences({
          ...defaults(),
          theme,
          reducedMotion,
          ...(locale ? { locale } : {}),
          ...readStored()
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [setPreferences]);

  const { theme, locale, reducedMotion } = preferences;
  const effectiveTheme =
    theme === "system" ? (systemIsDark ? ("dark" as const) : ("light" as const)) : theme;

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dataset.theme = effectiveTheme;
    root.toggleAttribute("data-reduced-motion", reducedMotion);
  }, [locale, effectiveTheme, reducedMotion]);

  const value = useMemo(
    () => ({ theme, locale, reducedMotion, effectiveTheme, setPreferences }),
    [theme, locale, reducedMotion, effectiveTheme, setPreferences]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme needs a ThemeProvider above it.");
  return value;
}
