import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction
} from "react";
import { COMPARISON_PRODUCTS } from "../data/sources";
import type { MarketId } from "../types";

/** What the window shows: screen, market, comparison product and side panel. */

export const SURFACES = ["overview", "prices", "drivers", "sources"] as const;
export type SurfaceId = (typeof SURFACES)[number];
export const MARKETS: MarketId[] = ["eu-ets", "k-ets", "cn-ets"];
export type PanelId = "alerts" | "saved-views" | "settings";

/** Product a market is compared with; for the EU it holds the market's own allowances. */
export const DEFAULT_QUOTE: Record<MarketId, string> = {
  "eu-ets": "co2-l-proxy",
  "k-ets": "krbn-proxy",
  "cn-ets": "krbn-proxy"
};

/** Names used up to version 1.10, still present in saved views. */
const FORMER_SURFACES: Record<string, SurfaceId> = { command: "overview", desk: "prices" };

const SURFACE_KEY = "cquant:surface";
const MARKET_KEY = "cquant:market";
const quoteKey = (marketId: MarketId) => `cquant:quote:${marketId}`;

export const toSurface = (value: string | null | undefined): SurfaceId | undefined =>
  SURFACES.find((surface) => surface === value) ?? FORMER_SURFACES[value ?? ""];

const toMarket = (value: string | null | undefined): MarketId | undefined =>
  MARKETS.find((market) => market === value);

const readQuote = (marketId: MarketId): string => {
  const stored = localStorage.getItem(quoteKey(marketId));
  return stored && stored in COMPARISON_PRODUCTS ? stored : DEFAULT_QUOTE[marketId];
};

export type Destination = {
  surface?: string;
  marketId?: string;
  quoteId?: string;
};

type Workspace = {
  surface: SurfaceId;
  marketId: MarketId;
  quoteId: string;
  /** Changes the given parts and keeps the others; unknown names are ignored. */
  navigate: (to: Destination) => void;
  panel: PanelId | null;
  setPanel: Dispatch<SetStateAction<PanelId | null>>;
};

const WorkspaceContext = createContext<Workspace | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<PanelId | null>(null);
  const [view, setView] = useState(() => {
    const marketId = toMarket(localStorage.getItem(MARKET_KEY)) ?? "k-ets";
    return {
      surface: toSurface(localStorage.getItem(SURFACE_KEY)) ?? "overview",
      marketId,
      quoteId: readQuote(marketId)
    };
  });

  // Never changes, so that the button of an old message starts from the present view.
  const navigate = useCallback((to: Destination) => {
    setView((view) => {
      const marketId = toMarket(to.marketId) ?? view.marketId;
      const quoteId = marketId === view.marketId ? view.quoteId : readQuote(marketId);
      return {
        surface: toSurface(to.surface) ?? view.surface,
        marketId,
        quoteId: to.quoteId && to.quoteId in COMPARISON_PRODUCTS ? to.quoteId : quoteId
      };
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(SURFACE_KEY, view.surface);
    localStorage.setItem(MARKET_KEY, view.marketId);
    localStorage.setItem(quoteKey(view.marketId), view.quoteId);
  }, [view]);

  const value = useMemo(
    () => ({ ...view, navigate, panel, setPanel }),
    [view, navigate, panel, setPanel]
  );
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): Workspace {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("useWorkspace needs a WorkspaceProvider above it.");
  return value;
}
