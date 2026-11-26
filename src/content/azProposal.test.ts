import { describe, expect, it } from "vitest";
import { azProposal } from "./azProposal";

describe("AZ brochure planning", () => {
  it("starts with a 90-day pilot", () => {
    expect(azProposal.pilotDays).toBe(90);
  });
  it("uses activation waves of 60 to 90 days", () => {
    expect(azProposal.activationDays).toEqual({ min: 60, max: 90 });
  });
  it("keeps the indicative 70, 55 and 35 hour phase estimates", () => {
    expect(azProposal.phases.map((phase) => phase.hours)).toEqual([70, 55, 35]);
    expect(azProposal.phases.reduce((sum, phase) => sum + phase.hours, 0)).toBe(160);
  });
});