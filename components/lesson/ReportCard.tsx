"use client";

import { useState } from "react";
import { saveAttempt } from "@/lib/attempts/save";
import { scoreEvents } from "@/lib/lesson/score";
import { text } from "@/lib/i18n/strings";
import { useSim } from "@/lib/sim/state";

export function ReportCard({ onAgain }: { onAgain: () => void }) {
  const lang = useSim((state) => state.lang);
  const events = useSim((state) => state.events);
  const report = scoreEvents(events);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function save() {
    setStatus("saving");
    try {
      await saveAttempt({
        nickname: window.sessionStorage.getItem("draive-nickname") || "Driver",
        mode: "practice",
        score: report.score,
        signals_ok: report.signalsOk,
        signals_missed: report.signalsMissed,
        speeding: report.speeding,
        lane_departures: report.laneDepartures,
        stops_ok: report.stopsOk,
        stops_missed: report.stopsMissed,
        duration_s: report.durationS,
        lang,
      });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  const rows = [
    [text(lang, "signalsOk"), report.signalsOk],
    [text(lang, "signalsMissed"), report.signalsMissed],
    [text(lang, "speeding"), report.speeding],
    [text(lang, "laneDepartures"), report.laneDepartures],
    [text(lang, "stopsOk"), report.stopsOk],
    [text(lang, "stopsMissed"), report.stopsMissed],
    [text(lang, "time"), `${report.durationS}${text(lang, "seconds")}`],
  ] as const;

  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-slate-950/70 p-5 backdrop-blur-sm">
      <section className="w-full max-w-md rounded-3xl border border-white/15 bg-slate-900 p-6 text-white shadow-2xl sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-lime-300">{text(lang, "practice")}</p>
        <h2 className="mt-2 text-2xl font-black">{text(lang, "reportTitle")}</h2>
        <p className="mt-1 text-sm text-slate-300">{text(lang, "reportSubtitle")}</p>
        <div className="my-5 flex items-end justify-between rounded-2xl bg-lime-300 p-4 text-slate-950">
          <span className="font-bold">{text(lang, "score")}</span>
          <strong className="text-5xl leading-none">{report.score}</strong>
        </div>
        <dl className="space-y-2 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between border-b border-white/10 pb-2">
              <dt className="text-slate-300">{label}</dt>
              <dd className="font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        {status === "saved" && <p className="mt-4 text-sm font-medium text-lime-300">{text(lang, "saved")}</p>}
        {status === "error" && <p className="mt-4 text-sm font-medium text-rose-300">{text(lang, "saveError")}</p>}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={save}
            disabled={status === "saving" || status === "saved"}
            className="rounded-xl bg-lime-300 px-4 py-3 font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {status === "saving" ? text(lang, "saving") : status === "saved" ? text(lang, "saved") : text(lang, "save")}
          </button>
          <button type="button" onClick={onAgain} className="rounded-xl border border-white/20 px-4 py-3 font-bold hover:bg-white/10">
            {text(lang, "again")}
          </button>
        </div>
      </section>
    </div>
  );
}
