import { useMemo } from "react";
import type { Localized } from "../types";
import { FORMATTERS } from "./format";
import { useTheme } from "./theme";

/**
 * Every text of the app exists in Korean and English at the place where it is used:
 *   t("새로고침", "Refresh")   text written in a component
 *   pick(scenario.name)        text from the data files
 *   fmt.price(81.5, "EUR")     numbers and dates
 */
export function useLanguage() {
  const { locale } = useTheme();
  return useMemo(
    () => ({
      locale,
      t: (ko: string, en: string) => (locale === "ko" ? ko : en),
      pick: (text: Localized) => text[locale],
      fmt: FORMATTERS[locale]
    }),
    [locale]
  );
}

export type Language = ReturnType<typeof useLanguage>;
