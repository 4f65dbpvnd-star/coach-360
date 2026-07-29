import OpenAI from "openai";
import { z } from "zod";
import { demoState } from "@/lib/demo-data";
import { createNutritionRecommendation } from "@/lib/nutrition";
import type { AppState, NutritionRecommendation } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 15;

const requestSchema = z.object({
  message: z.string().min(2),
  state: z.custom<AppState>().optional(),
  date: z.string().optional(),
});

function parseOpenAiRecommendation(
  content: string | null,
  fallback: NutritionRecommendation,
): NutritionRecommendation {
  if (!content) return fallback;
  try {
    return { ...fallback, ...JSON.parse(content) };
  } catch {
    return fallback;
  }
}

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json(
      { error: "Demande nutrition invalide" },
      { status: 400 },
    );
  }

  const body = parsed.data;
  const state = body.state ?? demoState;
  const fallback = createNutritionRecommendation(body.message, state, body.date);

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({
      source: "moteur-local",
      recommendation: fallback,
    });
  }

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      maxRetries: 0,
      timeout: 8000,
    });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_NUTRITION_MODEL ?? "gpt-4o-mini",
      response_format: { type: "json_object" },
      max_tokens: 1200,
      messages: [
        {
          role: "system",
          content:
            "Tu es Coach 360, un assistant d'organisation sportive et alimentaire pour triathlète amateur. Tu n'es pas médecin, ni diététicien diplômé. Réponds en français, avec des quantités concrètes, en distinguant toujours poids cru et cuit. Évite les déficits agressifs, ne compense pas 100 % des calories Garmin, et signale les situations qui nécessitent un professionnel de santé. Retourne uniquement un JSON compatible avec le brouillon fourni.",
        },
        {
          role: "user",
          content: JSON.stringify({
            demande: body.message,
            contexte_application: state,
            brouillon_local_a_ameliorer: fallback,
          }),
        },
      ],
      temperature: 0.2,
    });

    const recommendation = parseOpenAiRecommendation(
      completion.choices[0]?.message.content ?? null,
      fallback,
    );

    return Response.json({
      source: "openai",
      recommendation,
    });
  } catch (error) {
    return Response.json({
      source: "moteur-local-apres-erreur-openai",
      recommendation: fallback,
      warning: error instanceof Error ? error.message : "Erreur OpenAI inconnue",
    });
  }
}
