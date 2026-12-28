import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import type {
  ComparisonQuote,
  LivePayload,
  MarketId,
  OfficialPriceCard,
  SeriesPoint
} from "../types";
import { errorText, getBridge, type QuoteRange } from "./desktopBridge";

const REFRESH_MS = 5 * 60 * 1000;
/** The first load does not wait for slow sources. The second one brings their late answers. */
const SECOND_LOAD_MS = 30 * 1000;
/** Coming back to the window refreshes only when the last load is older than this. */
const FOCUS_REFRESH_MS = 60 * 1000;

type LiveData = {
  /** Null until the first load has finished. */
  payload: LivePayload | null;
  /** Null while nothing is known about the market. */
  card: (marketId: MarketId) => OfficialPriceCard | null;
  quote: (quoteId: string) => ComparisonQuote | null;
  /** Time of the last load; ages and deadlines are counted from it. */
  now: Date;
  loading: boolean;
  /** Set when the request as a whole failed. A single failed source is in its own entry. */
  error: string | null;
  refresh: () => Promise<void>;
};

const LiveDataContext = createContext<LiveData | null>(null);

export function LiveDataProvider({ children }: { children: ReactNode }) {
  const [payload, setPayload] = useState<LivePayload | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const running = useRef<Promise<void> | null>(null);
  const lastLoad = useRef(0);

  const refresh = useCallback(() => {
    running.current ??= (async () => {
      setLoading(true);
      try {
        const bridge = getBridge();
        if (!bridge) throw new Error("The desktop bridge is not available.");
        setPayload(await bridge.refreshConnectedSources());
        setError(null);
      } catch (reason) {
        setError(errorText(reason));
      } finally {
        lastLoad.current = Date.now();
        setNow(new Date());
        setLoading(false);
        running.current = null;
      }
    })();
    return running.current;
  }, []);

  useEffect(() => {
    void refresh();
    const secondLoad = setTimeout(() => void refresh(), SECOND_LOAD_MS);
    const timer = setInterval(() => void refresh(), REFRESH_MS);
    const onFocus = () => {
      if (Date.now() - lastLoad.current > FOCUS_REFRESH_MS) void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(secondLoad);
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  const value = useMemo(
    () => ({
      payload,
      card: (marketId: MarketId) =>
        payload?.cards.find((card) => card.marketId === marketId) ?? null,
      quote: (quoteId: string) => payload?.liveQuotes.find((quote) => quote.id === quoteId) ?? null,
      now,
      loading,
      error,
      refresh
    }),
    [payload, now, loading, error, refresh]
  );
  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}

export function useLiveData(): LiveData {
  const value = useContext(LiveDataContext);
  if (!value) throw new Error("useLiveData needs a LiveDataProvider above it.");
  return value;
}

type History = { key: string; series: SeriesPoint[]; error: string | null };

/** Price history of a comparison product, reloaded together with the other data. */
export function useQuoteHistory(quoteId: string, range: QuoteRange) {
  const { payload } = useLiveData();
  const [history, setHistory] = useState<History | null>(null);
  const key = `${quoteId}:${range}`;
  const loadedAt = payload?.fetchedAt;

  useEffect(() => {
    // Loaded after the payload and again with every new one, so that chart and price agree.
    if (!loadedAt) return;
    let cancelled = false;
    getBridge()
      ?.getLiveQuoteHistory({ quoteId, range })
      .then((series) => {
        if (!cancelled) setHistory({ key, series, error: null });
      })
      .catch((reason) => {
        if (cancelled) return;
        // A chart that is already on screen stays.
        setHistory((last) =>
          last?.key === key && last.series.length > 0
            ? last
            : { key, series: [], error: errorText(reason) }
        );
      });
    return () => {
      cancelled = true;
    };
  }, [key, quoteId, range, loadedAt]);

  // Points of another product or range must never stand under the new heading.
  const current = history?.key === key ? history : null;
  return {
    series: current?.series ?? [],
    error: current?.error ?? null,
    loading: current === null
  };
}
