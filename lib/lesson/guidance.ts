import type { Lang } from "@/lib/sim/state";

type Position = [number, number, number];
type LightState = "green" | "yellow" | "red";
type GuidanceIcon = "↑" | "↰" | "↱" | "⛔";

export type CoachGuidance = {
  icon: GuidanceIcon;
  instruction: string;
};

type GuidanceInput = {
  position: Position;
  heading: number;
  speedKmh: number;
  laneOffset: number;
  lightState: LightState;
  lang: Lang;
};

type Straight = {
  axis: "horizontal" | "vertical";
  coordinate: number;
  distance: number;
};

type Feature = {
  axis: "horizontal" | "vertical";
  coordinate: number;
  distance: number;
  kind: "turn_left" | "turn_right" | "stop" | "light";
};

const LOOP_CORNERS: Array<[number, number]> = [
  [-18, 15],
  [-18, -15],
  [18, -15],
  [18, 15],
];

const LOOP_DIRECTION: Record<"top" | "bottom" | "left" | "right", [number, number]> = {
  top: [-1, 0],
  bottom: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

function wrapAngle(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function roundDistance(distance: number) {
  return Math.max(0, Math.round(distance / 5) * 5);
}

function turnAtCorner(corner: [number, number], heading: number) {
  const cornerIndex = LOOP_CORNERS.findIndex(([x, z]) => x === corner[0] && z === corner[1]);
  const next = LOOP_CORNERS[(cornerIndex + 1) % LOOP_CORNERS.length];
  const desiredHeading = Math.atan2(next[0] - corner[0], next[1] - corner[1]);
  return wrapAngle(desiredHeading - heading) >= 0 ? "turn_right" : "turn_left" as const;
}

function nearestStraight(position: Position, heading: number): Straight {
  const [x, , z] = position;
  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  if (Math.abs(forwardX) >= Math.abs(forwardZ)) {
    const coordinates = [15, 0, -15];
    const coordinate = coordinates.reduce((nearest, value) => Math.abs(z - value) < Math.abs(z - nearest) ? value : nearest);
    return { axis: "horizontal", coordinate, distance: Math.abs(z - coordinate) };
  }
  const coordinates = [-18, 0, 18];
  const coordinate = coordinates.reduce((nearest, value) => Math.abs(x - value) < Math.abs(x - nearest) ? value : nearest);
  return { axis: "vertical", coordinate, distance: Math.abs(x - coordinate) };
}

function laneDirection(straight: Straight, position: Position): [number, number] {
  const [x, , z] = position;
  if (straight.axis === "horizontal") {
    if (straight.coordinate === 15) return LOOP_DIRECTION.top;
    if (straight.coordinate === -15) return LOOP_DIRECTION.bottom;
    // The center road is two-way; use the lane side to preserve right-hand traffic.
    return z <= straight.coordinate ? [1, 0] : [-1, 0];
  }
  if (straight.coordinate === -18) return LOOP_DIRECTION.left;
  if (straight.coordinate === 18) return LOOP_DIRECTION.right;
  // The center road is two-way; use the lane side to preserve right-hand traffic.
  return x >= straight.coordinate ? [0, -1] : [0, 1];
}

function nextFeatures(straight: Straight, position: Position, direction: [number, number]): Feature[] {
  const [x, , z] = position;
  const [directionX, directionZ] = direction;
  const features: Feature[] = [];
  const add = (coordinate: number, kind: Feature["kind"]) => {
    const distance = straight.axis === "horizontal" ? (coordinate - x) * directionX : (coordinate - z) * directionZ;
    if (distance >= 0.6) features.push({ axis: straight.axis, coordinate, distance, kind });
  };

  if (straight.axis === "horizontal" && Math.abs(straight.coordinate) === 15) {
    const corners = LOOP_CORNERS.filter(([, cornerZ]) => cornerZ === straight.coordinate);
    corners.forEach(([cornerX, cornerZ]) => add(cornerX, turnAtCorner([cornerX, cornerZ], Math.atan2(directionX, directionZ))));
  }

  if (straight.axis === "horizontal" && straight.coordinate === 0) {
    add(7, "stop");
    // The rendered light is offset from the centerline, but its approach is x = 0.
    add(0, "light");
  }

  if (straight.axis === "vertical" && straight.coordinate === 0) {
    add(-3.6, "light");
  }

  return features.sort((a, b) => a.distance - b.distance);
}

function isOppositeHeading(heading: number, direction: [number, number]) {
  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  return forwardX * direction[0] + forwardZ * direction[1] < -0.35;
}

export function getCoachGuidance({ position, heading, speedKmh, laneOffset, lightState, lang }: GuidanceInput): CoachGuidance {
  const straight = nearestStraight(position, heading);
  const direction = laneDirection(straight, position);
  const english = lang === "en";

  if (speedKmh >= 3 && isOppositeHeading(heading, direction)) {
    return { icon: "↑", instruction: english ? "You are going the wrong way" : "Vas en sentido contrario" };
  }
  if (laneOffset > 1.5) {
    return { icon: "↑", instruction: english ? "Return to your lane" : "Volvé a tu carril" };
  }

  const next = nextFeatures(straight, position, direction).find(
    (feature) => feature.distance <= 40 && (feature.kind !== "light" || lightState === "red" || lightState === "yellow"),
  );
  if (!next) {
    return { icon: "↑", instruction: english ? "Go straight" : "Seguí recto" };
  }

  const distance = roundDistance(next.distance);
  if (next.kind === "light" && (lightState === "red" || lightState === "yellow")) {
    const state = english ? lightState : lightState === "red" ? "rojo" : "amarillo";
    return { icon: "⛔", instruction: english ? `Traffic light ${state}: brake` : `Semáforo en ${state}: frená` };
  }
  if (next.kind === "stop") {
    return { icon: "⛔", instruction: english ? `Stop ahead in ${distance} m` : `Alto adelante en ${distance} m` };
  }
  if (next.kind === "turn_left" || next.kind === "turn_right") {
    const right = next.kind === "turn_right";
    return {
      icon: right ? "↱" : "↰",
      instruction: english
        ? `In ${distance} m, turn ${right ? "right" : "left"}: use the signal (${right ? "E" : "Q"})`
        : `En ${distance} m girás a la ${right ? "derecha" : "izquierda"}: activá la direccional (${right ? "E" : "Q"})`,
    };
  }

  return { icon: "↑", instruction: english ? "Go straight" : "Seguí recto" };
}
