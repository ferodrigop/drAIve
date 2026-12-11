"use client";

import { useState } from "react";
import { text } from "@/lib/i18n/strings";
import { useSim } from "@/lib/sim/state";

export function KeyLegend() {
  const lang = useSim((state) => state.lang);
  const [expanded, setExpanded] = useState(false);
  const keys = [
    ["W / S", text(lang, "accelerate")],
    ["A / D", text(lang, "steer")],
    ["Q / E", text(lang, "signals")],
    ["C", text(lang, "camera")],
  ] as const;

  return (
    <div className="pointer-events-none absolute left-4 top-32 text-xs text-white sm:top-36">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-label={text(lang, "controls")}
        className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-slate-950/85 font-black shadow-lg backdrop-blur transition hover:bg-slate-800"
      >
        ?
      </button>
      {expanded && (
        <div className="mt-2 rounded-2xl border border-white/15 bg-slate-950/80 p-3 shadow-lg backdrop-blur">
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
      )}
    </div>
  );
}
