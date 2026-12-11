import { describe, it, expect } from "vitest";
import { filterOpportunities, sampleOpportunities } from "../lib/opportunities";
describe("opportunity discovery", () => {
  it("filters by study level", () => {
    expect(filterOpportunities(sampleOpportunities, "", "Masters").map((x) => x.id)).toEqual([
      "global-masters",
      "public-policy",
    ]);
  });
  it("filters by destination", () => {
    expect(filterOpportunities(sampleOpportunities, "", "", "Kenya").map((x) => x.id)).toEqual([
      "africa-leaders",
    ]);
  });
  it("filters by funding type", () => {
    expect(
      filterOpportunities(sampleOpportunities, "", "", "", "Research grant").map((x) => x.id),
    ).toEqual(["research-fellowship", "innovation-grant"]);
  });
  it("searches case-insensitively across title and provider", () => {
    expect(filterOpportunities(sampleOpportunities, "INNOVATION").map((x) => x.id)).toEqual([
      "innovation-grant",
    ]);
  });
  it("combines rather than ignores filters", () => {
    expect(filterOpportunities(sampleOpportunities, "", "Masters", "Kenya")).toEqual([]);
  });
});
