"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Attempt = {
  id: string;
  nickname: string;
  score: number;
  duration_s: number;
  created_at: string;
  mode: "learn" | "practice";
};

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}:${remaining.toString().padStart(2, "0")}`;
}

export function Leaderboard() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function loadAttempts() {
      const { data } = await supabase
        .from("attempts")
        .select("id, nickname, score, duration_s, created_at, mode")
        .eq("mode", "practice")
        .order("score", { ascending: false })
        .order("created_at", { ascending: true })
        .limit(10);

      if (active) {
        setAttempts((data ?? []) as Attempt[]);
        setLoading(false);
      }
    }

    void loadAttempts();

    const channel = supabase
      .channel("landing-leaderboard")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "attempts" }, (payload) => {
        const attempt = payload.new as Attempt;
        if (attempt.mode !== "practice") return;

        setAttempts((current) =>
          [...current, attempt]
            .sort((a, b) => b.score - a.score || new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
            .slice(0, 10),
        );
      })
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <section aria-labelledby="leaderboard-title" className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/15 backdrop-blur sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[.18em] text-cyan-300">Práctica</p>
          <h2 id="leaderboard-title" className="mt-1 text-2xl font-black tracking-tight">Leaderboard</h2>
        </div>
        <span className="rounded-full bg-cyan-300/10 px-3 py-1.5 text-xs font-bold text-cyan-200">Top 10</span>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/8">
        <div className="grid grid-cols-[2.5rem_1fr_auto_auto] gap-3 bg-white/[.045] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span>#</span><span>Conductor</span><span>Tiempo</span><span>Puntos</span>
        </div>
        {loading ? (
          <p className="px-4 py-8 text-sm text-slate-400">Cargando rutas destacadas…</p>
        ) : attempts.length === 0 ? (
          <p className="px-4 py-8 text-sm leading-6 text-slate-400">Todavía no hay prácticas. Sé la primera persona en aparecer aquí.</p>
        ) : (
          <ol>
            {attempts.map((attempt, index) => (
              <li key={attempt.id} className="grid grid-cols-[2.5rem_1fr_auto_auto] items-center gap-3 border-t border-white/8 px-4 py-3.5 text-sm">
                <span className="font-black text-cyan-300">{index + 1}</span>
                <span className="min-w-0 truncate font-semibold text-slate-100">{attempt.nickname || "Anónimo"}</span>
                <span className="text-slate-400">{formatDuration(attempt.duration_s ?? 0)}</span>
                <span className="font-black text-white">{attempt.score}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
