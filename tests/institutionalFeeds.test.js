import { describe, expect, it } from "vitest";
import { institutionalFeedsStatus } from "../electron/institutionalFeeds.js";

const statusOf = (id, env) => institutionalFeedsStatus(env).find((feed) => feed.id === id).status;

describe("institutionalFeedsStatus", () => {
  it("reports every feed as not configured without its variables", () => {
    for (const { id, status } of institutionalFeedsStatus({})) {
      expect(status, id).toBe("not-configured");
    }
  });

  it("wants all variables of a feed, and none of them empty", () => {
    const host = { CQUANT_BLOOMBERG_HOST: "bpipe.example.com" };
    expect(statusOf("bloomberg", host)).toBe("not-configured");
    expect(statusOf("bloomberg", { ...host, CQUANT_BLOOMBERG_PORT: " " })).toBe("not-configured");
    expect(statusOf("bloomberg", { ...host, CQUANT_BLOOMBERG_PORT: "8194" })).toBe(
      "credentials-found"
    );
    expect(statusOf("eex-exchange", host)).toBe("not-configured");
  });

  it("tells the window the names of the variables, but not what is in them", () => {
    const names = institutionalFeedsStatus({}).flatMap(({ variables }) => variables);
    const env = Object.fromEntries(names.map((name) => [name, "secret"]));
    const feeds = institutionalFeedsStatus(env);
    expect(feeds.every(({ status }) => status === "credentials-found")).toBe(true);
    expect(JSON.stringify(feeds)).not.toContain("secret");
  });
});
