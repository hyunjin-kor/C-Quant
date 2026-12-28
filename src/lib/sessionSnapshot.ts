import type { LivePayload, MarketId } from "../types";

/**
 * "What changed since the last run": the official prices and the scenarios with met
 * conditions as the app last saw them, kept in localStorage.
 */

const STORAGE_KEY = "cquant:session-snapshot";
const VERSION = 2;

export type SessionSnapshot = {
  version: typeof VERSION;
  savedAt: string;
  prices: Partial<Record<MarketId, { instrument: string; asOf: string; price: number }>>;
  activeScenarioIds: string[];
};

export type SessionChanges = {
  since: string;
  /** Markets that have a newer price of the same instrument. */
  prices: Array<{ marketId: MarketId; changePct: number }>;
  startedScenarioIds: string[];
  endedScenarioIds: string[];
};

export function loadSnapshot(): SessionSnapshot | null {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return stored?.version === VERSION ? stored : null;
  } catch {
    return null;
  }
}

/** A run without any price, for example without a connection, leaves the state of the one before. */
export function saveSnapshot(snapshot: SessionSnapshot): void {
  if (Object.keys(snapshot.prices).length === 0) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export function takeSnapshot(payload: LivePayload, activeScenarioIds: string[]): SessionSnapshot {
  return {
    version: VERSION,
    savedAt: payload.fetchedAt,
    prices: Object.fromEntries(
      payload.cards.flatMap(({ marketId, instrument, asOf, price }) =>
        price ? [[marketId, { instrument, asOf, price }]] : []
      )
    ),
    activeScenarioIds
  };
}

/** Null when there is no earlier run or nothing worth mentioning has changed. */
export function compareSnapshots(
  previous: SessionSnapshot | null,
  current: SessionSnapshot
): SessionChanges | null {
  if (!previous) return null;
  const prices = (Object.keys(current.prices) as MarketId[]).flatMap((marketId) => {
    const before = previous.prices[marketId];
    const after = current.prices[marketId];
    // Another allowance year (KAU25, KAU26) is another instrument, not a price change.
    if (!before || !after || before.instrument !== after.instrument || before.asOf >= after.asOf) {
      return [];
    }
    return [{ marketId, changePct: (after.price / before.price - 1) * 100 }];
  });
  const startedScenarioIds = current.activeScenarioIds.filter(
    (id) => !previous.activeScenarioIds.includes(id)
  );
  const endedScenarioIds = previous.activeScenarioIds.filter(
    (id) => !current.activeScenarioIds.includes(id)
  );
  if (prices.length + startedScenarioIds.length + endedScenarioIds.length === 0) return null;
  return { since: previous.savedAt, prices, startedScenarioIds, endedScenarioIds };
}
