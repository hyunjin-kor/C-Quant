import type { Localized, MarketId, MarketScope, SourceStatus } from "../types";
import type { MarketDirection } from "./marketRead";
import type { SurfaceId } from "./workspace";

export const MARKET_LABELS: Record<MarketId, Localized> = {
  "eu-ets": { ko: "EU ETS", en: "EU ETS" },
  "k-ets": { ko: "K-ETS", en: "K-ETS" },
  "cn-ets": { ko: "중국 ETS", en: "China ETS" }
};

export const SCOPE_LABELS: Record<MarketScope, Localized> = {
  ...MARKET_LABELS,
  shared: { ko: "세 시장 공통", en: "All three markets" }
};

export const SURFACE_LABELS: Record<SurfaceId, Localized> = {
  overview: { ko: "종합 현황", en: "Overview" },
  prices: { ko: "시세 비교", en: "Prices" },
  drivers: { ko: "가격 요인", en: "Drivers" },
  sources: { ko: "데이터 출처", en: "Sources" }
};

/** What the official price of each market is. */
export const PRICE_LABELS: Record<MarketId, Localized> = {
  "eu-ets": { ko: "경매 낙찰가", en: "auction price" },
  "k-ets": { ko: "종가", en: "close" },
  "cn-ets": { ko: "종합 종가", en: "composite close" }
};

/** What the change next to it is measured against. */
export const CHANGE_LABELS: Record<MarketId, Localized> = {
  "eu-ets": { ko: "직전 경매 대비", en: "vs. previous auction" },
  "k-ets": { ko: "직전 거래일 대비", en: "vs. previous session" },
  "cn-ets": { ko: "직전 거래일 대비", en: "vs. previous session" }
};

export const DIRECTION_LABELS: Record<MarketDirection, Localized> = {
  up: { ko: "상승", en: "Rising" },
  down: { ko: "하락", en: "Falling" },
  flat: { ko: "보합", en: "Little changed" },
  mixed: { ko: "엇갈림", en: "Mixed" },
  unknown: { ko: "판단 보류", en: "No read" }
};

export const STATUS_LABELS: Record<
  SourceStatus,
  { text: Localized; tone: "good" | "warn" | "bad" }
> = {
  connected: { text: { ko: "연결됨", en: "Connected" }, tone: "good" },
  stale: { text: { ko: "갱신 실패, 이전 값", en: "Update failed, earlier value" }, tone: "warn" },
  error: { text: { ko: "불러오지 못함", en: "Unavailable" }, tone: "bad" }
};
