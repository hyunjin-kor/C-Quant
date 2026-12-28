"use strict";

/**
 * Licensed price feeds that a user may have access to. The app has no connection to any
 * of them; it only shows whether the variables they would need are set.
 * All links were opened on 2026-12-25.
 */

const FEEDS = [
  {
    id: "refinitiv",
    provider: "LSEG Data Platform (Refinitiv)",
    variables: ["CQUANT_REFINITIV_APP_KEY", "CQUANT_REFINITIV_USERNAME"],
    docUrl:
      "https://developers.lseg.com/en/api-catalog/refinitiv-data-platform/refinitiv-data-platform-apis"
  },
  {
    id: "bloomberg",
    provider: "Bloomberg B-PIPE / Server API",
    variables: ["CQUANT_BLOOMBERG_HOST", "CQUANT_BLOOMBERG_PORT"],
    docUrl: "https://professional.bloomberg.com/support/api-library/"
  },
  {
    id: "ice-consolidated",
    provider: "ICE Consolidated Feed",
    variables: ["CQUANT_ICE_API_KEY"],
    docUrl:
      "https://www.ice.com/fixed-income-data-services/access-and-delivery/connectivity-and-feeds/consolidated-feed"
  },
  {
    id: "eex-exchange",
    provider: "EEX Group DataSource",
    variables: ["CQUANT_EEX_API_KEY"],
    docUrl: "https://www.eex.com/en/market-data/eex-group-datasource"
  }
];

function institutionalFeedsStatus(env = process.env) {
  return FEEDS.map((feed) => ({
    ...feed,
    status: feed.variables.every((name) => env[name]?.trim())
      ? "credentials-found"
      : "not-configured"
  }));
}

module.exports = { institutionalFeedsStatus };
