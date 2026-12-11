"use client";

import { VoiceCopilot } from "@/components/voice/VoiceCopilot";
import { useMemo } from "react";
import { text } from "@/lib/i18n/strings";
import { getCoachGuidance } from "@/lib/lesson/guidance";
import { useSim, type Lang, type SimEvent } from "@/lib/sim/state";

function feedbackFor(event: SimEvent | undefined, lang: Lang) {
  if (!event) return undefined;
  switch (event.type) {
    case "turn":
      return event.signal === event.direction
        ? `✅ ${text(lang, "eventTurnOk")}`
        : `⚠️ ${text(lang, "eventTurnMissed")}`;
    case "speeding":
      return `⚠️ ${text(lang, "eventSpeeding")}`;
    case "lane_departure":
      return `⚠️ ${text(lang, "eventLane")}`;
    case "stop_sign":
      return event.stopped ? `✅ ${text(lang, "eventStopOk")}` : `⚠️ ${text(lang, "eventStopMissed")}`;
    case "red_light":
      return event.ran ? `⚠️ ${text(lang, "eventRed")}` : `✅ ${text(lang, "eventStopOk")}`;
    case "lap_complete":
      return `✅ ${text(lang, "eventComplete")}`;
    case "too_slow":
      return `⚠️ ${text(lang, "speedLimit", { limit: event.minKmh })}`;
  }
}

export function CoachCard() {
  const lang = useSim((state) => state.lang);
  const position = useSim((state) => state.position);
  const heading = useSim((state) => state.heading);
  const speedKmh = useSim((state) => state.speedKmh);
  const laneOffset = useSim((state) => state.laneOffset);
  const lightState = useSim((state) => state.lightState);
  const events = useSim((state) => state.events);
  const recentFeedback = useMemo(() => feedbackFor(events.at(-1), lang), [events, lang]);
  const guidance = useMemo(
    () => getCoachGuidance({ position, heading, speedKmh, laneOffset, lightState, lang }),
    [position, heading, speedKmh, laneOffset, lightState, lang],
  );
  const instruction = guidance.instruction;
  const spokenText = recentFeedback ?? instruction;

  return (
    <aside className="pointer-events-none absolute left-1/2 top-14 w-[min(calc(100%-2rem),24rem)] -translate-x-1/2 rounded-2xl border border-white/20 bg-slate-950/85 p-4 text-white shadow-xl backdrop-blur sm:top-16">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-lime-300">{text(lang, "coach")}</p>
      <p className="mt-2 flex items-center gap-2 text-sm font-medium leading-5"><span aria-hidden="true" className="text-xl leading-none">{guidance.icon}</span><span>{spokenText}</span></p>
      <div className="pointer-events-auto mt-2"><VoiceCopilot text={spokenText} lang={lang} /></div>
      {recentFeedback && <p className="mt-2 text-xs text-slate-300">{instruction}</p>}
    </aside>
  );
}
