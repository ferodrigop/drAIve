"use client";

import { useEffect, useRef, useState } from "react";
import { type Signal, useSim } from "@/lib/sim/state";

export type ScenarioStep = {
  id: string;
  caption: string;
  detail?: string;
  waitFor?: { key: string; prompt: string };
};

export type Scenario = {
  id: string;
  title: string;
  summary: string;
  emoji: string;
  color: string;
  steps: ScenarioStep[];
};

type Waypoint = { x: number; z: number; corner?: boolean };
type PathInfo = {
  nearest: number;
  target: number;
  distanceToCorner: number;
  nextCornerStart: number;
  nextCornerEnd: number;
};
type Route = { waypoints: Waypoint[]; pathLengths: number[]; totalLength: number };
type ScenarioRuntime = {
  stageElapsed: number;
  promptDismissed: boolean;
  targetCornerStart: number;
  targetCornerEnd: number;
  rightCornerPassed: boolean;
  stopTriggered: boolean;
  stopWaitingSince: number | null;
  stopCompleted: boolean;
  stopPassed: boolean;
  lightTriggered: boolean;
  lightWaiting: boolean;
  lightCompleted: boolean;
};

const ZERO_CONTROLS = { throttle: 0, brake: 0, steer: 0 } as const;

// The car starts at the top lane and travels clockwise.  These are the right
// lane centers: 1.5 m inside the road centerline, with 1.5 m radius fillets.
const LOOP_ROUTE = createRoute(buildWaypoints());
const FEATURE_ROUTE = createRoute([
  { x: -15, z: 13.5 }, { x: -16.5, z: 12 }, { x: -16.5, z: -1.5 },
  { x: 15, z: -1.5 }, { x: 16.5, z: 0 }, { x: 16.5, z: 12 }, { x: 15, z: 13.5 },
]);

function createRoute(waypoints: Waypoint[]): Route {
  const pathLengths = waypoints.map((point, index) => distance(point, waypoints[(index + 1) % waypoints.length]));
  return { waypoints, pathLengths, totalLength: pathLengths.reduce((total, length) => total + length, 0) };
}

function routeFor(scenarioId: string) { return scenarioId === "right-turn" ? LOOP_ROUTE : FEATURE_ROUTE; }

function buildWaypoints(): Waypoint[] {
  const points: Waypoint[] = [];
  const addLine = (from: [number, number], to: [number, number], count: number) => {
    for (let index = 0; index < count; index += 1) {
      const t = index / (count - 1);
      points.push({ x: from[0] + (to[0] - from[0]) * t, z: from[1] + (to[1] - from[1]) * t });
    }
  };
  const addArc = (center: [number, number], start: number, end: number, count: number) => {
    for (let index = 0; index < count; index += 1) {
      const t = index / (count - 1);
      const angle = start + (end - start) * t;
      points.push({ x: center[0] + 1.5 * Math.cos(angle), z: center[1] + 1.5 * Math.sin(angle), corner: true });
    }
  };
  const append = (builder: () => void) => {
    const before = points.length;
    builder();
    if (before > 0) points.splice(before, 1);
  };

  addLine([-15, 13.5], [15, 13.5], 13);
  append(() => addArc([15, 12], Math.PI / 2, 0, 7));
  append(() => addLine([16.5, 12], [16.5, -12], 11));
  append(() => addArc([15, -12], 0, -Math.PI / 2, 7));
  append(() => addLine([15, -13.5], [-15, -13.5], 13));
  append(() => addArc([-15, -12], -Math.PI / 2, -Math.PI, 7));
  append(() => addLine([-16.5, -12], [-16.5, 12], 11));
  append(() => addArc([-15, 12], Math.PI, Math.PI / 2, 7));
  return points;
}

function distance(a: { x: number; z: number }, b: { x: number; z: number }) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function clamp(value: number, min: number, max: number) { return Math.max(min, Math.min(max, value)); }
function wrapAngle(value: number) { return Math.atan2(Math.sin(value), Math.cos(value)); }

function pathDistance(route: Route, from: number, to: number) {
  let total = 0;
  for (let index = from; index !== to; index = (index + 1) % route.waypoints.length) total += route.pathLengths[index];
  return total;
}

function findNearest(position: [number, number, number], route: Route) {
  let nearest = 0;
  let best = Number.POSITIVE_INFINITY;
  route.waypoints.forEach((point, index) => {
    const next = (index + 1) % route.waypoints.length;
    const candidate = distance(point, { x: position[0], z: position[2] });
    const nextCandidate = distance(route.waypoints[next], { x: position[0], z: position[2] });
    if (candidate < best) { best = candidate; nearest = index; }
    if (nextCandidate < best) { best = nextCandidate; nearest = next; }
  });
  return nearest;
}

function pathInfo(position: [number, number, number], route: Route) : PathInfo {
  const nearest = findNearest(position, route);
  let nextCornerStart = nearest;
  let distanceToCorner = 0;
  for (let offset = 0; offset < route.waypoints.length; offset += 1) {
    const index = (nearest + offset) % route.waypoints.length;
    if (route.waypoints[index].corner && offset > 0) { nextCornerStart = index; distanceToCorner = pathDistance(route, nearest, index); break; }
  }
  let nextCornerEnd = nextCornerStart;
  for (let offset = 0; offset < route.waypoints.length; offset += 1) {
    const index = (nextCornerStart + offset) % route.waypoints.length;
    if (offset > 0 && !route.waypoints[index].corner) { nextCornerEnd = (index - 1 + route.waypoints.length) % route.waypoints.length; break; }
  }
  let target = nearest;
  let lookahead = 0;
  while (lookahead < 6) {
    lookahead += route.pathLengths[target];
    target = (target + 1) % route.waypoints.length;
  }
  return { nearest, target, distanceToCorner, nextCornerStart, nextCornerEnd };
}

// The sign/light meshes sit beside the road. The autopilot travels east in
// the south lane at z=-1.5, so project the crossing points onto that lane.
const STOP_LINE = { x: 7, z: -1.5 };
const STOP_SIGN = { x: 7, z: -3 };
const TRAFFIC_LIGHT_LINE = { x: 0, z: -1.5 };
const TRAFFIC_LIGHT = { x: 0, z: -3.6 };
type FeatureProjection = { forward: number; lateral: number; distance: number };

function projectFeature(position: [number, number, number], heading: number, feature: { x: number; z: number }): FeatureProjection {
  const dx = feature.x - position[0];
  const dz = feature.z - position[2];
  return {
    forward: dx * Math.sin(heading) + dz * Math.cos(heading),
    lateral: dx * Math.cos(heading) - dz * Math.sin(heading),
    distance: Math.hypot(dx, dz),
  };
}

function featureAhead(position: [number, number, number], heading: number, feature: { x: number; z: number }, side: { x: number; z: number }) {
  const projection = projectFeature(position, heading, feature);
  const sideProjection = projectFeature(position, heading, side);
  const angle = Math.abs(wrapAngle(Math.atan2(feature.x - position[0], feature.z - position[2]) - heading));
  return projection.forward >= 0.5 && angle <= Math.PI / 6 && sideProjection.lateral >= -0.5 && sideProjection.lateral <= 8 ? projection : null;
}

function stageFor(scenarioId: string, sim: ReturnType<typeof useSim.getState>, runtime: ScenarioRuntime, info: PathInfo) {
  if (scenarioId === "right-turn") {
    if (runtime.rightCornerPassed) return 3;
    if (info.distanceToCorner > 30 && sim.segment.upcoming !== "turn_right") return 0;
    if (info.distanceToCorner > 2 && sim.segment.upcoming !== "turn_right") return 1;
    return 2;
  }
  if (scenarioId === "stop-sign") {
    if (!runtime.stopTriggered) return 0;
    if (!runtime.stopCompleted) return runtime.stopWaitingSince !== null ? 2 : 1;
    return 3;
  }
  if (!runtime.lightTriggered) return 0;
  if (!runtime.lightCompleted) return runtime.lightWaiting ? 2 : 1;
  return 3;
}

function driveScenario(
  scenarioId: string,
  sim: ReturnType<typeof useSim.getState>,
  runtime: ScenarioRuntime,
  now: number,
  info: PathInfo,
  route: Route,
) {
  const [x, , z] = sim.position;
  const target = route.waypoints[info.target];
  const desiredHeading = Math.atan2(target.x - x, target.z - z);
  // In Simulator, positive steer increases heading. With forward=(sin h,0,cos h),
  // that is a turn to the right, so positive pure-pursuit error is right steer.
  const angleError = wrapAngle(desiredHeading - sim.heading);
  const steer = clamp(1.65 * angleError, -1, 1);
  const upcoming = sim.segment.upcoming;
  const stop = featureAhead(sim.position, sim.heading, STOP_LINE, STOP_SIGN);
  const light = featureAhead(sim.position, sim.heading, TRAFFIC_LIGHT_LINE, TRAFFIC_LIGHT);
  const nearStop = stop !== null && stop.distance <= 24;
  const nearLight = light !== null && light.distance <= 24;
  const redOrYellow = sim.lightState === "red" || sim.lightState === "yellow";
  const activeStop = stop ?? (runtime.stopTriggered && !runtime.stopCompleted ? projectFeature(sim.position, sim.heading, STOP_LINE) : null);
  const activeLight = light ?? (runtime.lightWaiting && redOrYellow ? projectFeature(sim.position, sim.heading, TRAFFIC_LIGHT_LINE) : null);
  const corner = Boolean(route.waypoints[info.nearest].corner || route.waypoints[info.target].corner || upcoming === "turn_left" || upcoming === "turn_right");
  const rightTurnSoon = !runtime.rightCornerPassed && (upcoming === "turn_right" && sim.distanceToNext <= 30 || info.distanceToCorner <= 30);
  let targetSpeed = corner ? 15 : 25;
  let signal: Signal = "off";

  if (scenarioId === "right-turn") signal = rightTurnSoon && info.distanceToCorner > 1.5 ? "right" : "off";

  if (scenarioId === "stop-sign" && (nearStop || runtime.stopTriggered) && !runtime.stopCompleted) {
    runtime.stopTriggered = true;
    const distanceBeforeLine = Math.max(0, activeStop!.forward - 2);
    targetSpeed = Math.min(targetSpeed, distanceBeforeLine * 2.5);
    if (sim.speedKmh <= 1 && activeStop!.forward <= 2.5) {
      runtime.stopWaitingSince ??= now;
      targetSpeed = 0;
      if (now - runtime.stopWaitingSince >= 2000) runtime.stopCompleted = true;
    }
  }

  if (scenarioId === "traffic-light" && nearLight) {
    runtime.lightTriggered = true;
    runtime.lightWaiting = redOrYellow;
  }
  if (scenarioId === "traffic-light" && (nearLight || activeLight !== null) && redOrYellow) {
    runtime.lightWaiting = true;
    const distanceBeforeLight = Math.max(0, activeLight!.forward - 2);
    targetSpeed = Math.min(targetSpeed, distanceBeforeLight * 1.2);
    if (sim.speedKmh <= 1 && activeLight!.forward <= 2.5) targetSpeed = 0;
  }
  if (scenarioId === "stop-sign" && runtime.stopCompleted) {
    const passed = projectFeature(sim.position, sim.heading, STOP_LINE);
    if (passed.forward < -2 && Math.abs(passed.lateral) < 8) runtime.stopPassed = true;
  }
  if (scenarioId === "traffic-light" && runtime.lightTriggered && sim.lightState === "green") {
    runtime.lightWaiting = false;
    const passed = projectFeature(sim.position, sim.heading, TRAFFIC_LIGHT_LINE);
    if (passed.forward < -2 && Math.abs(passed.lateral) < 8) runtime.lightCompleted = true;
  }

  const speedError = targetSpeed - sim.speedKmh;
  const holdingStop = (!runtime.stopCompleted && runtime.stopWaitingSince !== null) || (runtime.lightWaiting && sim.speedKmh <= 1 && activeLight !== null && activeLight.forward <= 2.5);
  const throttle = holdingStop ? 0 : clamp(speedError / 12, 0, 1);
  const brake = holdingStop ? 0 : clamp(-speedError / 10, 0, 1);
  return { controls: { throttle, brake, steer }, signal };
}

type ScenarioPlayerProps = { scenario: Scenario; onExit: () => void };

export function ScenarioPlayer({ scenario, onExit }: ScenarioPlayerProps) {
  const speed = useSim((state) => state.speedKmh);
  const signal = useSim((state) => state.signal);
  const set = useSim((state) => state.set);
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [interactionDone, setInteractionDone] = useState(false);
  const [complete, setComplete] = useState(false);
  const [paused, setPaused] = useState(false);
  const stepRef = useRef(0);
  const runtimeRef = useRef<ScenarioRuntime>({ stageElapsed: 0, promptDismissed: false, targetCornerStart: 0, targetCornerEnd: 0, rightCornerPassed: false, stopTriggered: false, stopWaitingSince: null, stopCompleted: false, stopPassed: false, lightTriggered: false, lightWaiting: false, lightCompleted: false });
  const doneRef = useRef(false);
  const pausedRef = useRef(false);
  const interactionRef = useRef(false);

  useEffect(() => {
    const release = () => set({ controls: ZERO_CONTROLS, signal: "off" });
    const runtime = runtimeRef.current;
    const route = routeFor(scenario.id);
    const initial = pathInfo(useSim.getState().position, route);
    runtime.targetCornerStart = initial.nextCornerStart;
    runtime.targetCornerEnd = initial.nextCornerEnd;
    release();
    const onKeyDown = (event: KeyboardEvent) => {
      const current = scenario.steps[stepRef.current];
      if (current?.waitFor && event.key.toLowerCase() === current.waitFor.key.toLowerCase()) {
        interactionRef.current = true;
        runtime.promptDismissed = true;
        setInteractionDone(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    let animationFrame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.08);
      previous = now;
      // Read every live driving field on every frame; the controller never replays a timeline.
      const sim = useSim.getState();
      const info = pathInfo(sim.position, route);
      if (!doneRef.current) {
        if (pausedRef.current) {
          release();
        } else {
          runtime.stageElapsed += delta;
          const targetCornerLength = pathDistance(route, runtime.targetCornerStart, runtime.targetCornerEnd);
          const inTargetCorner = pathDistance(route, runtime.targetCornerStart, info.nearest) <= targetCornerLength + 1;
          const pastTargetCorner = !inTargetCorner && pathDistance(route, info.nearest, runtime.targetCornerStart) > route.totalLength / 2;
          if (scenario.id === "right-turn" && pastTargetCorner) runtime.rightCornerPassed = true;
          const result = driveScenario(scenario.id, sim, runtime, now, info, route);
          if (scenario.id === "right-turn" && runtime.rightCornerPassed) result.signal = "off";
          set({ controls: result.controls, signal: result.signal });

          const nextStage = stageFor(scenario.id, sim, runtime, info);
          if (nextStage !== stepRef.current) {
            stepRef.current = nextStage;
            runtime.stageElapsed = 0;
            runtime.promptDismissed = false;
            interactionRef.current = false;
            setStepIndex(nextStage);
            setElapsed(0);
            setInteractionDone(false);
          } else {
            setElapsed(runtime.stageElapsed);
          }
          if ((scenario.id === "right-turn" && runtime.rightCornerPassed) || (scenario.id === "stop-sign" && runtime.stopPassed) || (scenario.id === "traffic-light" && runtime.lightCompleted)) {
            doneRef.current = true;
            setComplete(true);
            release();
          }
        }
      }
      animationFrame = window.requestAnimationFrame(tick);
    };
    animationFrame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("keydown", onKeyDown);
      release();
    };
  }, [scenario, set]);

  const current = scenario.steps[stepIndex];
  const progress = complete ? 100 : Math.min(99, (stepIndex / Math.max(1, scenario.steps.length - 1)) * 100);
  const promptVisible = Boolean(current?.waitFor && !interactionDone && elapsed < 4 && !complete);

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none", color: "#fff", fontFamily: "Arial, sans-serif" }}>
      <div style={{ position: "absolute", top: 18, left: "50%", transform: "translateX(-50%)", width: "min(680px, calc(100% - 36px))", pointerEvents: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#081735ee", border: "1px solid #ffffff2b", borderRadius: 18, padding: "13px 16px", boxShadow: "0 14px 40px #00102d55" }}>
          <span style={{ fontSize: 28 }}>{scenario.emoji}</span>
          <div style={{ flex: 1 }}><div style={{ color: "#9fb5dc", fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5 }}>Escenario guiado · {stepIndex + 1}/{scenario.steps.length}</div><strong style={{ fontSize: 16 }}>{scenario.title}</strong></div>
          <button onClick={() => { pausedRef.current = !pausedRef.current; setPaused(pausedRef.current); if (pausedRef.current) set({ controls: ZERO_CONTROLS, signal: "off" }); }} style={{ border: "1px solid #ffffff44", background: paused ? "#f6d365" : "transparent", color: paused ? "#17213e" : "#fff", borderRadius: 10, padding: "8px 10px", cursor: "pointer", fontWeight: 800 }}>{paused ? "▶ Seguir" : "Ⅱ Pausar"}</button>
          <button onClick={onExit} style={{ border: "1px solid #ffffff44", background: "transparent", color: "#fff", borderRadius: 10, padding: "8px 10px", cursor: "pointer" }}>Salir</button>
        </div>
        <div style={{ height: 5, background: "#ffffff38", borderRadius: 10, margin: "8px 3px 0", overflow: "hidden" }}><div style={{ height: "100%", width: `${progress}%`, background: scenario.color, transition: "width .15s linear" }} /></div>
      </div>

      <div style={{ position: "absolute", left: "50%", bottom: 34, transform: "translateX(-50%)", width: "min(700px, calc(100% - 36px))", pointerEvents: "auto" }}>
        {complete ? (
          <div style={{ background: "#092b26f2", border: "1px solid #53e0ad88", borderRadius: 20, padding: "18px 20px", textAlign: "center", boxShadow: "0 12px 34px #00102d66" }}><div style={{ fontSize: 28 }}>✨</div><strong style={{ display: "block", fontSize: 20, marginTop: 4 }}>¡Escenario completado!</strong><span style={{ color: "#b9ddd4", fontSize: 13 }}>Ya viste la secuencia. Probá otro escenario para seguir practicando.</span><div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 14 }}><button onClick={onExit} style={primaryButton}>Elegir otro</button><a href="/drive" style={secondaryButton}>Ir a conducir</a></div></div>
        ) : (
          <div style={{ background: "#081735ee", border: "1px solid #ffffff2b", borderRadius: 20, padding: "16px 20px", boxShadow: "0 12px 34px #00102d66" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}><div style={{ flex: 1 }}><div style={{ color: "#9fb5dc", fontSize: 11, textTransform: "uppercase", letterSpacing: 1.4, marginBottom: 5 }}>{paused ? "En pausa" : "Mirá y aprendé"}</div><div style={{ fontWeight: 800, fontSize: 19, lineHeight: 1.2 }}>{current?.caption}</div>{current?.detail && <div style={{ color: "#b9c8e2", marginTop: 6, fontSize: 13 }}>{current.detail}</div>}</div><div style={{ minWidth: 70, textAlign: "right" }}><div style={{ color: "#9fb5dc", fontSize: 10 }}>VELOCIDAD</div><strong style={{ fontSize: 25 }}>{speed}</strong><span style={{ fontSize: 11 }}> km/h</span></div></div>
            {promptVisible && <div style={{ marginTop: 13, padding: "10px 13px", borderRadius: 12, background: "#f6d3651c", color: "#ffe8a3", fontWeight: 800, fontSize: 14 }}>⌨️ Opcional: {current.waitFor?.prompt} (se continúa solo)</div>}
            {signal !== "off" && <div style={{ marginTop: 10, color: "#ffd84d", fontSize: 12 }}>● Direccional {signal === "right" ? "derecha" : "izquierda"} activa</div>}
          </div>
        )}
      </div>
    </div>
  );
}

const primaryButton: React.CSSProperties = { border: 0, background: "#f6d365", color: "#17213e", borderRadius: 11, padding: "10px 14px", fontWeight: 800, cursor: "pointer" };
const secondaryButton: React.CSSProperties = { border: "1px solid #ffffff44", background: "transparent", color: "#fff", borderRadius: 11, padding: "9px 14px", fontWeight: 700, textDecoration: "none" };
