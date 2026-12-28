import type { MarketId, SourceLink } from "../types";

const accessed = "2026-12-25";

/**
 * Yearly deadline for surrendering allowances for the emissions of the year before,
 * as MM-DD. When the K-ETS date falls on a weekend, the registry moves it to the next
 * working day (KAU23: 2 September 2024; KAU24: 1 September 2025).
 */
export const SURRENDER_DEADLINES: Record<MarketId, { day: string; source: SourceLink }> = {
  "eu-ets": {
    day: "09-30",
    source: {
      label: "European Commission - ETS changes from 1 January 2024",
      url: "https://climate.ec.europa.eu/news-other-reads/news/changes-existing-ets-and-mrv-applying-1-january-2024-2024-04-26_en",
      accessed
    }
  },
  "k-ets": {
    day: "08-31",
    source: {
      label: "배출권등록부 공지 - KAU25 제출·이월 안내",
      url: "https://ors.gir.go.kr/home/board/read.do?menuId=1&boardMasterId=1&boardId=806",
      accessed
    }
  },
  "cn-ets": {
    day: "12-31",
    source: {
      label: "MEE - allocation plan 2025-2026 (2026-09-03)",
      url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202609/t20260903_1165029.html",
      accessed
    }
  }
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** Next yearly deadline (YYYY-MM-DD) and the whole days until then; 0 on the day itself. */
export function nextSurrender(marketId: MarketId, now: Date): { date: string; days: number } {
  const today = now.toLocaleDateString("sv-SE"); // YYYY-MM-DD in local time
  const { day } = SURRENDER_DEADLINES[marketId];
  const thisYear = `${now.getFullYear()}-${day}`;
  const date = thisYear >= today ? thisYear : `${now.getFullYear() + 1}-${day}`;
  return { date, days: Math.round((Date.parse(date) - Date.parse(today)) / DAY_MS) };
}
