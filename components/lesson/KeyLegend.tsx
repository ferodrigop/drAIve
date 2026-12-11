"use client";

import { text } from "@/lib/i18n/strings";
import { useSim } from "@/lib/sim/state";

export function KeyLegend() {
  const lang = useSim((state) => state.lang);
  const keys = [
    ["W / S", text(lang, "accelerate")],
    ["A / D", text(lang, "steer")],
    ["Q / E", text(lang, "signals")],
    ["C", text(lang, "camera")],
  ] as const;

  return (
    <div className="pointer-events-none absolute bottom-4 left-4 rounded-2xl border border-white/15 bg-slate-950/80 p-3 text-xs text-white shadow-lg backdrop-blur sm:bottom-6 sm:left-6">
      <p className="mb-2 font-black uppercase tracking-wider text-slate-300">{text(lang, "controls")}</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {keys.map(([key, label]) => (
          <div key={key} className="flex items-center gap-2">
            <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono font-bold">{key}</kbd>
            <span className="text-slate-300">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
