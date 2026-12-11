// Shared simulator state: the contract between the 3D sim (writes) and the lesson/HUD (reads).
// Owned by the coordinator. Builders: import, don't redefine.
import { create } from "zustand";

export type CameraMode = "chase" | "driver" | "top" | "orbit";
export type Signal = "off" | "left" | "right";
export type LessonMode = "learn" | "practice"; // Aprender (guided) | Práctica (scored)
export type Lang = "es" | "en";

export type Controls = { throttle: number; brake: number; steer: number }; // throttle/brake 0..1, steer -1(left)..1(right)

export type SimEvent =
  | { type: "turn"; direction: "left" | "right"; signal: Signal; at: number }
  | { type: "speeding"; speedKmh: number; limitKmh: number; at: number }
  | { type: "too_slow"; speedKmh: number; minKmh: number; at: number }
  | { type: "lane_departure"; at: number }
  | { type: "stop_sign"; stopped: boolean; at: number }
  | { type: "red_light"; ran: boolean; at: number }
  | { type: "lap_complete"; at: number };

export type SimState = {
  // written by the sim
  speedKmh: number;
  position: [number, number, number];
  heading: number; // radians
  laneOffset: number; // meters from center of right lane; |x| > 1.5 = out of lane
  segment: { id: string; minKmh: number; maxKmh: number; upcoming?: "turn_left" | "turn_right" | "stop" | "light" };
  distanceToNext: number; // meters to the next upcoming maneuver
  lightState: "green" | "yellow" | "red";
  night: boolean;
  events: SimEvent[];
  // written by controls (keyboard + touch)
  controls: Controls;
  signal: Signal;
  camera: CameraMode;
  // written by the lesson/UI
  mode: LessonMode;
  lang: Lang;
  running: boolean;
  // actions
  set: (p: Partial<SimState>) => void;
  pushEvent: (e: SimEvent) => void;
  reset: () => void;
};

const initial = {
  speedKmh: 0,
  position: [0, 0, 0] as [number, number, number],
  heading: 0,
  laneOffset: 0,
  segment: { id: "start", minKmh: 20, maxKmh: 50 },
  distanceToNext: 0,
  lightState: "green" as const,
  night: false,
  events: [] as SimEvent[],
  controls: { throttle: 0, brake: 0, steer: 0 },
  signal: "off" as Signal,
  camera: "chase" as CameraMode,
  mode: "learn" as LessonMode,
  lang: "es" as Lang,
  running: false,
};

export const useSim = create<SimState>((set) => ({
  ...initial,
  set: (p) => set(p),
  pushEvent: (e) => set((s) => ({ events: [...s.events, e] })),
  reset: () => set({ ...initial }),
}));
