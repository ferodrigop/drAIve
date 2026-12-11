"use client";

import { useState } from "react";
import { CoachCard } from "@/components/lesson/CoachCard";
import { KeyLegend } from "@/components/lesson/KeyLegend";
import { PracticeBar } from "@/components/lesson/PracticeBar";
import { ReportCard } from "@/components/lesson/ReportCard";
import { StartScreen } from "@/components/lesson/StartScreen";
import { useSim } from "@/lib/sim/state";

/** Full-screen teaching layer. It deliberately reads only the shared simulation store. */
export function LessonHud() {
  const mode = useSim((state) => state.mode);
  const events = useSim((state) => state.events);
  const reset = useSim((state) => state.reset);
  const [started, setStarted] = useState(false);
  const [showStartScreen, setShowStartScreen] = useState(true);
  const [showReport, setShowReport] = useState(false);

  const lapComplete = events.at(-1)?.type === "lap_complete" && mode === "practice";

  function again() {
    setShowReport(false);
    reset();
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden font-sans">
      {started && (
        <button
          type="button"
          onClick={() => setShowStartScreen(true)}
          className="pointer-events-auto absolute left-1/2 top-3 -translate-x-1/2 rounded-full border border-white/20 bg-slate-950/85 px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur transition hover:bg-slate-800"
        >
          ↺ Modo
        </button>
      )}
      {showStartScreen && (
        <StartScreen
          onStart={() => {
            setStarted(true);
            setShowStartScreen(false);
          }}
        />
      )}
      {started && mode === "learn" && (
        <>
          <CoachCard />
          <KeyLegend />
        </>
      )}
      {started && mode === "practice" && <PracticeBar onFinish={() => setShowReport(true)} />}
      {(showReport || lapComplete) && <ReportCard onAgain={again} />}
    </div>
  );
}

export default LessonHud;
