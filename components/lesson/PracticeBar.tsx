"use client";

import { scoreEvents } from "@/lib/lesson/score";
import { text } from "@/lib/i18n/strings";
import { useSim } from "@/lib/sim/state";

export function PracticeBar({ onFinish }: { onFinish: () => void }) {
  const lang = useSim((state) => state.lang);
  const events = useSim((state) => state.events);
  const score = scoreEvents(events).score;

  return (
    <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
      <div className="rounded-2xl border border-white/20 bg-slate-950/85 px-4 py-3 text-white shadow-xl backdrop-blur">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-300">{text(lang, "score")}</p>
        <p className="text-3xl font-black text-lime-300">{score}</p>
      </div>
      <button
        type="button"
        onClick={onFinish}
        className="pointer-events-auto rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-950 shadow-xl transition hover:bg-lime-200"
      >
        {text(lang, "finish")}
      </button>
    </div>
  );
}
