/** Text in both languages of the app. */
export type Localized = { ko: string; en: string };

export type MarketId = "eu-ets" | "k-ets" | "cn-ets";

/** Shared entries apply to all three markets. */
export type MarketScope = MarketId | "shared";

export type SourceLink = {
  label: string;
  url: string;
  /** Day the page was last opened and checked. */
  accessed: string;
};

// ------------------------------------------------------------- price drivers

export type DriverFamily = "policy" | "power" | "fuel" | "macro" | "weather" | "execution";

export type DriverImportance = "Core" | "High" | "Support";

/** Effect on the allowance price when the variable rises. "context": either way. */
export type DriverDirection = "higher" | "lower" | "context";

export type MarketDriver = {
  id: string;
  family: DriverFamily;
  name: Localized;
  importance: DriverImportance;
  direction: DriverDirection;
  note: Localized;
  sources: SourceLink[];
};

export type MarketFact = { text: Localized; source: SourceLink };

export type MarketProfile = {
  /** Rules in force and pending decisions, the most important first. */
  facts: MarketFact[];
  drivers: MarketDriver[];
};

// ------------------------------------------------------------------ live data

/**
 * connected  read from the source just now (or from the short cache)
 * stale      the source failed; the last values it gave are shown with their own date
 * error      the source failed and there is no earlier value
 */
export type SourceStatus = "connected" | "stale" | "error";

export type SeriesPoint = {
  date: string;
  value: number;
  volume?: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
  /** EEX auctions only: bids divided by the volume on offer. */
  coverRatio?: number;
};

/** Official price of one market. */
export type OfficialPriceCard = {
  id: string;
  marketId: MarketId;
  method: "official-file" | "official-web-flow" | "official-api";
  currency: "EUR" | "KRW" | "CNY";
  status: SourceStatus;
  /** EUA, a KAU vintage such as KAU26, or CEA. Empty when nothing was ever loaded. */
  instrument: string;
  asOf: string;
  price: number | null;
  changePct: number | null;
  /** K-ETS only: the price is from the running session, not a close. */
  inSession?: boolean;
  /** EU ETS only: no auctions are held from mid-December to early January. */
  inBreak?: boolean;
  series: SeriesPoint[];
  error?: string;
};

/** Exchange-traded product or future used for comparison; never an official price. */
export type ComparisonQuote = {
  id: string;
  /** Set when the product holds allowances of one of the three markets. */
  tracksMarket?: MarketId;
  status: SourceStatus;
  asOf: string;
  price: number | null;
  changePct: number | null;
  currency: string;
  series: SeriesPoint[];
  error?: string;
};

export type FxPair = "eurUsd" | "usdKrw" | "usdCny";

/** Daily ECB reference rates; USD/KRW and USD/CNY are derived from the euro rates. */
export type FxRates = Record<FxPair, Array<{ date: string; value: number }>>;

export type LivePayload = {
  fetchedAt: string;
  cards: OfficialPriceCard[];
  liveQuotes: ComparisonQuote[];
  /** The rates are null when the ECB has never answered. */
  fx: { id: string; status: SourceStatus; rates: FxRates | null; error?: string };
  /** Newest notice on the carbon market in the list of China's environment ministry. */
  chinaNotice: {
    id: string;
    status: SourceStatus;
    latest: { date: string; title: string; url: string } | null;
    error?: string;
  };
};

// ---------------------------------------------------------- catalyst scenarios

/** A condition the app tests against live data. Without one, the user has to judge it. */
export type ComponentCheck =
  | { kind: "surrender-window"; weeks: number }
  /** Average bid-to-cover ratio of the last `auctions` EEX auctions. */
  | { kind: "auction-cover"; above: number; auctions: number }
  | { kind: "fx-percentile"; pair: FxPair; percentile: number; days: number }
  | { kind: "quote-move"; quoteId: string; risePct: number; days: number }
  | { kind: "price-vs-average"; multiple: number; days: number };

export type CatalystComponent = {
  /** Drivers of the market profile this condition belongs to. */
  driverId: string;
  name: Localized;
  condition: Localized;
  direction: DriverDirection;
  check?: ComponentCheck;
};

export type CatalystInteractionEffect = "amplify" | "offset" | "regime-shift";

/**
 * heuristic   an assumed constant; not shown to be right by the event study
 * backtest    measured in the event study and passed all of its tests
 * calibrated  passed the tests and was then reviewed by the model owner
 */
export type CatalystCalibrationStatus = "heuristic" | "backtest" | "calibrated";

export type CatalystScenario = {
  id: string;
  /** Shared scenarios name their drivers from the EU profile. */
  marketId: MarketScope;
  name: Localized;
  window: Localized;
  expectedDirection: "higher" | "lower" | "ambiguous";
  components: CatalystComponent[];
  interactionEffect: CatalystInteractionEffect;
  /**
   * Set only after the model owner has reviewed a value that passed the event
   * study. Its presence is what makes the status "calibrated".
   */
  reviewedMultiplier?: number;
  /** Why the combination should matter, and how far the evidence goes. */
  mechanism: Localized;
  /** What happened in earlier episodes, including those that went the other way. */
  history: Localized;
  references: SourceLink[];
};

export type CatalystEvent = {
  id: string;
  /** Scenario with a condition that this event met. Without one, the entry is timeline only. */
  scenarioId?: string;
  marketId: MarketScope;
  /** First day on which the market could know about it (YYYY-MM-DD). */
  observedAt: string;
  label: Localized;
  brief: Localized;
  references: SourceLink[];
};

// ------------------------------------------------------- abatement technologies

export type MaterialResearchReadiness = "lab" | "pilot" | "early-deploy" | "scale";

export type MaterialResearchEntry = {
  id: string;
  name: Localized;
  readiness: MaterialResearchReadiness;
  markets: MarketScope[];
  abatementPotential: Localized;
  costPerTon: Localized;
  marketRelevance: Localized;
  scopeNote: Localized;
  references: SourceLink[];
};
