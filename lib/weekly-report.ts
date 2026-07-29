import type { AppState, MacroEstimate, RecoveryEntry, WeeklyReport } from "@/lib/types";
import {
  buildDailyTargets,
  estimateTrainingCalories,
  summarizeMealMacros,
} from "@/lib/nutrition";

const round = (value: number, precision = 0) => {
  const multiplier = 10 ** precision;
  return Math.round(value * multiplier) / multiplier;
};

function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function dateRange(weekStart: string) {
  const start = new Date(weekStart);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date.toISOString().slice(0, 10);
  });
}

function sumMacrosByDate(state: AppState, date: string): MacroEstimate {
  return summarizeMealMacros(state.meals.filter((meal) => meal.date === date));
}

function recoveryLabel(entries: RecoveryEntry[]) {
  const sleep = average(entries.map((entry) => entry.sleepDurationMin / 60));
  const fatigue = average(entries.map((entry) => entry.perceivedFatigue));
  const motivation = average(entries.map((entry) => entry.motivation));

  if (sleep < 6.3 || fatigue >= 7) {
    return `récupération fragile: ${round(sleep, 1)} h de sommeil moyen, fatigue ${round(fatigue, 1)}/10`;
  }
  if (motivation >= 7 && sleep >= 7) {
    return `bonne récupération: ${round(sleep, 1)} h de sommeil moyen et motivation ${round(motivation, 1)}/10`;
  }
  return `récupération correcte mais à surveiller: ${round(sleep, 1)} h de sommeil moyen`;
}

export function generateWeeklyReport(state: AppState, weekStart = "2026-07-27"): WeeklyReport {
  const days = dateRange(weekStart);
  const weekSessions = state.trainingSessions.filter((session) => days.includes(session.date));
  const plannedMinutes = weekSessions.reduce((sum, session) => sum + session.plannedDurationMin, 0);
  const completedMinutes = weekSessions.reduce(
    (sum, session) => sum + (session.completedDurationMin ?? 0),
    0,
  );
  const weekRecovery = state.recoveryEntries.filter((entry) => days.includes(entry.date));
  const weights = weekRecovery.map((entry) => entry.weightKg);
  const weightDelta = weights.length >= 2 ? weights[weights.length - 1] - weights[0] : 0;
  const nutritionTotals = days.map((date) => sumMacrosByDate(state, date));
  const avgCalories = average(nutritionTotals.map((macro) => macro.calories));
  const avgCarbs = average(nutritionTotals.map((macro) => macro.carbs));
  const avgProtein = average(nutritionTotals.map((macro) => macro.protein));

  const underFueledSessions = weekSessions
    .filter((session) => {
      const targets = buildDailyTargets(state.profile, [session], weekRecovery, session.date);
      const consumed = sumMacrosByDate(state, session.date);
      const estimated = estimateTrainingCalories(session, state.profile.currentWeightKg);
      return estimated > 500 && (consumed.calories < targets.calories * 0.75 || consumed.carbs < targets.carbs * 0.6);
    })
    .map(
      (session) =>
        `${session.date}: ${session.sport} ${session.sessionType}, à renforcer en glucides autour de la séance`,
    );

  const fatigueSignals = weekRecovery
    .filter(
      (entry) =>
        entry.perceivedFatigue >= 7 ||
        entry.sleepScore < 60 ||
        entry.hrvStatus === "basse" ||
        entry.motivation <= 4,
    )
    .map(
      (entry) =>
        `${entry.date}: sommeil ${entry.sleepScore}/100, fatigue ${entry.perceivedFatigue}/10, VFC ${entry.hrvStatus}`,
    );

  return {
    title: `Bilan du ${days[0]} au ${days[6]}`,
    trainingSummary: `${round(plannedMinutes / 60, 1)} h prévues, ${round(completedMinutes / 60, 1)} h réalisées.`,
    weightTrend:
      weightDelta < -0.7
        ? `poids en baisse rapide (${round(weightDelta, 1)} kg): eviter d'accentuer le deficit.`
        : `variation de poids moderee (${round(weightDelta, 1)} kg), a lire sur la tendance 7 jours.`,
    recoveryQuality: recoveryLabel(weekRecovery),
    nutritionSummary: `${round(avgCalories)} kcal/j en moyenne, ${round(avgProtein)} g de protéines, ${round(avgCarbs)} g de glucides.`,
    underFueledSessions,
    fatigueSignals,
    recommendations: [
      "Prévoir une source de glucides mesurable avant les séances de plus de 75 min: banane, pain, riz ou boisson d'effort.",
      "Garder les repas post-séance simples: protéine + féculent + légumes + 10 g de matière grasse, avec poids cru/cuit noté.",
      "Si fatigue, douleur ou VFC basse persistent plusieurs jours, reduire la charge et demander un avis professionnel.",
    ],
  };
}
