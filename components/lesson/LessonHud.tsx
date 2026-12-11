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
  const running = useSim((state) => state.running);
  const mode = useSim((state) => state.mode);
  const events = useSim((state) => state.events);
  const reset = useSim((state) => state.reset);
  const [showReport, setShowReport] = useState(false);

  const lapComplete = events.at(-1)?.type === "lap_complete" && mode === "practice";

  function again() {
    setShowReport(false);
    reset();
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden font-sans">
      {!running && <StartScreen />}
      {running && mode === "learn" && (
        <>
          <CoachCard />
          <KeyLegend />
        </>
      )}
      {running && mode === "practice" && <PracticeBar onFinish={() => setShowReport(true)} />}
      {(showReport || lapComplete) && <ReportCard onAgain={again} />}
    </div>
  );
}

export default LessonHud;
