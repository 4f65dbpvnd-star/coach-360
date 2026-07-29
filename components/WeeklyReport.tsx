"use client";

import { AlertTriangle, ClipboardList } from "lucide-react";
import { generateWeeklyReport } from "@/lib/weekly-report";
import type { AppState } from "@/lib/types";

type WeeklyReportProps = {
  state: AppState;
};

export function WeeklyReport({ state }: WeeklyReportProps) {
  const report = generateWeeklyReport(state);

  return (
    <section className="space-y-4">
      <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-river/10 text-river">
            <ClipboardList size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-river">Bilan</p>
            <h2 className="text-xl font-semibold text-ink">{report.title}</h2>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <p className="rounded-lg bg-mist p-3 text-sm leading-relaxed text-ink/75">
            <strong className="text-ink">Entraînement:</strong> {report.trainingSummary}
          </p>
          <p className="rounded-lg bg-mist p-3 text-sm leading-relaxed text-ink/75">
            <strong className="text-ink">Poids:</strong> {report.weightTrend}
          </p>
          <p className="rounded-lg bg-mist p-3 text-sm leading-relaxed text-ink/75">
            <strong className="text-ink">Récupération:</strong> {report.recoveryQuality}
          </p>
          <p className="rounded-lg bg-mist p-3 text-sm leading-relaxed text-ink/75">
            <strong className="text-ink">Alimentation:</strong> {report.nutritionSummary}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
          <h3 className="text-lg font-semibold text-ink">Séances potentiellement sous-alimentées</h3>
          {report.underFueledSessions.length ? (
            <ul className="mt-3 space-y-2 text-sm text-ink/70">
              {report.underFueledSessions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink/65">Aucun signal net cette semaine.</p>
          )}
        </div>

        <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-clay" size={20} />
            <h3 className="text-lg font-semibold text-ink">Signaux de fatigue</h3>
          </div>
          {report.fatigueSignals.length ? (
            <ul className="mt-3 space-y-2 text-sm text-ink/70">
              {report.fatigueSignals.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink/65">Pas de signal fort sur les données disponibles.</p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
        <h3 className="text-lg font-semibold text-ink">Trois recommandations concrètes</h3>
        <ol className="mt-3 space-y-3 text-sm leading-relaxed text-ink/75">
          {report.recommendations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
