"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Attempt = { id: string; nickname: string; score: number; duration_s: number; created_at: string; mode: "learn" | "practice" };

function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`;
}

export function Leaderboard() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    async function loadAttempts() {
      const { data } = await supabase.from("attempts").select("id, nickname, score, duration_s, created_at, mode").eq("mode", "practice").order("score", { ascending: false }).order("created_at", { ascending: true }).limit(10);
      if (active) { setAttempts((data ?? []) as Attempt[]); setLoading(false); }
    }
    void loadAttempts();
    const channel = supabase.channel("landing-leaderboard").on("postgres_changes", { event: "INSERT", schema: "public", table: "attempts" }, (payload) => {
      const attempt = payload.new as Attempt;
      if (attempt.mode !== "practice") return;
      setAttempts((current) => [...current, attempt].sort((a, b) => b.score - a.score || new Date(a.created_at).getTime() - new Date(b.created_at).getTime()).slice(0, 10));
    }).subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, []);

  return (
    <section aria-labelledby="leaderboard-title" className="border border-[#eee8d5]/15 bg-[#20231d] p-5 sm:p-7">
      <div className="flex items-end justify-between gap-4 border-b border-[#eee8d5]/15 pb-5"><div><p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#f6c12e]">Práctica</p><h2 id="leaderboard-title" className="mt-2 text-3xl font-black tracking-[-.05em]">Leaderboard</h2></div><span className="border border-[#eee8d5]/20 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#8f9582]">Top 10</span></div>
      <div className="mt-6 overflow-hidden border border-[#eee8d5]/10">
        <div className="grid grid-cols-[2rem_1fr_auto_auto] gap-3 bg-[#2a2e26] px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-wider text-[#8f9582]"><span>#</span><span>Conductor</span><span>Tiempo</span><span>Puntos</span></div>
        {loading ? <p className="px-4 py-8 text-sm text-[#8f9582]">Cargando rutas destacadas…</p> : attempts.length === 0 ? <p className="px-4 py-8 text-sm leading-6 text-[#8f9582]">Todavía no hay prácticas. Sé la primera persona en aparecer aquí.</p> : <ol>{attempts.map((attempt, index) => <li key={attempt.id} className="grid grid-cols-[2rem_1fr_auto_auto] items-center gap-3 border-t border-[#eee8d5]/10 px-4 py-4 text-sm"><span className={`font-mono font-black ${index === 0 ? "text-[#f6c12e]" : "text-[#8f9582]"}`}>{String(index + 1).padStart(2, "0")}</span><span className="min-w-0 truncate font-bold text-[#e9e6da]">{attempt.nickname || "Anónimo"}</span><span className="font-mono text-xs text-[#8f9582]">{formatDuration(attempt.duration_s ?? 0)}</span><span className="font-black text-[#f4f0e4]">{attempt.score}</span></li>)}</ol>}
      </div>
    </section>
  );
}
