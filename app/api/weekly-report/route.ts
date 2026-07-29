import { z } from "zod";
import { demoState } from "@/lib/demo-data";
import { generateWeeklyReport } from "@/lib/weekly-report";
import type { AppState } from "@/lib/types";

const requestSchema = z.object({
  state: z.custom<AppState>().optional(),
  weekStart: z.string().optional(),
});

export async function POST(request: Request) {
  const body = requestSchema.parse(await request.json());
  const state = body.state ?? demoState;

  return Response.json({
    report: generateWeeklyReport(state, body.weekStart),
  });
}
