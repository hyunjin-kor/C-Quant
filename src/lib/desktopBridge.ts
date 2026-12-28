/** Typed access to `window.desktopBridge`, which electron/preload.js provides. */

import type { LivePayload, MarketId, SeriesPoint } from "../types";

export type AppLocale = "ko" | "en";
export type ThemePreference = "light" | "dark" | "system";
export type QuoteRange = "1d" | "5d" | "1m" | "3m" | "6m" | "1y";

export type AppSettings = {
  theme: ThemePreference;
  /** Empty until the window has reported its language for the first time. */
  locale: AppLocale | "";
  reducedMotion: boolean;
  firstRunCompletedAt: string;
  /** Closing the window keeps the app running in the tray. */
  runInTray: boolean;
  notificationsEnabled: boolean;
};

type AlertRuleBase = {
  id: string;
  marketId: MarketId;
  enabled: boolean;
  createdAt: string;
  /** Time of the last notification, and the last date on which its condition still held. */
  lastFiredAt: string;
  lastFiredAsOf: string;
  /** What the last notification reported: the change in percent, or the number of weekdays. */
  lastFiredValue: number;
};

/** No new official price for more than `maxWeekdays` weekdays. */
export type FreshnessRule = AlertRuleBase & { kind: "freshness"; maxWeekdays: number };

/** The official price moved by `thresholdPct` percent or more over its last `sessions` prices. */
export type PriceMoveRule = AlertRuleBase & {
  kind: "price-move";
  thresholdPct: number;
  sessions: number;
};

export type AlertRule = FreshnessRule | PriceMoveRule;

export type NewAlertRule =
  | Pick<FreshnessRule, "id" | "marketId" | "kind" | "maxWeekdays">
  | Pick<PriceMoveRule, "id" | "marketId" | "kind" | "thresholdPct" | "sessions">;

export type AlertCheckResult = {
  /** Enabled rules whose market had a price to check. */
  checked: number;
  /** Rules that fired in this check. */
  triggered: number;
  /** Markets whose source could not be read just now. */
  failedMarkets: MarketId[];
};

export type SavedView = {
  id: string;
  marketId: string;
  surface: string;
  quoteId?: string;
  createdAt: string;
};

export type UpdaterStatus = {
  state:
    | "idle"
    /** This copy cannot update itself (development, portable, macOS), or the user turned it off. */
    | "disabled"
    | "checking"
    | "up-to-date"
    | "available"
    | "downloading"
    | "downloaded"
    | "installing"
    | "error";
  version?: string;
  percent?: number;
  error?: string;
};

export type InstitutionalFeedStatus = {
  id: string;
  provider: string;
  /** credentials-found: variables are set, but this app has no data connection for it. */
  status: "not-configured" | "credentials-found";
  /** Environment variables the feed would need. */
  variables: string[];
  docUrl: string;
};

export type AppInfo = { version: string; electron: string; platform: string; arch: string };

export type ExportResult = { canceled: boolean; filePath?: string };

export type DesktopBridge = {
  /** Something is on the screen; the main process shows the window only then. */
  notifyRendererReady: () => Promise<void>;

  refreshConnectedSources: () => Promise<LivePayload>;
  getLiveQuoteHistory: (request: { quoteId: string; range: QuoteRange }) => Promise<SeriesPoint[]>;
  institutionalFeedsStatus: () => Promise<InstitutionalFeedStatus[]>;

  getAppSettings: () => Promise<AppSettings>;
  saveAppSettings: (partial: Partial<AppSettings>) => Promise<AppSettings>;
  getAppInfo: () => Promise<AppInfo>;
  openUserDataFolder: (subfolder: "" | "logs") => Promise<void>;
  /** Shown only while notifications are switched on; resolves to whether it was shown. */
  showNotification: (notice: { title: string; body: string }) => Promise<boolean>;

  alertsLoad: () => Promise<AlertRule[]>;
  alertsAdd: (rule: NewAlertRule) => Promise<AlertRule[]>;
  alertsRemove: (id: string) => Promise<AlertRule[]>;
  alertsSetEnabled: (id: string, enabled: boolean) => Promise<AlertRule[]>;
  alertsCheckNow: () => Promise<AlertCheckResult>;

  savedViewsLoad: () => Promise<SavedView[]>;
  savedViewsAdd: (view: SavedView) => Promise<SavedView[]>;
  savedViewsRemove: (id: string) => Promise<SavedView[]>;

  updaterStatus: () => Promise<UpdaterStatus>;
  updaterCheck: () => Promise<UpdaterStatus>;
  updaterDownload: () => Promise<UpdaterStatus>;
  updaterInstall: () => Promise<UpdaterStatus>;

  exportPdf: (options: { defaultName: string }) => Promise<ExportResult>;
  exportCsv: (table: {
    defaultName: string;
    columns: string[];
    rows: Array<Array<string | number | null>>;
  }) => Promise<ExportResult>;
};

/** Undefined when the page is opened in a normal browser instead of the app. */
export function getBridge(): DesktopBridge | undefined {
  return (window as typeof window & { desktopBridge?: DesktopBridge }).desktopBridge;
}

/** Message of a failed call without the prefix that Electron puts in front of it. */
export function errorText(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/^Error invoking remote method '[^']+': (?:\w*Error: )?/, "");
}
