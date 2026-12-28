import type { AppLocale } from "./desktopBridge";

/** Stands for a value that does not exist; never a zero and never "n/a". */
export const NO_VALUE = "–";

/** British English, like the texts of the app: "tonne", 24 December 2026. */
export const LANGUAGE_TAGS: Record<AppLocale, string> = { ko: "ko-KR", en: "en-GB" };
const KOREAN_UNITS: Record<string, string> = { EUR: "유로", KRW: "원", CNY: "위안", USD: "달러" };

/** 1 day · 2 days */
export const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"}`;

type MaybeNumber = number | null | undefined;

const isNumber = (value: MaybeNumber): value is number => Number.isFinite(value);
const isDateOnly = (value: string) => /^\d{4}-\d\d-\d\d$/.test(value);

function createFormatters(locale: AppLocale) {
  const tag = LANGUAGE_TAGS[locale];

  const number = (value: MaybeNumber, digits = 2) =>
    isNumber(value)
      ? value.toLocaleString(tag, { minimumFractionDigits: digits, maximumFractionDigits: digits })
      : NO_VALUE;

  const signed = (value: MaybeNumber, digits: number) =>
    isNumber(value)
      ? value.toLocaleString(tag, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
          signDisplay: "exceptZero"
        })
      : NO_VALUE;

  // A date without a time names a day at its exchange; shifting it to the local time
  // zone would move it to the day before in the Americas.
  const day = (value: string, options: Intl.DateTimeFormatOptions) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return NO_VALUE;
    return date.toLocaleDateString(tag, {
      ...options,
      ...(isDateOnly(value) ? { timeZone: "UTC" } : {})
    });
  };

  return {
    number,
    /** 81.50유로 · EUR 81.50 */
    price(value: MaybeNumber, currency: string) {
      if (!isNumber(value)) return NO_VALUE;
      const amount = number(value, currency === "KRW" ? 0 : 2);
      if (locale === "en") return `${currency} ${amount}`;
      return `${amount}${KOREAN_UNITS[currency] ?? ` ${currency}`}`;
    },
    /** +1.24% */
    percent: (value: MaybeNumber, digits = 2) =>
      isNumber(value) ? `${signed(value, digits)}%` : NO_VALUE,
    /** Difference between two percentages: +1.2%p · +1.2 pp */
    points: (value: MaybeNumber, digits = 1) =>
      isNumber(value) ? `${signed(value, digits)}${locale === "ko" ? "%p" : " pp"}` : NO_VALUE,
    /** 2026년 12월 24일 · 24 Dec 2026 */
    date: (value: string) => day(value, { year: "numeric", month: "short", day: "numeric" }),
    /** 12월 24일 · 24 Dec */
    shortDate: (value: string) => day(value, { month: "short", day: "numeric" }),
    /** 2026년 12월 · Dec 2026 */
    month: (value: string) => day(value, { year: "numeric", month: "short" }),
    /** 12월 25일 오후 1:13 · 25 Dec, 13:13, in local time */
    dateTime: (value: string | Date) =>
      new Date(value).toLocaleString(tag, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
      })
  };
}

export type Formatters = ReturnType<typeof createFormatters>;

export const FORMATTERS: Record<AppLocale, Formatters> = {
  ko: createFormatters("ko"),
  en: createFormatters("en")
};
