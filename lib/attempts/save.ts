import { createClient } from "@/lib/supabase/client";

export type AttemptResult = {
  nickname: string; mode: "learn" | "practice"; score: number;
  signals_ok: number; signals_missed: number; speeding: number; lane_departures: number;
  stops_ok: number; stops_missed: number; duration_s: number; lang: "es" | "en";
};

export async function saveAttempt(r: AttemptResult) {
  const { error } = await createClient().from("attempts").insert(r);
  if (error) throw error;
}
