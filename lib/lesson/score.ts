import type { SimEvent } from "@/lib/sim/state";

export type LessonScore = {
  score: number;
  signalsOk: number;
  signalsMissed: number;
  speeding: number;
  laneDepartures: number;
  stopsOk: number;
  stopsMissed: number;
  durationS: number;
};

export function scoreEvents(events: SimEvent[]): LessonScore {
  const result: LessonScore = {
    score: 100,
    signalsOk: 0,
    signalsMissed: 0,
    speeding: 0,
    laneDepartures: 0,
    stopsOk: 0,
    stopsMissed: 0,
    durationS: 0,
  };

  for (const event of events) {
    if (event.type === "turn") {
      if (event.signal === event.direction) result.signalsOk += 1;
      else result.signalsMissed += 1;
    }
    if (event.type === "speeding") result.speeding += 1;
    if (event.type === "lane_departure") result.laneDepartures += 1;
    if (event.type === "stop_sign") {
      if (event.stopped) result.stopsOk += 1;
      else result.stopsMissed += 1;
    }
    if (event.type === "red_light" && event.ran) result.stopsMissed += 1;
  }

  const complete = [...events].reverse().find((event) => event.type === "lap_complete");
  const lastEvent = events.at(-1);
  result.durationS = Math.max(0, Math.round((complete ?? lastEvent)?.at ?? 0));
  result.score = Math.max(
    0,
    100 - result.signalsMissed * 12 - result.speeding * 8 - result.laneDepartures * 6 - result.stopsMissed * 15,
  );
  return result;
}
