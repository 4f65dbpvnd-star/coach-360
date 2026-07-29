"use client";

import { Dispatch, FormEvent, SetStateAction, useState } from "react";
import { Camera, Dumbbell, Moon, Plus, Save, Utensils } from "lucide-react";
import { estimateFoodMacros, formatMealType } from "@/lib/nutrition";
import type {
  AppState,
  Intensity,
  MealType,
  RawOrCooked,
  RecoveryEntry,
  Sport,
  TrainingSession,
} from "@/lib/types";

type EntryFormsProps = {
  state: AppState;
  setState: Dispatch<SetStateAction<AppState>>;
  date: string;
  mode?: "meal" | "training" | "recovery" | "all";
};

const inputClass =
  "min-h-11 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink";
const labelClass = "space-y-1 text-xs font-semibold uppercase tracking-[0.08em] text-ink/55";

function readNumber(data: FormData, key: string, fallback = 0) {
  const value = Number(data.get(key));
  return Number.isFinite(value) ? value : fallback;
}

export function EntryForms({ state, setState, date, mode = "all" }: EntryFormsProps) {
  const [photoPreview, setPhotoPreview] = useState<string>();
  const showMeal = mode === "meal" || mode === "all";
  const showTraining = mode === "training" || mode === "all";
  const showRecovery = mode === "recovery" || mode === "all";

  const addTraining = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const session: TrainingSession = {
      id: crypto.randomUUID(),
      date: String(data.get("date") || date),
      sport: String(data.get("sport") || "course") as Sport,
      sessionType: String(data.get("sessionType") || "Seance libre"),
      plannedDurationMin: readNumber(data, "plannedDurationMin", 45),
      plannedIntensity: String(data.get("plannedIntensity") || "moderee") as Intensity,
      completedDurationMin: readNumber(data, "completedDurationMin", 0) || undefined,
      completedIntensity: String(data.get("completedIntensity") || "moderee") as Intensity,
      garminCalories: readNumber(data, "garminCalories", 0) || undefined,
      feelingAfter: readNumber(data, "feelingAfter", 0) || undefined,
      comment: String(data.get("comment") || ""),
      externalSource: "manual",
    };
    setState((current) => ({
      ...current,
      trainingSessions: [...current.trainingSessions, session],
    }));
    event.currentTarget.reset();
  };

  const addRecovery = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const entry: RecoveryEntry = {
      id: crypto.randomUUID(),
      date: String(data.get("date") || date),
      sleepDurationMin: readNumber(data, "sleepHours", 7) * 60,
      sleepScore: readNumber(data, "sleepScore", 75),
      restingHr: readNumber(data, "restingHr", 48),
      hrvMs: readNumber(data, "hrvMs", 0) || undefined,
      hrvStatus: String(data.get("hrvStatus") || "stable") as RecoveryEntry["hrvStatus"],
      bodyBattery: readNumber(data, "bodyBattery", 65),
      stressLevel: readNumber(data, "stressLevel", 35),
      weightKg: readNumber(data, "weightKg", state.profile.currentWeightKg),
      perceivedFatigue: readNumber(data, "perceivedFatigue", 5),
      soreness: String(data.get("soreness") || "aucune"),
      motivation: readNumber(data, "motivation", 7),
    };
    setState((current) => ({
      ...current,
      recoveryEntries: [
        ...current.recoveryEntries.filter((item) => item.date !== entry.date),
        entry,
      ].sort((a, b) => a.date.localeCompare(b.date)),
      profile: { ...current.profile, currentWeightKg: entry.weightKg },
    }));
    event.currentTarget.reset();
  };

  const addMeal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const quantity = readNumber(data, "quantity", 100);
    const foodName = String(data.get("foodName") || "repas maison");
    const mealType = String(data.get("mealType") || "dejeuner") as MealType;
    const rawOrCooked = String(data.get("rawOrCooked") || "cuit") as RawOrCooked;
    const macros = estimateFoodMacros(foodName, quantity);
    const shouldFavorite = data.get("favorite") === "on";
    const meal = {
      id: crypto.randomUUID(),
      date: String(data.get("date") || date),
      mealType,
      title: String(data.get("title") || foodName),
      photoPreviewUrl: photoPreview,
      isFavorite: shouldFavorite,
      comment: String(data.get("comment") || ""),
      items: [
        {
          id: crypto.randomUUID(),
          foodName,
          quantity,
          unit: String(data.get("unit") || "g") as "g" | "ml" | "portion",
          rawOrCooked,
          macros,
        },
      ],
    };

    setState((current) => ({
      ...current,
      meals: [meal, ...current.meals],
      favoriteMeals: shouldFavorite
        ? [
            ...current.favoriteMeals,
            {
              id: crypto.randomUUID(),
              name: meal.title,
              mealType,
              items: meal.items.map(({ id: _id, ...item }) => item),
            },
          ]
        : current.favoriteMeals,
    }));
    setPhotoPreview(undefined);
    event.currentTarget.reset();
  };

  return (
    <section className="grid gap-4 xl:grid-cols-3">
      {showMeal ? (
      <form className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft" onSubmit={addMeal}>
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-moss/10 text-moss">
            <Utensils size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-moss">Journal</p>
            <h2 className="text-lg font-semibold text-ink">Ajouter un repas</h2>
          </div>
        </div>

        <div className="grid gap-3">
          <label className={labelClass}>
            Date
            <input className={inputClass} type="date" name="date" defaultValue={date} />
          </label>
          <label className={labelClass}>
            Repas
            <select className={inputClass} name="mealType" defaultValue="dejeuner">
              <option value="petit_dejeuner">Petit-déjeuner</option>
              <option value="dejeuner">Déjeuner</option>
              <option value="collation">Collation</option>
              <option value="diner">Dîner</option>
              <option value="pendant_effort">Pendant l'effort</option>
            </select>
          </label>
          <label className={labelClass}>
            Titre
            <input className={inputClass} name="title" placeholder="Poulet riz courgettes" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Aliment
              <input className={inputClass} name="foodName" placeholder="riz" />
            </label>
            <label className={labelClass}>
              Quantité
              <input className={inputClass} name="quantity" type="number" min="1" defaultValue="100" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Unité
              <select className={inputClass} name="unit" defaultValue="g">
                <option value="g">g</option>
                <option value="ml">ml</option>
                <option value="portion">portion</option>
              </select>
            </label>
            <label className={labelClass}>
              État
              <select className={inputClass} name="rawOrCooked" defaultValue="cuit">
                <option value="cru">cru</option>
                <option value="cuit">cuit</option>
                <option value="sans_objet">sans objet</option>
              </select>
            </label>
          </div>
          <label className={labelClass}>
            Photo
            <span className="flex min-h-11 items-center gap-2 rounded-lg border border-dashed border-ink/20 bg-mist px-3 text-sm normal-case text-ink/70">
              <Camera size={18} />
              <input
                className="w-full text-sm"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  setPhotoPreview(file ? URL.createObjectURL(file) : undefined);
                }}
              />
            </span>
          </label>
          {photoPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="h-36 w-full rounded-lg object-cover"
              src={photoPreview}
              alt="Aperçu du repas"
            />
          ) : null}
          <label className={labelClass}>
            Commentaire
            <textarea className="min-h-20 w-full rounded-lg border border-ink/15 bg-white p-3 text-sm text-ink" name="comment" />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-ink">
            <input className="h-4 w-4 accent-river" type="checkbox" name="favorite" />
            Enregistrer comme repas favori
          </label>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-moss px-4 text-sm font-semibold text-white transition hover:bg-moss/90"
            type="submit"
            title="Ajouter le repas"
          >
            <Save size={18} />
            Enregistrer
          </button>
        </div>
      </form>
      ) : null}

      {showTraining ? (
      <form className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft" onSubmit={addTraining}>
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-river/10 text-river">
            <Dumbbell size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-river">Entraînement</p>
            <h2 className="text-lg font-semibold text-ink">Ajouter une séance</h2>
          </div>
        </div>

        <div className="grid gap-3">
          <label className={labelClass}>
            Date
            <input className={inputClass} type="date" name="date" defaultValue={date} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Sport
              <select className={inputClass} name="sport" defaultValue="course">
                <option value="natation">Natation</option>
                <option value="velo">Vélo</option>
                <option value="course">Course</option>
                <option value="renforcement">Renforcement</option>
                <option value="mobilite">Mobilité</option>
                <option value="autre">Autre</option>
              </select>
            </label>
            <label className={labelClass}>
              Type
              <input className={inputClass} name="sessionType" placeholder="Endurance" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Prévu min
              <input className={inputClass} name="plannedDurationMin" type="number" min="0" defaultValue="60" />
            </label>
            <label className={labelClass}>
              Intensité prévue
              <select className={inputClass} name="plannedIntensity" defaultValue="moderee">
                <option value="faible">Faible</option>
                <option value="moderee">Modérée</option>
                <option value="elevee">Élevée</option>
                <option value="tres_elevee">Très élevée</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Réalisé min
              <input className={inputClass} name="completedDurationMin" type="number" min="0" />
            </label>
            <label className={labelClass}>
              Intensité réalisée
              <select className={inputClass} name="completedIntensity" defaultValue="moderee">
                <option value="faible">Faible</option>
                <option value="moderee">Modérée</option>
                <option value="elevee">Élevée</option>
                <option value="tres_elevee">Très élevée</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Garmin kcal
              <input className={inputClass} name="garminCalories" type="number" min="0" />
            </label>
            <label className={labelClass}>
              Ressenti
              <input className={inputClass} name="feelingAfter" type="number" min="1" max="10" />
            </label>
          </div>
          <label className={labelClass}>
            Commentaire
            <textarea className="min-h-20 w-full rounded-lg border border-ink/15 bg-white p-3 text-sm text-ink" name="comment" />
          </label>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-river px-4 text-sm font-semibold text-white transition hover:bg-river/90"
            type="submit"
            title="Ajouter la séance"
          >
            <Plus size={18} />
            Ajouter
          </button>
        </div>
      </form>
      ) : null}

      {showRecovery ? (
      <form className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft" onSubmit={addRecovery}>
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-clay/10 text-clay">
            <Moon size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-clay">Récupération</p>
            <h2 className="text-lg font-semibold text-ink">Saisie du jour</h2>
          </div>
        </div>

        <div className="grid gap-3">
          <label className={labelClass}>
            Date
            <input className={inputClass} type="date" name="date" defaultValue={date} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Sommeil h
              <input className={inputClass} name="sleepHours" type="number" step="0.1" min="0" defaultValue="7" />
            </label>
            <label className={labelClass}>
              Score
              <input className={inputClass} name="sleepScore" type="number" min="0" max="100" defaultValue="75" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              FC repos
              <input className={inputClass} name="restingHr" type="number" min="25" defaultValue="48" />
            </label>
            <label className={labelClass}>
              VFC ms
              <input className={inputClass} name="hrvMs" type="number" min="0" defaultValue="55" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Statut VFC
              <select className={inputClass} name="hrvStatus" defaultValue="stable">
                <option value="basse">Basse</option>
                <option value="stable">Stable</option>
                <option value="haute">Haute</option>
                <option value="inconnue">Inconnue</option>
              </select>
            </label>
            <label className={labelClass}>
              Body Battery
              <input className={inputClass} name="bodyBattery" type="number" min="0" max="100" defaultValue="65" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Stress
              <input className={inputClass} name="stressLevel" type="number" min="0" max="100" defaultValue="35" />
            </label>
            <label className={labelClass}>
              Poids kg
              <input className={inputClass} name="weightKg" type="number" step="0.1" defaultValue={state.profile.currentWeightKg} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Fatigue
              <input className={inputClass} name="perceivedFatigue" type="number" min="1" max="10" defaultValue="5" />
            </label>
            <label className={labelClass}>
              Motivation
              <input className={inputClass} name="motivation" type="number" min="1" max="10" defaultValue="7" />
            </label>
          </div>
          <label className={labelClass}>
            Douleurs
            <input className={inputClass} name="soreness" placeholder="aucune" />
          </label>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-clay px-4 text-sm font-semibold text-white transition hover:bg-clay/90"
            type="submit"
            title="Enregistrer la récupération"
          >
            <Save size={18} />
            Enregistrer
          </button>
        </div>
      </form>
      ) : null}

      {showMeal ? (
      <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft xl:col-span-3">
        <h2 className="text-lg font-semibold text-ink">Repas favoris</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {state.favoriteMeals.map((meal) => (
            <article key={meal.id} className="rounded-lg bg-mist p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-ink">{meal.name}</p>
                <span className="text-xs font-semibold text-ink/55">{formatMealType(meal.mealType)}</span>
              </div>
              <p className="mt-2 text-sm text-ink/65">
                {meal.items.map((item) => `${item.foodName} ${item.quantity} ${item.unit} ${item.rawOrCooked}`).join(", ")}
              </p>
            </article>
          ))}
        </div>
      </div>
      ) : null}
    </section>
  );
}
