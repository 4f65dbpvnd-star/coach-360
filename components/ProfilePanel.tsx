"use client";

import { FormEvent, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { LogIn, Save, User } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import type { AppState, Goal } from "@/lib/types";

type ProfilePanelProps = {
  state: AppState;
  setState: Dispatch<SetStateAction<AppState>>;
};

const inputClass =
  "min-h-11 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink";
const labelClass = "space-y-1 text-xs font-semibold uppercase tracking-[0.08em] text-ink/55";

export function ProfilePanel({ state, setState }: ProfilePanelProps) {
  const [email, setEmail] = useState("");
  const [authStatus, setAuthStatus] = useState(
    isSupabaseConfigured ? "Supabase configuré" : "Mode démonstration local",
  );

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState((current) => ({
      ...current,
      profile: {
        ...current.profile,
        firstName: String(data.get("firstName") || current.profile.firstName),
        birthDate: String(data.get("birthDate") || current.profile.birthDate),
        heightCm: Number(data.get("heightCm") || current.profile.heightCm),
        currentWeightKg: Number(data.get("currentWeightKg") || current.profile.currentWeightKg),
        targetWeightKg: Number(data.get("targetWeightKg") || current.profile.targetWeightKg),
        goal: String(data.get("goal") || current.profile.goal) as Goal,
        foodPreferences: String(data.get("foodPreferences") || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        foodExclusions: String(data.get("foodExclusions") || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        usualMealsPerDay: Number(data.get("usualMealsPerDay") || current.profile.usualMealsPerDay),
      },
    }));
  };

  const signIn = async () => {
    if (!supabase) {
      setAuthStatus("Ajoutez les variables Supabase pour activer la connexion.");
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
      },
    });
    setAuthStatus(error ? error.message : "Lien de connexion envoyé.");
  };

  return (
    <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <form className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft" onSubmit={saveProfile}>
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-moss/10 text-moss">
            <User size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-moss">Profil</p>
            <h2 className="text-xl font-semibold text-ink">{state.profile.firstName}</h2>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className={labelClass}>
            Prénom
            <input className={inputClass} name="firstName" defaultValue={state.profile.firstName} />
          </label>
          <label className={labelClass}>
            Naissance
            <input className={inputClass} type="date" name="birthDate" defaultValue={state.profile.birthDate} />
          </label>
          <label className={labelClass}>
            Taille cm
            <input className={inputClass} type="number" name="heightCm" defaultValue={state.profile.heightCm} />
          </label>
          <label className={labelClass}>
            Poids actuel kg
            <input className={inputClass} type="number" step="0.1" name="currentWeightKg" defaultValue={state.profile.currentWeightKg} />
          </label>
          <label className={labelClass}>
            Poids cible kg
            <input className={inputClass} type="number" step="0.1" name="targetWeightKg" defaultValue={state.profile.targetWeightKg} />
          </label>
          <label className={labelClass}>
            Objectif
            <select className={inputClass} name="goal" defaultValue={state.profile.goal}>
              <option value="performance">Performance</option>
              <option value="maintien">Maintien</option>
              <option value="perte">Perte</option>
              <option value="prise">Prise</option>
            </select>
          </label>
          <label className={labelClass}>
            Repas habituels
            <input className={inputClass} type="number" min="1" max="8" name="usualMealsPerDay" defaultValue={state.profile.usualMealsPerDay} />
          </label>
          <label className={labelClass}>
            Preferences
            <input className={inputClass} name="foodPreferences" defaultValue={state.profile.foodPreferences.join(", ")} />
          </label>
          <label className={`${labelClass} md:col-span-2`}>
            Exclusions
            <input className={inputClass} name="foodExclusions" defaultValue={state.profile.foodExclusions.join(", ")} />
          </label>
        </div>

        <div className="mt-4 rounded-lg bg-mist p-3 text-sm leading-relaxed text-ink/70">
          <strong className="text-ink">Plan de reference:</strong>{" "}
          {state.profile.referenceNutritionPlan.calories} kcal, {state.profile.referenceNutritionPlan.proteinG} g protéines,{" "}
          {state.profile.referenceNutritionPlan.carbsG} g glucides, {state.profile.referenceNutritionPlan.fatG} g lipides.
        </div>

        <button
          className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-moss px-4 text-sm font-semibold text-white transition hover:bg-moss/90"
          type="submit"
          title="Enregistrer le profil"
        >
          <Save size={18} />
          Enregistrer
        </button>
      </form>

      <aside className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-river/10 text-river">
            <LogIn size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-river">Supabase</p>
            <h2 className="text-lg font-semibold text-ink">Connexion</h2>
          </div>
        </div>
        <div className="space-y-3">
          <label className={labelClass}>
            Email
            <input
              className={inputClass}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="vous@example.com"
            />
          </label>
          <button
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-river px-4 text-sm font-semibold text-white transition hover:bg-river/90"
            type="button"
            onClick={signIn}
            title="Envoyer un lien de connexion"
          >
            <LogIn size={18} />
            Recevoir le lien
          </button>
          <p className="rounded-lg bg-sage/60 p-3 text-sm leading-relaxed text-ink/70">{authStatus}</p>
        </div>
      </aside>
    </section>
  );
}
