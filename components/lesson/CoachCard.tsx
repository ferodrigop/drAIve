"use client";

import { VoiceCopilot } from "@/components/voice/VoiceCopilot";
import { useMemo } from "react";
import { text } from "@/lib/i18n/strings";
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
  const segment = useSim((state) => state.segment);
  const distance = useSim((state) => state.distanceToNext);
  const events = useSim((state) => state.events);
  const recentFeedback = useMemo(() => feedbackFor(events.at(-1), lang), [events, lang]);
  const upcoming = segment.upcoming;
  const roundedDistance = Math.max(0, Math.round(distance / 5) * 5);
  const turnInstruction = (key: "turnRight" | "turnLeft") => {
    const message = text(lang, key, { distance: roundedDistance });
    if (distance < 5) return message.replace(lang === "es" ? "En 0 m" : "In 0 m", lang === "es" ? "Ahora" : "Now");
    return message;
  };

  let instruction = text(lang, "speedLimit", { limit: segment.maxKmh });
  if (upcoming === "turn_right") instruction = turnInstruction("turnRight");
  if (upcoming === "turn_left") instruction = turnInstruction("turnLeft");
  if (upcoming === "stop") instruction = text(lang, "stopAhead");
  if (upcoming === "light") instruction = text(lang, "lightAhead");

  return (
    <aside className="pointer-events-none absolute left-1/2 top-14 w-[min(calc(100%-2rem),24rem)] -translate-x-1/2 rounded-2xl border border-white/20 bg-slate-950/85 p-4 text-white shadow-xl backdrop-blur sm:top-16">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-lime-300">{text(lang, "coach")}</p>
      <p className="mt-2 text-sm font-medium leading-5">{recentFeedback ?? instruction}</p>
      <div className="pointer-events-auto mt-2"><VoiceCopilot text={recentFeedback ?? instruction} lang={lang} /></div>
      {recentFeedback && <p className="mt-2 text-xs text-slate-300">{instruction}</p>}
    </aside>
  );
}
