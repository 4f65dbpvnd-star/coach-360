export type Sex = "femme" | "homme" | "autre";

export type Goal = "performance" | "maintien" | "perte" | "prise";

export type ActivityLevel = "faible" | "modere" | "eleve" | "tres_eleve";

export type Sport =
  | "natation"
  | "velo"
  | "course"
  | "renforcement"
  | "mobilite"
  | "autre";

export type Intensity = "faible" | "moderee" | "elevee" | "tres_elevee";

export type MealType =
  | "petit_dejeuner"
  | "dejeuner"
  | "collation"
  | "diner"
  | "pendant_effort";

export type RawOrCooked = "cru" | "cuit" | "sans_objet";

export type HrvStatus = "basse" | "stable" | "haute" | "inconnue";

export type MacroEstimate = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type UserProfile = {
  firstName: string;
  birthDate: string;
  sex: Sex;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  goal: Goal;
  sports: Sport[];
  activityLevel: ActivityLevel;
  foodPreferences: string[];
  foodExclusions: string[];
  usualMealsPerDay: number;
  referenceNutritionPlan: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    notes: string;
  };
};

export type TrainingSession = {
  id: string;
  date: string;
  sport: Sport;
  sessionType: string;
  plannedDurationMin: number;
  plannedIntensity: Intensity;
  completedDurationMin?: number;
  completedIntensity?: Intensity;
  garminCalories?: number;
  feelingAfter?: number;
  comment?: string;
  externalSource?: "manual" | "garmin_future";
  externalActivityId?: string;
};

export type RecoveryEntry = {
  id: string;
  date: string;
  sleepDurationMin: number;
  sleepScore: number;
  restingHr: number;
  hrvMs?: number;
  hrvStatus: HrvStatus;
  bodyBattery: number;
  stressLevel: number;
  weightKg: number;
  perceivedFatigue: number;
  soreness: string;
  motivation: number;
};

export type MealItem = {
  id: string;
  foodName: string;
  quantity: number;
  unit: "g" | "ml" | "portion";
  rawOrCooked: RawOrCooked;
  macros: MacroEstimate;
};

export type MealEntry = {
  id: string;
  date: string;
  mealType: MealType;
  title: string;
  items: MealItem[];
  photoPreviewUrl?: string;
  isFavorite?: boolean;
  comment?: string;
};

export type FavoriteMeal = {
  id: string;
  name: string;
  mealType: MealType;
  items: Omit<MealItem, "id">[];
};

export type AppState = {
  profile: UserProfile;
  trainingSessions: TrainingSession[];
  recoveryEntries: RecoveryEntry[];
  meals: MealEntry[];
  favoriteMeals: FavoriteMeal[];
};

export type DailyTargets = MacroEstimate & {
  baselineCalories: number;
  trainingCaloriesAdded: number;
  garminCaloriesConsidered: number;
  safetyNote: string;
};

export type FoodRecommendation = {
  food: string;
  quantity: string;
  rawOrCooked: RawOrCooked;
  equivalent?: string;
  reason: string;
};

export type NutritionRecommendation = {
  mode: "planifier" | "analyser";
  title: string;
  context: string;
  items: FoodRecommendation[];
  additions: FoodRecommendation[];
  adaptationToday: string;
  adaptationTomorrow: string;
  estimatedMacros: MacroEstimate;
  remainingToday: MacroEstimate;
  alternatives: string[];
  safety: string[];
};

export type WeeklyReport = {
  title: string;
  trainingSummary: string;
  weightTrend: string;
  recoveryQuality: string;
  nutritionSummary: string;
  underFueledSessions: string[];
  fatigueSignals: string[];
  recommendations: string[];
};
