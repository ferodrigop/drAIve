"use client";
import { GhostCars, GhostCount } from "@/components/ghosts/GhostCars";
import { WorldDetails } from "@/components/world/WorldDetails";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { type CameraMode, type Controls, useSim } from "@/lib/sim/state";
import { CarModel } from "./CarModel";

const cameras: CameraMode[] = ["chase", "driver", "top", "orbit"];
const cameraLabel: Record<CameraMode, string> = { chase: "Persecución", driver: "Conductor", top: "Mapa", orbit: "Libre" };
const START_POSITION = new THREE.Vector3(-8, 0.34, 13.5);
const START_HEADING = -Math.PI / 2;
const WHEEL_BASE = 2.6;

function nextCamera(current: CameraMode) { return cameras[(cameras.indexOf(current) + 1) % cameras.length]; }

function RoadLine({ position, rotation = 0, length = 38 }: { position: [number, number, number]; rotation?: number; length?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>{Array.from({ length: Math.floor(length / 4) }, (_, index) => <mesh key={index} position={[-length / 2 + 2 + index * 4, 0.022, 0]}><boxGeometry args={[1.7, 0.035, 0.16]} /><meshBasicMaterial color="#fff8c5" /></mesh>)}</group>;
}

function Sign({ position, label, color = "#f8fafc", rotation = 0 }: { position: [number, number, number]; label: string; color?: string; rotation?: number }) {
  const radius = label === "ALTO" ? 0.56 : 0.48;
  return <group position={position} rotation={[0, rotation, 0]}><mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.05, 0.05, 1.4, 8]} /><meshStandardMaterial color="#64748b" /></mesh><mesh position={[0, 1.55, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[radius, radius, 0.08, 8]} /><meshStandardMaterial color={color} /></mesh></group>;
}

function TrafficLight() {
  const set = useSim((state) => state.set);
  const [light, setLight] = useState<"green" | "yellow" | "red">("green");
  useEffect(() => {
    const timer = window.setInterval(() => setLight((value) => value === "green" ? "yellow" : value === "yellow" ? "red" : "green"), 4500);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => set({ lightState: light }), [light, set]);
  return <group position={[-5.2, 0, -3.6]}>
    <mesh position={[0, 1.55, 0]}><boxGeometry args={[0.5, 1.45, 0.34]} /><meshStandardMaterial color="#172033" /></mesh>
    {(["red", "yellow", "green"] as const).map((name, index) => <mesh key={name} position={[0, 2.05 - index * 0.48, 0.19]}><sphereGeometry args={[0.14, 12, 12]} /><meshStandardMaterial color={name} emissive={name === light ? name : "#111"} emissiveIntensity={name === light ? 4 : 0} /></mesh>)}
    <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.06, 0.06, 1.3, 8]} /><meshStandardMaterial color="#475569" /></mesh>
  </group>;
}

function World() {
  const night = useSim((state) => state.night);
  const buildings: [number, number, number, number, number, string][] = [[-24, 3, -18, 8, 8, "#f59e0b"], [23, 4, 17, 7, 7, "#a855f7"], [24, 2, -16, 5, 6, "#ef4444"], [-24, 4, 17, 6, 7, "#0ea5e9"]];
  return <>
    <color attach="background" args={[night ? "#0b1430" : "#b9e8ff"]} /><fog attach="fog" args={[night ? "#0b1430" : "#b9e8ff", 45, 92]} />
    <ambientLight intensity={night ? 0.25 : 1.5} /><directionalLight castShadow={!night} color={night ? "#9bb5ff" : "white"} intensity={night ? 0.4 : 2.2} position={night ? [-18, 24, -12] : [18, 28, 12]} shadow-mapSize={[1024, 1024]} />
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[100, 100]} /><meshStandardMaterial color="#60a95e" /></mesh>
    {[[0, 15, 42, 8], [0, -15, 42, 8], [18, 0, 8, 38], [-18, 0, 8, 38], [0, 0, 42, 8], [0, 0, 8, 38]].map(([x, z, width, height], index) => <mesh key={index} receiveShadow position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[width, height]} /><meshStandardMaterial color="#343b46" /></mesh>)}
    <RoadLine position={[0, 0.03, 15]} /><RoadLine position={[0, 0.03, -15]} /><RoadLine position={[18, 0.03, 0]} rotation={Math.PI / 2} /><RoadLine position={[-18, 0.03, 0]} rotation={Math.PI / 2} /><RoadLine position={[0, 0.03, 0]} /><RoadLine position={[0, 0.03, 0]} rotation={Math.PI / 2} />
    {buildings.map(([x, y, z, width, depth, color]) => <mesh castShadow key={`${x}-${z}`} position={[x, y, z]}><boxGeometry args={[width, y * 2, depth]} /><meshStandardMaterial color={color} /></mesh>)}
    {Array.from({ length: 18 }, (_, index) => { const angle = index * Math.PI * 2 / 18; return <group key={index} position={[Math.cos(angle) * 34, 0, Math.sin(angle) * 29]}><mesh position={[0, 1.1, 0]} castShadow><coneGeometry args={[1.1, 2.8, 7]} /><meshStandardMaterial color="#276749" /></mesh><mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.13, 0.18, 1.1, 7]} /><meshStandardMaterial color="#6b4f36" /></mesh></group>; })}
    <Sign position={[-9, 0, 20.2]} rotation={-Math.PI / 2} label="40" /><Sign position={[17, 0, -20.2]} rotation={Math.PI / 2} label="60" /><Sign position={[7, 0, 5.2]} rotation={-Math.PI / 2} label="ALTO" color="#ef4444" />
    <TrafficLight />
  </>;
}

function laneOffsetFromNearestStraight(position: THREE.Vector3, heading: number) {
  const directionX = Math.sin(heading);
  const directionZ = Math.cos(heading);
  const straights = [
    { centerDistance: Math.abs(position.z - 15), laneOffset: Math.abs(position.z - (15 + (directionX >= 0 ? 1.5 : -1.5))) },
    { centerDistance: Math.abs(position.z + 15), laneOffset: Math.abs(position.z - (-15 + (directionX >= 0 ? -1.5 : 1.5))) },
    { centerDistance: Math.abs(position.x - 18), laneOffset: Math.abs(position.x - (18 + (directionZ <= 0 ? 1.5 : -1.5))) },
    { centerDistance: Math.abs(position.x + 18), laneOffset: Math.abs(position.x - (-18 + (directionZ <= 0 ? -1.5 : 1.5))) },
  ];
  return straights.reduce((best, straight) => straight.centerDistance < best.centerDistance ? straight : best).laneOffset;
}

type UpcomingKind = "turn_left" | "turn_right" | "stop" | "light";
type RoadFeature = { x: number; z: number; kind: UpcomingKind };

const LOOP_CORNERS: Array<[number, number]> = [[-18, 15], [-18, -15], [18, -15], [18, 15]];
const ROAD_FEATURES: RoadFeature[] = [
  ...LOOP_CORNERS.map(([x, z]) => ({ x, z, kind: "turn_left" as const })),
  { x: 7, z: 0, kind: "stop" },
  { x: 0, z: -3.6, kind: "light" },
];

function wrapAngle(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function turnAtCorner(feature: RoadFeature, heading: number) {
  const cornerIndex = LOOP_CORNERS.findIndex(([x, z]) => x === feature.x && z === feature.z);
  if (cornerIndex < 0) return feature.kind;
  const [nextX, nextZ] = LOOP_CORNERS[(cornerIndex + 1) % LOOP_CORNERS.length];
  const desiredHeading = Math.atan2(nextX - feature.x, nextZ - feature.z);
  return wrapAngle(desiredHeading - heading) >= 0 ? "turn_right" : "turn_left";
}

function nextRoadFeature(position: THREE.Vector3, heading: number) {
  const directionX = Math.sin(heading);
  const directionZ = Math.cos(heading);
  const onHorizontal = Math.abs(directionX) >= Math.abs(directionZ);
  const roadCoordinate = onHorizontal
    ? [15, 0, -15].reduce((nearest, value) => Math.abs(position.z - value) < Math.abs(position.z - nearest) ? value : nearest)
    : [18, 0, -18].reduce((nearest, value) => Math.abs(position.x - value) < Math.abs(position.x - nearest) ? value : nearest);
  const axisDirection = onHorizontal ? (directionX >= 0 ? 1 : -1) : (directionZ >= 0 ? 1 : -1);
  const maxCrossTrack = 4.8;
  const candidates = ROAD_FEATURES.map((feature) => {
    const crossTrack = onHorizontal ? Math.abs(feature.z - roadCoordinate) : Math.abs(feature.x - roadCoordinate);
    const along = onHorizontal ? (feature.x - position.x) * axisDirection : (feature.z - position.z) * axisDirection;
    return { feature, crossTrack, along };
  }).filter(({ crossTrack, along }) => crossTrack <= maxCrossTrack && along >= 0.6);
  const next = candidates.reduce<{ feature: RoadFeature; along: number } | null>((best, candidate) => !best || candidate.along < best.along ? candidate : best, null);
  if (!next) return { upcoming: undefined, distance: 0 };
  const upcoming = next.feature.kind.startsWith("turn_") ? turnAtCorner(next.feature, heading) : next.feature.kind;
  return { upcoming, distance: next.along };
}

function Car() {
  const car = useRef<THREE.Group>(null);
  const velocity = useRef(0);
  const heading = useRef(START_HEADING);
  const easedSteer = useRef(0);
  const position = useRef(START_POSITION.clone());
  const [flashing, setFlashing] = useState(true);
  useEffect(() => { const t = setInterval(() => setFlashing((f) => !f), 400); return () => clearInterval(t); }, []);
  const lastEvent = useRef<Record<string, number>>({});
  const set = useSim((state) => state.set);
  const pushEvent = useSim((state) => state.pushEvent);
  const controls = useSim((state) => state.controls);
  const signal = useSim((state) => state.signal);
  const camera = useSim((state) => state.camera);

  useEffect(() => {
    const timer = window.setInterval(() => setFlashing((value) => !value), 420);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    set({ position: [START_POSITION.x, START_POSITION.y, START_POSITION.z], heading: START_HEADING, laneOffset: 0, running: true });
  }, [set]);
  useFrame((_, delta) => {
    const steerRate = 1 / 0.2;
    easedSteer.current = THREE.MathUtils.damp(easedSteer.current, controls.steer, steerRate, delta);
    velocity.current += controls.throttle * 12 * delta - controls.brake * 29 * delta;
    velocity.current *= Math.pow(0.982, delta * 60);
    velocity.current = THREE.MathUtils.clamp(velocity.current, -3.5, 18);
    const speedKmh = Math.abs(velocity.current) * 3.6;
    const maxSteerAngle = THREE.MathUtils.lerp(0.68, 0.3, THREE.MathUtils.clamp((speedKmh - 60) / 20, 0, 1));
    const steerAngle = easedSteer.current * maxSteerAngle;
    if (Math.abs(velocity.current) > 0.05) heading.current += velocity.current / WHEEL_BASE * Math.tan(steerAngle) * delta;
    position.current.x += Math.sin(heading.current) * velocity.current * delta;
    position.current.z += Math.cos(heading.current) * velocity.current * delta;
    car.current?.position.copy(position.current);
    if (car.current) car.current.rotation.y = heading.current;
    const displayedSpeedKmh = Math.round(speedKmh);
    const laneOffset = laneOffsetFromNearestStraight(position.current, heading.current);
    const feature = nextRoadFeature(position.current, heading.current);
    const outerRoad = Math.min(Math.abs(Math.abs(position.current.z) - 15), Math.abs(Math.abs(position.current.x) - 18)) < 4.8;
    const segment = outerRoad ? { id: "boulevard", minKmh: 20, maxKmh: 40, upcoming: feature.upcoming } : { id: "avenida", minKmh: 20, maxKmh: 60, upcoming: feature.upcoming };
    const now = performance.now();
    const emit = (name: string, event: Parameters<typeof pushEvent>[0]) => { if ((lastEvent.current[name] ?? 0) + 3000 < now) { lastEvent.current[name] = now; pushEvent(event); } };
    if (displayedSpeedKmh > segment.maxKmh + 2) emit("speed", { type: "speeding", speedKmh: displayedSpeedKmh, limitKmh: segment.maxKmh, at: now });
    if (displayedSpeedKmh > 5 && displayedSpeedKmh < segment.minKmh) emit("slow", { type: "too_slow", speedKmh: displayedSpeedKmh, minKmh: segment.minKmh, at: now });
    if (laneOffset > 1.5) emit("lane", { type: "lane_departure", at: now });
    if (Math.abs(position.current.x) < 1.2 && Math.abs(position.current.z) < 1.2 && displayedSpeedKmh < 2) emit("stop", { type: "stop_sign", stopped: true, at: now });
    set({ speedKmh: displayedSpeedKmh, position: [position.current.x, position.current.y, position.current.z], heading: heading.current, laneOffset, segment, distanceToNext: Math.max(0, Math.round(feature.distance * 10) / 10), running: true });
  });
  return <group ref={car}><CarModel speed={velocity} steer={easedSteer} brake={controls.brake} signal={signal} flashing={flashing} driverView={camera === "driver"} /></group>;
}

function CameraRig() {
  const camera = useSim((state) => state.camera);
  const position = useSim((state) => state.position);
  const heading = useSim((state) => state.heading);
  const initialized = useRef(false);
  useFrame((state, delta) => {
    if (camera === "orbit") return;
    const initialChase = !initialized.current && camera === "chase";
    const car = initialChase ? START_POSITION.clone() : new THREE.Vector3(...position);
    const carHeading = initialChase ? START_HEADING : heading;
    const back = new THREE.Vector3(-Math.sin(carHeading), 0, -Math.cos(carHeading));
    const driverSeat = new THREE.Vector3(-0.48, 1.25, -0.35).applyAxisAngle(new THREE.Vector3(0, 1, 0), carHeading);
    const driverLookAhead = new THREE.Vector3(0, 1.1, 10).applyAxisAngle(new THREE.Vector3(0, 1, 0), carHeading);
    const target = camera === "driver" ? car.clone().add(driverSeat) : camera === "top" ? car.clone().add(new THREE.Vector3(0, 31, 0)) : car.clone().add(back.multiplyScalar(8)).add(new THREE.Vector3(0, 4.7, 0));
    if (initialChase) {
      state.camera.position.copy(target);
      state.camera.lookAt(car.clone().add(new THREE.Vector3(Math.sin(carHeading) * 4, 0.6, Math.cos(carHeading) * 4)));
      initialized.current = true;
      return;
    }
    state.camera.position.lerp(target, 1 - Math.pow(0.00005, delta));
    state.camera.lookAt(camera === "driver" ? car.clone().add(driverLookAhead) : camera === "top" ? car : car.clone().add(new THREE.Vector3(Math.sin(carHeading) * 4, 0.6, Math.cos(carHeading) * 4)));
  });
  return <OrbitControls enabled={camera === "orbit"} enablePan enableZoom maxDistance={70} />;
}

function InputAndHud() {
  const sim = useSim();
  const [pressed, setPressed] = useState<Record<string, boolean>>({});
  const set = sim.set;
  const updateControls = useCallback((next: Partial<Controls>) => set({ controls: { ...useSim.getState().controls, ...next } }), [set]);
  useEffect(() => {
    const apply = (event: KeyboardEvent, down: boolean) => {
      const key = event.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d", "q", "e", "c", "n"].includes(key)) event.preventDefault();
      if (down && key === "q") set({ signal: useSim.getState().signal === "left" ? "off" : "left" });
      if (down && key === "e") set({ signal: useSim.getState().signal === "right" ? "off" : "right" });
      if (down && key === "c" && !pressed[key]) set({ camera: nextCamera(useSim.getState().camera) });
      if (down && key === "n" && !pressed[key]) set({ night: !useSim.getState().night });
      const next = { ...pressed, [key]: down }; setPressed(next);
      updateControls({ throttle: next.w || next.arrowup ? 1 : 0, brake: next.s || next.arrowdown ? 1 : 0, steer: (next.a || next.arrowleft ? 1 : 0) - (next.d || next.arrowright ? 1 : 0) });
    };
    const down = (event: KeyboardEvent) => apply(event, true); const up = (event: KeyboardEvent) => apply(event, false);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [pressed, set, updateControls]);
  const hold = (field: "throttle" | "brake" | "steer", value: number) => ({ onPointerDown: () => updateControls({ [field]: value }), onPointerUp: () => updateControls({ [field]: 0 }), onPointerLeave: () => updateControls({ [field]: 0 }) });
  const button: React.CSSProperties = { border: "1px solid #ffffff55", borderRadius: 14, background: "#13213cdd", color: "white", fontWeight: 800, padding: "12px 16px", touchAction: "none" };
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", color: "white", fontFamily: "Arial, sans-serif" }}>
    <div style={{ position: "absolute", top: 18, left: 18, padding: "12px 14px", borderRadius: 16, background: "#0c1939d9", minWidth: 130 }}><div style={{ fontSize: 11, opacity: 0.7, letterSpacing: 1.5 }}>VELOCIDAD</div><strong style={{ fontSize: 35 }}>{sim.speedKmh}</strong> <span style={{ fontSize: 12 }}>km/h</span><div style={{ marginTop: 5, color: "#f9df72", fontSize: 12 }}>Límite {sim.segment.maxKmh} · {sim.segment.id}</div></div>
    <div style={{ position: "absolute", top: 18, right: 18, display: "grid", gap: 8, textAlign: "right", pointerEvents: "auto" }}><span style={{ background: "#0c1939d9", borderRadius: 12, padding: "8px 11px", fontSize: 12 }}>📷 {cameraLabel[sim.camera]}</span><span style={{ background: "#0c1939d9", borderRadius: 12, padding: "8px 11px", fontSize: 12 }}>🚦 {sim.lightState.toUpperCase()}</span><button aria-label="Cambiar modo noche" style={{ ...button, padding: "8px 11px", fontSize: 12 }} onClick={() => set({ night: !useSim.getState().night })}>{sim.night ? "☀️ Día" : "🌙 Noche"}</button></div>
    <div style={{ position: "absolute", left: 18, bottom: 18, display: "flex", gap: 9, alignItems: "end", pointerEvents: "auto" }}><button aria-label="Girar izquierda" style={button} {...hold("steer", 1)}>◀</button><button aria-label="Girar derecha" style={button} {...hold("steer", -1)}>▶</button><button aria-label="Direccional izquierda" style={{ ...button, color: sim.signal === "left" ? "#facc15" : "white" }} onClick={() => set({ signal: sim.signal === "left" ? "off" : "left" })}>↖</button><button aria-label="Direccional derecha" style={{ ...button, color: sim.signal === "right" ? "#facc15" : "white" }} onClick={() => set({ signal: sim.signal === "right" ? "off" : "right" })}>↗</button></div>
    <div style={{ position: "absolute", right: 18, bottom: 18, display: "flex", gap: 9, pointerEvents: "auto" }}><button aria-label="Frenar" style={{ ...button, background: "#7f1d1ddd" }} {...hold("brake", 1)}>FRENO</button><button aria-label="Acelerar" style={{ ...button, background: "#166534dd" }} {...hold("throttle", 1)}>GAS</button><button aria-label="Cambiar cámara" style={button} onClick={() => set({ camera: nextCamera(sim.camera) })}>📷</button></div>
    <div style={{ position: "absolute", bottom: 91, width: "100%", textAlign: "center", fontSize: 12, textShadow: "0 1px 4px #000" }}>WASD / flechas para conducir · Q/E direccionales · C cámara</div>
  </div>;
}

export function Simulator() {
  return <div style={{ position: "absolute", inset: 0 }}><Canvas shadows camera={{ position: [0, 5, 13.5], fov: 58, near: 0.05 }}><World /><WorldDetails /><GhostCars /><Car /><CameraRig /></Canvas><div style={{ position: "absolute", right: 12, top: 148, zIndex: 5, pointerEvents: "none" }}><GhostCount /></div><InputAndHud /></div>;
}
