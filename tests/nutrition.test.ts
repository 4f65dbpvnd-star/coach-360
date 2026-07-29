import { describe, expect, it } from "vitest";
import { demoState } from "@/lib/demo-data";
import { buildDailyTargets, createNutritionRecommendation } from "@/lib/nutrition";
import type { AppState } from "@/lib/types";

describe("moteur nutrition Coach 360", () => {
  it("ne compense pas automatiquement 100 % des calories Garmin", () => {
    const state: AppState = {
      ...demoState,
      trainingSessions: [
        {
          id: "garmin-high",
          date: "2026-07-29",
          sport: "velo",
          sessionType: "Sortie longue",
          plannedDurationMin: 150,
          plannedIntensity: "moderee",
          garminCalories: 1200,
        },
      ],
    };

    const targets = buildDailyTargets(state.profile, state.trainingSessions, state.recoveryEntries);

    expect(targets.garminCaloriesConsidered).toBeLessThan(1200);
    expect(targets.garminCaloriesConsidered).toBeLessThanOrEqual(500);
  });

  it("évite un déficit calorique agressif en objectif perte", () => {
    const state: AppState = {
      ...demoState,
      profile: {
        ...demoState.profile,
        goal: "perte",
      },
      trainingSessions: [],
    };

    const targets = buildDailyTargets(state.profile, state.trainingSessions, state.recoveryEntries);

    expect(targets.calories).toBeGreaterThan(2100);
    expect(targets.calories).toBeGreaterThan(targets.baselineCalories * 0.8);
  });

  it("recommande des quantités alimentaires avec poids cru et cuit", () => {
    const recommendation = createNutritionRecommendation(
      "Ce midi, je veux manger du poulet, du riz et des courgettes.",
      demoState,
    );

    const chicken = recommendation.items.find((item) => item.food.includes("poulet"));
    const rice = recommendation.items.find((item) => item.food.includes("riz"));

    expect(chicken?.rawOrCooked).toBe("cuit");
    expect(chicken?.equivalent).toContain("cru");
    expect(rice?.rawOrCooked).toBe("cru");
    expect(rice?.equivalent).toContain("cuit");
    expect(recommendation.estimatedMacros.calories).toBeGreaterThan(650);
  });
});
