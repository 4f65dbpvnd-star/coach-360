"use client";

import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { summarizeMealMacros } from "@/lib/nutrition";
import type { AppState, RecoveryEntry } from "@/lib/types";

type ChartsPanelProps = {
  state: AppState;
};

function shortDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit" }).format(
    new Date(date),
  );
}

function movingAverage(entries: RecoveryEntry[], index: number) {
  const slice = entries.slice(Math.max(0, index - 6), index + 1);
  const average = slice.reduce((sum, entry) => sum + entry.weightKg, 0) / slice.length;
  return Math.round(average * 10) / 10;
}

export function ChartsPanel({ state }: ChartsPanelProps) {
  const recovery = [...state.recoveryEntries].sort((a, b) => a.date.localeCompare(b.date));
  const weightData = recovery.map((entry, index) => ({
    date: shortDate(entry.date),
    poids: entry.weightKg,
    moyenne7j: movingAverage(recovery, index),
  }));

  const trainingData = state.trainingSessions.map((session) => ({
    date: shortDate(session.date),
    prévu: Math.round(session.plannedDurationMin / 6) / 10,
    réalisé: Math.round((session.completedDurationMin ?? 0) / 6) / 10,
  }));

  const macroDates = Array.from(new Set(state.meals.map((meal) => meal.date))).sort();
  const macroData = macroDates.map((date) => {
    const macros = summarizeMealMacros(state.meals.filter((meal) => meal.date === date));
    return {
      date: shortDate(date),
      calories: macros.calories,
      protéines: macros.protein,
      glucides: macros.carbs,
      lipides: macros.fat,
    };
  });

  const recoveryData = recovery.map((entry) => ({
    date: shortDate(entry.date),
    sommeil: Math.round((entry.sleepDurationMin / 60) * 10) / 10,
    vfc: entry.hrvMs ?? 0,
    fatigue: entry.perceivedFatigue,
    motivation: entry.motivation,
  }));

  return (
    <section className="space-y-4">
      <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-ink">Poids et moyenne mobile</h2>
          <span className="text-xs font-medium text-ink/55">7 jours</span>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightData} margin={{ left: -18, right: 8, top: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dfe9de" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={["dataMin - 0.4", "dataMax + 0.4"]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="poids" stroke="#1f7a8c" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="moyenne7j" stroke="#b56d4a" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
          <h2 className="mb-3 text-base font-semibold text-ink">Volume d'entraînement</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trainingData} margin={{ left: -18, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dfe9de" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="prévu" fill="#d0b56b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="réalisé" fill="#4f6b4e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
          <h2 className="mb-3 text-base font-semibold text-ink">Sommeil, VFC et fatigue</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={recoveryData} margin={{ left: -18, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dfe9de" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="sommeil" stroke="#1f7a8c" fill="#1f7a8c22" />
                <Area type="monotone" dataKey="vfc" stroke="#4f6b4e" fill="#4f6b4e1f" />
                <Line type="monotone" dataKey="fatigue" stroke="#b56d4a" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
        <h2 className="mb-3 text-base font-semibold text-ink">Calories et macronutriments</h2>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={macroData} margin={{ left: -18, right: 8, top: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dfe9de" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="calories" fill="#1f7a8c" radius={[4, 4, 0, 0]} />
              <Bar dataKey="glucides" fill="#d0b56b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="protéines" fill="#4f6b4e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="lipides" fill="#b56d4a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
