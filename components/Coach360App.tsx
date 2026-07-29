"use client";

import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  ClipboardList,
  Dumbbell,
  Moon,
  Utensils,
  User,
} from "lucide-react";
import { ChartsPanel } from "@/components/ChartsPanel";
import { EntryForms } from "@/components/EntryForms";
import { MetricCard } from "@/components/MetricCard";
import { NutritionAssistant } from "@/components/NutritionAssistant";
import { ProfilePanel } from "@/components/ProfilePanel";
import { WeeklyReport } from "@/components/WeeklyReport";
import { demoState } from "@/lib/demo-data";
import { buildDailyTargets, formatMealType, summarizeMealMacros } from "@/lib/nutrition";
import type { AppState, MacroEstimate } from "@/lib/types";

const currentDate = "2026-07-29";

type TabId = "dashboard" | "assistant" | "journal" | "training" | "recovery" | "weekly" | "profile";

const tabs = [
  { id: "dashboard", label: "Tableau", icon: BarChart3 },
  { id: "assistant", label: "Assistant", icon: Activity },
  { id: "journal", label: "Journal", icon: Utensils },
  { id: "training", label: "Entraînement", icon: Dumbbell },
  { id: "recovery", label: "Récup", icon: Moon },
  { id: "weekly", label: "Bilan", icon: ClipboardList },
  { id: "profile", label: "Profil", icon: User },
] satisfies { id: TabId; label: string; icon: typeof BarChart3 }[];

function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function formatHours(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours} h ${String(remainingMinutes).padStart(2, "0")}`;
}

function formatMacroLine(macros: MacroEstimate) {
  return `${Math.round(macros.calories)} kcal · P ${Math.round(macros.protein)} g · G ${Math.round(macros.carbs)} g · L ${Math.round(macros.fat)} g`;
}

function formatSportLabel(sport: string) {
  const labels: Record<string, string> = {
    natation: "Natation",
    velo: "Vélo",
    course: "Course",
    renforcement: "Renforcement",
    mobilite: "Mobilité",
    autre: "Autre",
  };
  return labels[sport] ?? sport;
}

function formatIntensityLabel(intensity?: string) {
  if (!intensity) return "-";
  const labels: Record<string, string> = {
    faible: "Faible",
    moderee: "Modérée",
    elevee: "Élevée",
    tres_elevee: "Très élevée",
  };
  return labels[intensity] ?? intensity;
}

function ProgressBar({ label, value, target }: { label: string; value: number; target: number }) {
  const ratio = Math.min(100, Math.round((value / target) * 100));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className="text-ink/60">
          {Math.round(value)} / {Math.round(target)}
        </span>
      </div>
      <div className="h-2 rounded-full bg-sage">
        <div className="h-2 rounded-full bg-river" style={{ width: `${ratio}%` }} />
      </div>
    </div>
  );
}

function Dashboard({ state }: { state: AppState }) {
  const recovery = state.recoveryEntries;
  const latestRecovery = recovery[recovery.length - 1];
  const recentRecovery = recovery.slice(-7);
  const todayMeals = state.meals.filter((meal) => meal.date === currentDate);
  const consumed = summarizeMealMacros(todayMeals);
  const targets = buildDailyTargets(state.profile, state.trainingSessions, state.recoveryEntries, currentDate);
  const plannedMinutes = state.trainingSessions.reduce((sum, session) => sum + session.plannedDurationMin, 0);
  const completedMinutes = state.trainingSessions.reduce(
    (sum, session) => sum + (session.completedDurationMin ?? 0),
    0,
  );
  const sleepAverage = average(recentRecovery.map((entry) => entry.sleepDurationMin));
  const weightAverage = average(recentRecovery.map((entry) => entry.weightKg));
  const alertText =
    latestRecovery.hrvStatus === "basse" || latestRecovery.perceivedFatigue >= 6
      ? "VFC basse ou fatigue en hausse: garder une marge sur la séance et éviter un déficit marqué aujourd'hui."
      : "Tendance correcte: conserver le plan et ajuster surtout autour des séances exigeantes.";

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clay/20 bg-clay/10 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 shrink-0 text-clay" size={20} />
          <p className="text-sm leading-relaxed text-ink/75">{alertText}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <MetricCard
          icon={<User size={19} />}
          label="Poids actuel"
          value={`${latestRecovery.weightKg.toFixed(1)} kg`}
          detail={`Moyenne 7 j: ${weightAverage.toFixed(1)} kg`}
          tone="river"
        />
        <MetricCard
          icon={<Moon size={19} />}
          label="Sommeil moyen"
          value={formatHours(Math.round(sleepAverage))}
          detail={`Score du jour: ${latestRecovery.sleepScore}/100`}
          tone="moss"
        />
        <MetricCard
          icon={<Activity size={19} />}
          label="VFC"
          value={latestRecovery.hrvStatus}
          detail={`${latestRecovery.hrvMs ?? 0} ms, FC repos ${latestRecovery.restingHr}`}
          tone="clay"
        />
        <MetricCard
          icon={<Dumbbell size={19} />}
          label="Charge"
          value={formatHours(plannedMinutes)}
          detail={`${formatHours(completedMinutes)} réalisés`}
          tone="ink"
        />
        <MetricCard
          icon={<Utensils size={19} />}
          label="Plan"
          value={`${Math.round((consumed.calories / targets.calories) * 100)} %`}
          detail={formatMacroLine(consumed)}
          tone="river"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
          <h2 className="text-lg font-semibold text-ink">Respect approximatif du plan</h2>
          <div className="mt-4 space-y-4">
            <ProgressBar label="Calories" value={consumed.calories} target={targets.calories} />
            <ProgressBar label="Protéines g" value={consumed.protein} target={targets.protein} />
            <ProgressBar label="Glucides g" value={consumed.carbs} target={targets.carbs} />
            <ProgressBar label="Lipides g" value={consumed.fat} target={targets.fat} />
          </div>
          <p className="mt-4 rounded-lg bg-sage/60 p-3 text-sm leading-relaxed text-ink/70">
            Besoin du jour estimé: {Math.round(targets.calories)} kcal. Contribution entraînement retenue:{" "}
            {Math.round(targets.trainingCaloriesAdded)} kcal.
          </p>
        </div>

        <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
          <h2 className="text-lg font-semibold text-ink">Recommandations du jour</h2>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed text-ink/75">
            <li>Prévoir un apport glucidique mesuré avant les intervalles: banane ou 30 g de pain.</li>
            <li>Au repas suivant, garder une base protéine + féculent + légumes, avec poids cru/cuit noté.</li>
            <li>Consulter un professionnel en cas de douleur persistante, malaise, fatigue anormale ou perte de poids rapide.</li>
          </ul>
        </div>
      </div>

      <ChartsPanel state={state} />
    </section>
  );
}

function JournalView({ state, setState }: { state: AppState; setState: Dispatch<SetStateAction<AppState>> }) {
  const meals = [...state.meals].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="space-y-4">
      <EntryForms state={state} setState={setState} date={currentDate} mode="meal" />
      <div className="grid gap-3 lg:grid-cols-2">
        {meals.map((meal) => (
          <article key={meal.id} className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-moss">
                  {formatMealType(meal.mealType)} · {meal.date}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-ink">{meal.title}</h3>
              </div>
              <span className="rounded-md bg-sage/70 px-2.5 py-1 text-xs font-semibold text-ink">
                {formatMacroLine(summarizeMealMacros([meal]))}
              </span>
            </div>
            {meal.photoPreviewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="mt-3 h-40 w-full rounded-lg object-cover" src={meal.photoPreviewUrl} alt={meal.title} />
            ) : null}
            <ul className="mt-3 space-y-2 text-sm text-ink/70">
              {meal.items.map((item) => (
                <li key={item.id}>
                  {item.foodName}: {item.quantity} {item.unit} {item.rawOrCooked}
                </li>
              ))}
            </ul>
            {meal.comment ? <p className="mt-3 text-sm text-ink/55">{meal.comment}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function TrainingView({ state, setState }: { state: AppState; setState: Dispatch<SetStateAction<AppState>> }) {
  const sessions = [...state.trainingSessions].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <section className="space-y-4">
      <EntryForms state={state} setState={setState} date={currentDate} mode="training" />
      <div className="grid gap-3 lg:grid-cols-2">
        {sessions.map((session) => (
          <article key={session.id} className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-river">
                  {session.date} · {formatSportLabel(session.sport)}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-ink">{session.sessionType}</h3>
              </div>
              <span className="rounded-md bg-sage/70 px-2.5 py-1 text-xs font-semibold text-ink">
                {formatIntensityLabel(session.plannedIntensity)}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-ink/70">
              <p>Prévu: {session.plannedDurationMin} min</p>
              <p>Réalisé: {session.completedDurationMin ?? "-"} min</p>
              <p>Garmin: {session.garminCalories ?? "-"} kcal</p>
              <p>Ressenti: {session.feelingAfter ?? "-"} / 10</p>
            </div>
            {session.comment ? <p className="mt-3 text-sm text-ink/55">{session.comment}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function RecoveryView({ state, setState }: { state: AppState; setState: Dispatch<SetStateAction<AppState>> }) {
  const recovery = [...state.recoveryEntries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="space-y-4">
      <EntryForms state={state} setState={setState} date={currentDate} mode="recovery" />
      <div className="grid gap-3 lg:grid-cols-2">
        {recovery.map((entry) => (
          <article key={entry.id} className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-ink">{entry.date}</h3>
              <span className="rounded-md bg-sage/70 px-2.5 py-1 text-xs font-semibold text-ink">
                VFC {entry.hrvStatus}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-ink/70">
              <p>Sommeil: {formatHours(entry.sleepDurationMin)}</p>
              <p>Score: {entry.sleepScore}/100</p>
              <p>FC repos: {entry.restingHr}</p>
              <p>Body Battery: {entry.bodyBattery}</p>
              <p>Stress: {entry.stressLevel}</p>
              <p>Poids: {entry.weightKg.toFixed(1)} kg</p>
              <p>Fatigue: {entry.perceivedFatigue}/10</p>
              <p>Motivation: {entry.motivation}/10</p>
            </div>
            <p className="mt-3 text-sm text-ink/55">Douleurs: {entry.soreness}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Coach360App() {
  const [state, setState] = useState<AppState>(demoState);
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");

  useEffect(() => {
    const stored = window.localStorage.getItem("coach360-state");
    if (stored) {
      setState(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("coach360-state", JSON.stringify(state));
  }, [state]);

  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("fr-FR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(new Date(currentDate)),
    [],
  );

  return (
    <main className="min-h-screen pb-24 text-ink lg:pb-8">
      <div className="mx-auto flex w-full max-w-7xl gap-6 px-3 py-4 sm:px-5 lg:px-8">
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-56 shrink-0 rounded-lg border border-ink/10 bg-white p-3 shadow-soft lg:block">
          <div className="px-2 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-river">Coach 360</p>
            <h1 className="mt-1 text-2xl font-semibold text-ink">Triathlon</h1>
          </div>
          <nav className="mt-3 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition ${
                    selected ? "bg-river text-white" : "text-ink/70 hover:bg-sage/70"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                  title={tab.label}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-river">{dateLabel}</p>
              <h1 className="mt-1 text-3xl font-semibold leading-tight text-ink">
                Coach 360 · {state.profile.firstName}
              </h1>
            </div>
            <div className="rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm font-medium text-ink/65 shadow-soft">
              Mode MVP sans Garmin direct
            </div>
          </header>

          {activeTab === "dashboard" ? <Dashboard state={state} /> : null}
          {activeTab === "assistant" ? <NutritionAssistant state={state} date={currentDate} /> : null}
          {activeTab === "journal" ? <JournalView state={state} setState={setState} /> : null}
          {activeTab === "training" ? <TrainingView state={state} setState={setState} /> : null}
          {activeTab === "recovery" ? <RecoveryView state={state} setState={setState} /> : null}
          {activeTab === "weekly" ? <WeeklyReport state={state} /> : null}
          {activeTab === "profile" ? <ProfilePanel state={state} setState={setState} /> : null}
        </div>
      </div>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-white/95 px-2 py-2 shadow-soft backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-7 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[10px] font-semibold transition ${
                  selected ? "bg-river text-white" : "text-ink/65 hover:bg-sage/70"
                }`}
                onClick={() => setActiveTab(tab.id)}
                type="button"
                title={tab.label}
              >
                <Icon size={18} />
                <span className="max-w-full truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </main>
  );
}
