import { describe, expect, it } from "vitest";
import { demoState } from "@/lib/demo-data";
import { generateWeeklyReport } from "@/lib/weekly-report";

describe("bilan hebdomadaire", () => {
  it("résume entraînement, récupération, alimentation et recommandations", () => {
    const report = generateWeeklyReport(demoState, "2026-07-27");

    expect(report.trainingSummary).toContain("prévues");
    expect(report.recoveryQuality).toContain("récupération");
    expect(report.nutritionSummary).toContain("kcal");
    expect(report.recommendations).toHaveLength(3);
  });

  it("repère les séances possiblement sous-alimentées et les signaux de fatigue", () => {
    const report = generateWeeklyReport(demoState, "2026-07-27");

    expect(report.underFueledSessions.length).toBeGreaterThan(0);
    expect(report.fatigueSignals.some((signal) => signal.includes("2026-07-29"))).toBe(true);
  });
});
