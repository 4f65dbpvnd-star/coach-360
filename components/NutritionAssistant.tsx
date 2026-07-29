"use client";

import { FormEvent, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { createNutritionRecommendation } from "@/lib/nutrition";
import type { AppState, NutritionRecommendation } from "@/lib/types";

type NutritionAssistantProps = {
  state: AppState;
  date: string;
};

const defaultQuestion = "Ce midi, je veux manger du poulet, du riz et des courgettes.";
const consumedMealExample =
  "J'ai mangé une assiette de pâtes, du thon et un yaourt. Que faire au dîner ?";

function formatMacro(label: string, value: number, unit = "g") {
  return (
    <span className="rounded-md bg-sage/70 px-2.5 py-1 text-xs font-semibold text-ink">
      {label} {Math.round(value)} {unit}
    </span>
  );
}

export function NutritionAssistant({ state, date }: NutritionAssistantProps) {
  const [message, setMessage] = useState(defaultQuestion);
  const [source, setSource] = useState("moteur-local");
  const [statusNote, setStatusNote] = useState(
    "Prêt. Tu peux demander une assiette ou analyser un repas déjà consommé.",
  );
  const [recommendation, setRecommendation] = useState<NutritionRecommendation>(() =>
    createNutritionRecommendation(defaultQuestion, state, date),
  );
  const [isPending, setIsPending] = useState(false);

  const runAnalysis = (requestText: string) => {
    const trimmedText = requestText.trim();
    if (!trimmedText) {
      setStatusNote("Écris un repas ou une demande avant de lancer l'analyse.");
      return;
    }

    const localRecommendation = createNutritionRecommendation(trimmedText, state, date);

    setRecommendation(localRecommendation);
    setSource("moteur-local");
    setStatusNote("Réponse locale affichée. Tentative d'amélioration avec OpenAI...");
    setIsPending(true);

    void (async () => {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 9000);

      try {
        const response = await fetch("/api/nutrition", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          signal: controller.signal,
          body: JSON.stringify({ message: trimmedText, state, date }),
        });

        if (!response.ok) {
          throw new Error(`Réponse serveur ${response.status}`);
        }

        const payload = await response.json();
        if (!payload.recommendation) {
          throw new Error("Réponse nutrition vide");
        }

        setRecommendation(payload.recommendation);
        setSource(payload.source ?? "moteur-local");
        const warning = typeof payload.warning === "string" ? payload.warning : "";
        setStatusNote(
          payload.source === "openai"
            ? "Réponse enrichie par OpenAI."
            : `Réponse locale utilisée. OpenAI n'est pas disponible pour l'instant.${
                warning ? ` Détail: ${warning}` : ""
              }`,
        );
      } catch (error) {
        setRecommendation(localRecommendation);
        setSource("moteur-local");
        setStatusNote(
          `OpenAI n'a pas répondu assez vite. J'utilise la réponse locale pour éviter de te bloquer.${
            error instanceof Error ? ` Détail: ${error.message}` : ""
          }`,
        );
      } finally {
        window.clearTimeout(timeout);
        setIsPending(false);
      }
    })();
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    runAnalysis(message);
  };

  return (
    <section className="space-y-4">
      <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-river">Assistant</p>
            <h2 className="text-xl font-semibold text-ink">Nutritionnel</h2>
          </div>
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-river/10 text-river">
            <Sparkles size={20} />
          </div>
        </div>

        <form className="space-y-3" onSubmit={submit}>
          <textarea
            className="min-h-28 w-full resize-none rounded-lg border border-ink/15 bg-mist p-3 text-sm leading-relaxed text-ink"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            aria-label="Demande a l'assistant nutritionnel"
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-river px-4 text-sm font-semibold text-white transition hover:bg-river/90 disabled:cursor-wait disabled:bg-river/60"
              type="submit"
              disabled={isPending}
              title="Envoyer la demande"
            >
              <Send size={18} />
              {isPending ? "Analyse..." : "Demander"}
            </button>
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-ink/15 px-4 text-sm font-semibold text-ink transition hover:bg-sage/60 disabled:cursor-wait disabled:opacity-60"
              type="button"
              disabled={isPending}
              title="Analyser un repas déjà consommé"
              onClick={() => {
                setMessage(consumedMealExample);
                runAnalysis(consumedMealExample);
              }}
            >
              Analyser un repas consommé
            </button>
          </div>
        </form>

        <p className="mt-3 rounded-lg bg-sage/60 p-3 text-sm leading-relaxed text-ink/70" aria-live="polite">
          {isPending ? "Analyse en cours..." : statusNote}
        </p>
      </div>

      <article className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-moss">
              {source === "openai" ? "Analyse OpenAI" : "Analyse locale"}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-ink">{recommendation.title}</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {formatMacro("kcal", recommendation.estimatedMacros.calories, "")}
            {formatMacro("P", recommendation.estimatedMacros.protein)}
            {formatMacro("G", recommendation.estimatedMacros.carbs)}
            {formatMacro("L", recommendation.estimatedMacros.fat)}
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink/70">{recommendation.context}</p>

        <div className="mt-5 space-y-3">
          {recommendation.items.map((item) => (
            <div key={`${item.food}-${item.quantity}`} className="rounded-lg bg-mist p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold text-ink">{item.food}</p>
                <p className="text-sm font-semibold text-river">
                  {item.quantity} {item.rawOrCooked !== "sans_objet" ? item.rawOrCooked : ""}
                </p>
              </div>
              {item.equivalent ? (
                <p className="mt-1 text-sm text-ink/65">Équivalent: {item.equivalent}</p>
              ) : null}
              <p className="mt-1 text-sm text-ink/65">{item.reason}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-lg bg-sage/60 p-3">
            <h4 className="font-semibold text-ink">Compléments</h4>
            <ul className="mt-2 space-y-2 text-sm text-ink/70">
              {recommendation.additions.map((item) => (
                <li key={`${item.food}-${item.quantity}`}>
                  <strong className="text-ink">{item.food}</strong>: {item.quantity}
                  {item.rawOrCooked !== "sans_objet" ? ` ${item.rawOrCooked}` : ""}.
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg bg-wheat/70 p-3">
            <h4 className="font-semibold text-ink">Reste aujourd'hui</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {formatMacro("kcal", recommendation.remainingToday.calories, "")}
              {formatMacro("P", recommendation.remainingToday.protein)}
              {formatMacro("G", recommendation.remainingToday.carbs)}
              {formatMacro("L", recommendation.remainingToday.fat)}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          <div>
            <h4 className="font-semibold text-ink">Adaptation aujourd'hui</h4>
            <p className="mt-1 text-sm leading-relaxed text-ink/70">{recommendation.adaptationToday}</p>
          </div>
          <div>
            <h4 className="font-semibold text-ink">Adaptation demain</h4>
            <p className="mt-1 text-sm leading-relaxed text-ink/70">{recommendation.adaptationTomorrow}</p>
          </div>
        </div>

        <div className="mt-5">
          <h4 className="font-semibold text-ink">Alternatives simples</h4>
          <ul className="mt-2 space-y-2 text-sm text-ink/70">
            {recommendation.alternatives.map((alternative) => (
              <li key={alternative}>{alternative}</li>
            ))}
          </ul>
        </div>

        <div className="mt-5 rounded-lg border border-clay/20 bg-clay/10 p-3">
          <h4 className="font-semibold text-ink">Garde-fous</h4>
          <ul className="mt-2 space-y-2 text-sm text-ink/70">
            {recommendation.safety.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
}
