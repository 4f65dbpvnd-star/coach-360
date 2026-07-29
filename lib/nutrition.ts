import type {
  AppState,
  DailyTargets,
  FoodRecommendation,
  Intensity,
  MacroEstimate,
  MealEntry,
  MealType,
  NutritionRecommendation,
  RecoveryEntry,
  Sport,
  TrainingSession,
  UserProfile,
} from "@/lib/types";

type FoodDefinition = {
  aliases: string[];
  category: "protein" | "carb" | "vegetable" | "fat" | "fruit" | "dairy" | "other";
  macrosPer100g: MacroEstimate;
  defaultRawOrCooked: "cru" | "cuit" | "sans_objet";
  rawToCookedRatio?: number;
};

const round = (value: number, precision = 0) => {
  const multiplier = 10 ** precision;
  return Math.round(value * multiplier) / multiplier;
};

const todayIso = () => "2026-07-29";

export const foodDatabase: Record<string, FoodDefinition> = {
  poulet: {
    aliases: ["poulet", "blanc de poulet", "filet de poulet"],
    category: "protein",
    macrosPer100g: { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
    defaultRawOrCooked: "cuit",
    rawToCookedRatio: 0.75,
  },
  oeufs: {
    aliases: ["oeuf", "oeufs"],
    category: "protein",
    macrosPer100g: { calories: 145, protein: 13, carbs: 1, fat: 10 },
    defaultRawOrCooked: "sans_objet",
  },
  saumon: {
    aliases: ["saumon"],
    category: "protein",
    macrosPer100g: { calories: 206, protein: 22, carbs: 0, fat: 12 },
    defaultRawOrCooked: "cuit",
    rawToCookedRatio: 0.82,
  },
  tofu: {
    aliases: ["tofu"],
    category: "protein",
    macrosPer100g: { calories: 125, protein: 13, carbs: 2, fat: 7 },
    defaultRawOrCooked: "sans_objet",
  },
  riz: {
    aliases: ["riz", "riz basmati", "riz complet"],
    category: "carb",
    macrosPer100g: { calories: 360, protein: 7, carbs: 78, fat: 0.8 },
    defaultRawOrCooked: "cru",
    rawToCookedRatio: 3,
  },
  pates: {
    aliases: ["pates", "pâtes", "spaghetti", "penne"],
    category: "carb",
    macrosPer100g: { calories: 355, protein: 12, carbs: 72, fat: 1.5 },
    defaultRawOrCooked: "cru",
    rawToCookedRatio: 2.5,
  },
  pommes_de_terre: {
    aliases: ["pomme de terre", "pommes de terre", "patate", "patates"],
    category: "carb",
    macrosPer100g: { calories: 82, protein: 2, carbs: 18, fat: 0.1 },
    defaultRawOrCooked: "cuit",
  },
  pain: {
    aliases: ["pain", "baguette"],
    category: "carb",
    macrosPer100g: { calories: 270, protein: 9, carbs: 56, fat: 1.5 },
    defaultRawOrCooked: "sans_objet",
  },
  courgettes: {
    aliases: ["courgette", "courgettes"],
    category: "vegetable",
    macrosPer100g: { calories: 17, protein: 1.2, carbs: 3, fat: 0.3 },
    defaultRawOrCooked: "cuit",
  },
  brocoli: {
    aliases: ["brocoli", "brocolis"],
    category: "vegetable",
    macrosPer100g: { calories: 35, protein: 2.8, carbs: 5, fat: 0.4 },
    defaultRawOrCooked: "cuit",
  },
  salade: {
    aliases: ["salade", "crudites", "crudités"],
    category: "vegetable",
    macrosPer100g: { calories: 18, protein: 1.2, carbs: 2.2, fat: 0.2 },
    defaultRawOrCooked: "cru",
  },
  huile_olive: {
    aliases: ["huile", "huile d'olive", "huile olive"],
    category: "fat",
    macrosPer100g: { calories: 900, protein: 0, carbs: 0, fat: 100 },
    defaultRawOrCooked: "sans_objet",
  },
  banane: {
    aliases: ["banane", "bananes"],
    category: "fruit",
    macrosPer100g: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
    defaultRawOrCooked: "sans_objet",
  },
  pomme: {
    aliases: ["pomme", "pommes"],
    category: "fruit",
    macrosPer100g: { calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
    defaultRawOrCooked: "sans_objet",
  },
  yaourt: {
    aliases: ["yaourt", "fromage blanc", "skyr"],
    category: "dairy",
    macrosPer100g: { calories: 62, protein: 8, carbs: 4, fat: 1.5 },
    defaultRawOrCooked: "sans_objet",
  },
};

export function getAge(profile: UserProfile, referenceDate = todayIso()) {
  const birth = new Date(profile.birthDate);
  const reference = new Date(referenceDate);
  let age = reference.getFullYear() - birth.getFullYear();
  const monthDelta = reference.getMonth() - birth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && reference.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

export function estimateTrainingCalories(session: TrainingSession, weightKg: number) {
  const sportMet: Record<Sport, number> = {
    natation: 8,
    velo: 7,
    course: 9.5,
    renforcement: 5,
    mobilite: 2.4,
    autre: 5,
  };
  const intensityMultiplier: Record<Intensity, number> = {
    faible: 0.75,
    moderee: 1,
    elevee: 1.18,
    tres_elevee: 1.35,
  };
  const duration = session.completedDurationMin ?? session.plannedDurationMin;
  const intensity = session.completedIntensity ?? session.plannedIntensity;
  const met = sportMet[session.sport] * intensityMultiplier[intensity];
  return round((met * 3.5 * weightKg * duration) / 200);
}

export function summarizeMealMacros(meals: MealEntry[]): MacroEstimate {
  return meals.reduce(
    (total, meal) => {
      for (const item of meal.items) {
        total.calories += item.macros.calories;
        total.protein += item.macros.protein;
        total.carbs += item.macros.carbs;
        total.fat += item.macros.fat;
      }
      return total;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function subtractMacros(target: MacroEstimate, consumed: MacroEstimate): MacroEstimate {
  return {
    calories: Math.max(0, round(target.calories - consumed.calories)),
    protein: Math.max(0, round(target.protein - consumed.protein)),
    carbs: Math.max(0, round(target.carbs - consumed.carbs)),
    fat: Math.max(0, round(target.fat - consumed.fat)),
  };
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function recoveryAdjustment(recoveryEntries: RecoveryEntry[]) {
  const recent = recoveryEntries.slice(-3);
  const sleepHours = average(recent.map((entry) => entry.sleepDurationMin / 60));
  const fatigue = average(recent.map((entry) => entry.perceivedFatigue));
  const motivation = average(recent.map((entry) => entry.motivation));

  if (sleepHours > 0 && sleepHours < 6.3) return 120;
  if (fatigue >= 7 || motivation <= 4) return 120;
  return 0;
}

export function buildDailyTargets(
  profile: UserProfile,
  sessions: TrainingSession[],
  recoveryEntries: RecoveryEntry[],
  date = todayIso(),
): DailyTargets {
  const age = getAge(profile, date);
  const sexAdjustment = profile.sex === "homme" ? 5 : profile.sex === "femme" ? -161 : -78;
  const bmr =
    10 * profile.currentWeightKg + 6.25 * profile.heightCm - 5 * age + sexAdjustment;
  const activityMultiplier = {
    faible: 1.3,
    modere: 1.45,
    eleve: 1.6,
    tres_eleve: 1.75,
  }[profile.activityLevel];

  const baselineCalories = bmr * activityMultiplier;
  const goalAdjustment = {
    performance: 150,
    maintien: 0,
    perte: -Math.min(350, baselineCalories * 0.15),
    prise: 250,
  }[profile.goal];

  const todaySessions = sessions.filter((session) => session.date === date);
  const estimatedTrainingCalories = todaySessions.reduce(
    (sum, session) => sum + estimateTrainingCalories(session, profile.currentWeightKg),
    0,
  );
  const garminCalories = todaySessions.reduce(
    (sum, session) => sum + (session.garminCalories ?? 0),
    0,
  );
  const garminContribution = garminCalories ? Math.min(garminCalories * 0.55, 500) : 0;
  const estimatedContribution = estimatedTrainingCalories
    ? Math.min(estimatedTrainingCalories * 0.45, 450)
    : 0;
  const trainingCaloriesAdded = garminContribution || estimatedContribution;
  const lowEnergyFloor = bmr * 1.25;
  const recoveryCalories = recoveryAdjustment(recoveryEntries);

  const calories = Math.max(
    lowEnergyFloor,
    baselineCalories + goalAdjustment + trainingCaloriesAdded + recoveryCalories,
  );

  const protein = profile.currentWeightKg * (profile.goal === "perte" ? 1.8 : 1.65);
  const fat = profile.currentWeightKg * 0.9;
  const proteinCalories = protein * 4;
  const fatCalories = fat * 9;
  const carbs = Math.max(profile.currentWeightKg * 2.8, (calories - proteinCalories - fatCalories) / 4);

  return {
    calories: round(calories),
    protein: round(protein),
    carbs: round(carbs),
    fat: round(fat),
    baselineCalories: round(baselineCalories),
    trainingCaloriesAdded: round(trainingCaloriesAdded),
    garminCaloriesConsidered: round(garminContribution),
    safetyNote:
      "Coach 360 fournit une aide d'organisation sportive et alimentaire. En cas de malaise, douleur persistante, trouble alimentaire, perte de poids rapide ou fatigue anormale, il faut consulter un professionnel de santé.",
  };
}

export function parseRequestedFoods(text: string) {
  const normalized = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

  return Object.entries(foodDatabase)
    .filter(([, food]) =>
      food.aliases.some((alias) =>
        normalized.includes(alias.normalize("NFD").replace(/\p{Diacritic}/gu, "")),
      ),
    )
    .map(([key]) => key);
}

function inferMealType(text: string): MealType {
  const normalized = text.toLowerCase();
  if (normalized.includes("petit") || normalized.includes("matin")) return "petit_dejeuner";
  if (normalized.includes("collation") || normalized.includes("gouter") || normalized.includes("goûter")) return "collation";
  if (normalized.includes("diner") || normalized.includes("dîner") || normalized.includes("soir")) return "diner";
  if (normalized.includes("effort") || normalized.includes("course") || normalized.includes("velo")) return "pendant_effort";
  return "dejeuner";
}

function inferMode(text: string): "planifier" | "analyser" {
  const normalized = text.toLowerCase();
  return normalized.includes("j'ai mange") ||
    normalized.includes("j’ai mange") ||
    normalized.includes("j'ai mangé") ||
    normalized.includes("j’ai mangé") ||
    normalized.includes("deja mange") ||
    normalized.includes("déjà mangé") ||
    normalized.includes("analyse")
    ? "analyser"
    : "planifier";
}

function pickFirstByCategory(foodKeys: string[], category: FoodDefinition["category"]) {
  return foodKeys.find((key) => foodDatabase[key].category === category);
}

function macroFor(foodKey: string, grams: number): MacroEstimate {
  const food = foodDatabase[foodKey];
  return {
    calories: round((food.macrosPer100g.calories * grams) / 100),
    protein: round((food.macrosPer100g.protein * grams) / 100, 1),
    carbs: round((food.macrosPer100g.carbs * grams) / 100, 1),
    fat: round((food.macrosPer100g.fat * grams) / 100, 1),
  };
}

export function estimateFoodMacros(foodName: string, quantity: number): MacroEstimate {
  const matchedKey = parseRequestedFoods(foodName)[0];
  if (!matchedKey) {
    return {
      calories: round(quantity * 1.4),
      protein: round(quantity * 0.06, 1),
      carbs: round(quantity * 0.18, 1),
      fat: round(quantity * 0.04, 1),
    };
  }
  return macroFor(matchedKey, quantity);
}

function addMacros(values: MacroEstimate[]): MacroEstimate {
  return values.reduce(
    (total, current) => ({
      calories: total.calories + current.calories,
      protein: round(total.protein + current.protein, 1),
      carbs: round(total.carbs + current.carbs, 1),
      fat: round(total.fat + current.fat, 1),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

function isDemanding(session?: TrainingSession) {
  if (!session) return false;
  return (
    session.plannedDurationMin >= 75 ||
    session.plannedIntensity === "elevee" ||
    session.plannedIntensity === "tres_elevee"
  );
}

function formatEquivalent(foodKey: string, grams: number) {
  const definition = foodDatabase[foodKey];
  if (!definition.rawToCookedRatio) return undefined;
  if (definition.defaultRawOrCooked === "cru") {
    return `environ ${round(grams * definition.rawToCookedRatio)} g cuit`;
  }
  return `environ ${round(grams / definition.rawToCookedRatio)} g cru`;
}

function mealFraction(mealType: MealType) {
  return {
    petit_dejeuner: 0.24,
    dejeuner: 0.34,
    collation: 0.12,
    diner: 0.3,
    pendant_effort: 0.08,
  }[mealType];
}

function formatIntensity(intensity?: string) {
  if (!intensity) return "-";
  const labels: Record<string, string> = {
    faible: "faible",
    moderee: "modérée",
    elevee: "élevée",
    tres_elevee: "très élevée",
  };
  return labels[intensity] ?? intensity;
}

function formatSport(sport?: string) {
  if (!sport) return "-";
  const labels: Record<string, string> = {
    natation: "natation",
    velo: "vélo",
    course: "course",
    renforcement: "renforcement",
    mobilite: "mobilité",
    autre: "autre",
  };
  return labels[sport] ?? sport;
}

function buildRecommendationItems(
  foodKeys: string[],
  mealType: MealType,
  profile: UserProfile,
  todaySession?: TrainingSession,
  tomorrowSession?: TrainingSession,
) {
  const items: FoodRecommendation[] = [];
  const macros: MacroEstimate[] = [];
  const proteinFood = pickFirstByCategory(foodKeys, "protein") ?? "poulet";
  const carbFood = pickFirstByCategory(foodKeys, "carb") ?? "riz";
  const vegetableFood = pickFirstByCategory(foodKeys, "vegetable") ?? "courgettes";
  const hasFat = Boolean(pickFirstByCategory(foodKeys, "fat"));

  const carbBoost = isDemanding(todaySession) ? 15 : isDemanding(tomorrowSession) ? 10 : 0;
  const goalReduction = profile.goal === "perte" && !isDemanding(todaySession) ? 10 : 0;
  const proteinCookedGrams = profile.currentWeightKg >= 80 ? 170 : 150;
  const carbRawGrams = Math.max(50, 75 + carbBoost - goalReduction);
  const vegetableGrams = mealType === "collation" ? 120 : 250;

  items.push({
    food: foodDatabase[proteinFood].aliases[0],
    quantity: `${proteinCookedGrams} g`,
    rawOrCooked: foodDatabase[proteinFood].defaultRawOrCooked,
    equivalent: formatEquivalent(proteinFood, proteinCookedGrams),
    reason: "apport protéique principal pour soutenir la récupération musculaire",
  });
  macros.push(macroFor(proteinFood, proteinCookedGrams));

  items.push({
    food: foodDatabase[carbFood].aliases[0],
    quantity: `${carbRawGrams} g`,
    rawOrCooked: foodDatabase[carbFood].defaultRawOrCooked,
    equivalent: formatEquivalent(carbFood, carbRawGrams),
    reason: "réserve de glucides ajustée à la charge d'entraînement",
  });
  macros.push(macroFor(carbFood, carbRawGrams));

  items.push({
    food: foodDatabase[vegetableFood].aliases[0],
    quantity: `${vegetableGrams} g`,
    rawOrCooked: foodDatabase[vegetableFood].defaultRawOrCooked,
    equivalent: formatEquivalent(vegetableFood, vegetableGrams),
    reason: "volume alimentaire, fibres, potassium et micronutriments",
  });
  macros.push(macroFor(vegetableFood, vegetableGrams));

  if (!hasFat && mealType !== "pendant_effort") {
    items.push({
      food: "huile d'olive",
      quantity: "10 g",
      rawOrCooked: "sans_objet",
      reason: "matière grasse mesurée pour l'énergie et la satiété",
    });
    macros.push(macroFor("huile_olive", 10));
  }

  return { items, macros: addMacros(macros) };
}

function buildAdditions(
  mealType: MealType,
  todaySession?: TrainingSession,
  tomorrowSession?: TrainingSession,
) {
  const additions: FoodRecommendation[] = [];

  if (mealType !== "pendant_effort") {
    additions.push({
      food: isDemanding(todaySession) ? "banane" : "pomme",
      quantity: isDemanding(todaySession) ? "1 piece moyenne, environ 120 g" : "1 piece, environ 150 g",
      rawOrCooked: "sans_objet",
      reason: "complement simple en glucides et micronutriments",
    });
  }

  if (mealType === "dejeuner" || mealType === "diner") {
    additions.push({
      food: "yaourt nature ou skyr",
      quantity: "150 g",
      rawOrCooked: "sans_objet",
      reason: "complète les protéines sans alourdir le repas",
    });
  }

  if (isDemanding(tomorrowSession) && mealType === "diner") {
    additions.push({
      food: "pain",
      quantity: "30 à 40 g",
      rawOrCooked: "sans_objet",
      reason: "petit appoint glucidique avant une séance exigeante demain",
    });
  }

  return additions;
}

function additionMacros(additions: FoodRecommendation[]) {
  return addMacros(
    additions.map((addition) => {
      if (addition.food.includes("banane")) return macroFor("banane", 120);
      if (addition.food.includes("pomme")) return macroFor("pomme", 150);
      if (addition.food.includes("yaourt") || addition.food.includes("skyr")) return macroFor("yaourt", 150);
      if (addition.food.includes("pain")) return macroFor("pain", 35);
      return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    }),
  );
}

export function createNutritionRecommendation(
  message: string,
  state: AppState,
  date = todayIso(),
): NutritionRecommendation {
  const mealType = inferMealType(message);
  const mode = inferMode(message);
  const requestedFoods = parseRequestedFoods(message);
  const todaySession = state.trainingSessions.find((session) => session.date === date);
  const tomorrow = new Date(date);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = tomorrow.toISOString().slice(0, 10);
  const tomorrowSession = state.trainingSessions.find((session) => session.date === tomorrowIso);
  const targets = buildDailyTargets(state.profile, state.trainingSessions, state.recoveryEntries, date);
  const consumedToday = summarizeMealMacros(state.meals.filter((meal) => meal.date === date));

  const { items, macros } = buildRecommendationItems(
    requestedFoods,
    mealType,
    state.profile,
    todaySession,
    tomorrowSession,
  );
  const additions = buildAdditions(mealType, todaySession, tomorrowSession);
  const estimatedMacros = addMacros([macros, additionMacros(additions)]);
  const adjustedConsumed =
    mode === "analyser" ? addMacros([consumedToday, estimatedMacros]) : addMacros([consumedToday]);
  const remainingToday = subtractMacros(targets, adjustedConsumed);

  const trainingText = todaySession
    ? `${formatSport(todaySession.sport)}, ${todaySession.sessionType}, ${todaySession.plannedDurationMin} min, intensité ${formatIntensity(todaySession.plannedIntensity)}`
    : "pas de séance renseignée";
  const tomorrowText = tomorrowSession
    ? `${formatSport(tomorrowSession.sport)}, ${tomorrowSession.sessionType}, ${tomorrowSession.plannedDurationMin} min, intensité ${formatIntensity(tomorrowSession.plannedIntensity)}`
    : "pas de séance renseignée";

  return {
    mode,
    title: mode === "analyser" ? "Analyse du repas et ajustement du suivant" : "Assiette recommandée",
    context: `Objectif ${state.profile.goal}, ${round(state.profile.currentWeightKg, 1)} kg, aujourd'hui: ${trainingText}. Demain: ${tomorrowText}.`,
    items,
    additions,
    adaptationToday: isDemanding(todaySession)
      ? "La séance du jour justifie une portion de féculent un peu plus haute et une collation glucidique simple si elle est proche du repas."
      : "La séance du jour ne demande pas de compensation massive; garder une assiette complète et surveiller les sensations de faim.",
    adaptationTomorrow: isDemanding(tomorrowSession)
      ? "Comme la séance de demain est exigeante, conserver des glucides au dîner et éviter un déficit marqué ce soir."
      : "Demain ne semble pas nécessiter de surcharge glucidique; rester proche du plan de référence suffit.",
    estimatedMacros,
    remainingToday,
    alternatives: [
      "Remplacer le riz par des pâtes: viser 75 à 85 g crus selon la faim.",
      "Remplacer le poulet par du tofu: viser 220 g et garder le yaourt si besoin de protéines.",
      "Remplacer les courgettes par brocoli ou haricots verts: garder 200 à 300 g cuits.",
    ],
    safety: [
      targets.safetyNote,
      "Les tendances sur 3 à 7 jours comptent plus qu'une seule mesure de poids, VFC ou fatigue.",
      "Les calories Garmin sont utilisées comme repère partiel, pas comme montant à remanger automatiquement.",
    ],
  };
}

export function formatMealType(mealType: MealType) {
  return {
    petit_dejeuner: "Petit-déjeuner",
    dejeuner: "Déjeuner",
    collation: "Collation",
    diner: "Dîner",
    pendant_effort: "Pendant l'effort",
  }[mealType];
}

export function mealTargetCalories(targets: DailyTargets, mealType: MealType) {
  return round(targets.calories * mealFraction(mealType));
}
