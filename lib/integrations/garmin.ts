import type { TrainingSession } from "@/lib/types";

export type GarminImportedActivity = {
  provider: "garmin";
  providerActivityId: string;
  startDate: string;
  sport: string;
  durationMin: number;
  calories?: number;
  rawPayload: unknown;
};

export function mapGarminActivityToTrainingSession(
  activity: GarminImportedActivity,
): Omit<TrainingSession, "id"> {
  return {
    date: activity.startDate,
    sport: activity.sport === "cycling" ? "velo" : activity.sport === "running" ? "course" : "autre",
    sessionType: "Import Garmin a qualifier",
    plannedDurationMin: activity.durationMin,
    plannedIntensity: "moderee",
    completedDurationMin: activity.durationMin,
    completedIntensity: "moderee",
    garminCalories: activity.calories,
    externalSource: "garmin_future",
    externalActivityId: activity.providerActivityId,
    comment: "Import prepare pour une integration Garmin ulterieure.",
  };
}
