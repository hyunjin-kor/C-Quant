import type { MarketId, MarketProfile } from "../../types";
import { chinaEts } from "./chinaEts";
import { euEts } from "./euEts";
import { kEts } from "./kEts";

export const marketProfiles: Record<MarketId, MarketProfile> = {
  "eu-ets": euEts,
  "k-ets": kEts,
  "cn-ets": chinaEts
};
