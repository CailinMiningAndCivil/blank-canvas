import { describe, expect, test } from "bun:test";
import { actionState, createDemoData, csvCell, mergeResources, reportingMilestones, safePortalUrl } from "./dashboardModel";

describe("RTO dashboard", () => {
  const now = new Date(2026, 11, 3);
  test("action states use due dates and completed status", () => {
    const data = createDemoData(now);
    expect(actionState(data.actions[0], now)).toBe("Overdue");
    expect(actionState(data.actions[1], now)).toBe("Due soon");
    expect(actionState(data.actions[4], now)).toBe("Upcoming");
    expect(actionState(data.actions[7], now)).toBe("Completed");
  });
  test("CEO reporting is in March, quality indicators on June 30 and AVETMISS opens in January", () => {
    const milestones = reportingMilestones(now);
    expect(milestones[0].date.getMonth()).toBe(2);
    expect(milestones[0].isWindow).toBe(true);
    expect(milestones[1].date.getMonth()).toBe(5);
    expect(milestones[1].date.getDate()).toBe(30);
    expect(milestones[2].date.getMonth()).toBe(0);
    expect(milestones[2].date.getFullYear()).toBe(2027);
  });
  test("resource links reject unsafe schemes and credentials", () => {
    expect(safePortalUrl("https://example.org/team")).toBe(true);
    expect(safePortalUrl("javascript:alert(1)")).toBe(false);
    expect(safePortalUrl("https://user:password@example.org")).toBe(false);
  });
  test("company portals use the supplied links", () => {
    const data = createDemoData(now);
    expect(data.resources.find(r => r.name === "RTO Data Cloud").url).toBe("https://cailin.rtodata.com.au/");
    expect(data.resources.find(r => r.name === "VETtrak").url).toBe("https://avs.ncver.edu.au/");
    expect(data.resources.find(r => r.name === "NCVER")).toBeUndefined();
    expect(data.resources.filter(r => r.url === "https://avs.ncver.edu.au/")).toHaveLength(1);
  });
  test("an empty saved link picks up the shipped default, a saved one is kept", () => {
    const defaults = createDemoData(now).resources;
    const saved = defaults.map(r => ({ ...r, url: r.name === "VETtrak" ? "" : r.url === "https://cailin.rtodata.com.au/" ? "https://example.org/own" : r.url }));
    const merged = mergeResources(defaults, saved);
    expect(merged.find(r => r.name === "VETtrak").url).toBe("https://avs.ncver.edu.au/");
    expect(merged.find(r => r.name === "RTO Data Cloud").url).toBe("https://example.org/own");
  });
  test("spreadsheet exports escape quotes and formulas", () => {
    expect(csvCell('Review "tools"')).toBe('"Review ""tools"""');
    expect(csvCell("=1+1")).toBe('"\'=1+1"');
  });
});