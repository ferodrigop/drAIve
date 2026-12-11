"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useSim, type Signal } from "@/lib/sim/state";

type CarModelProps = {
  speed: React.MutableRefObject<number>;
  steer: React.MutableRefObject<number>;
  brake: number;
  signal: Signal;
  flashing: boolean;
  driverView: boolean;
};

const glass = "#8ed8ed";
const darkGlass = "#18364d";

function Wheel({ position, speed, steer, steering }: { position: [number, number, number]; speed: React.MutableRefObject<number>; steer: React.MutableRefObject<number>; steering: boolean }) {
  const wheel = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!wheel.current) return;
    wheel.current.rotation.x -= speed.current * delta * 2.4;
    const steeringYaw = steering ? steer.current * THREE.MathUtils.degToRad(30) : 0;
    wheel.current.rotation.y = THREE.MathUtils.damp(wheel.current.rotation.y, steeringYaw, 12, delta);
  });
  return <group ref={wheel} position={position}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.29, 0.29, 0.2, 12]} /><meshStandardMaterial color="#111827" roughness={0.75} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]} position={[position[0] > 0 ? 0.11 : -0.11, 0, 0]}><cylinderGeometry args={[0.14, 0.14, 0.025, 10]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]} position={[position[0] > 0 ? 0.13 : -0.13, 0, 0]}><cylinderGeometry args={[0.055, 0.055, 0.035, 10]} /><meshStandardMaterial color="#475569" metalness={0.8} /></mesh>
  </group>;
}

function Interior({ steer }: { steer: React.MutableRefObject<number> }) {
  const steeringWheel = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (steeringWheel.current) steeringWheel.current.rotation.z = THREE.MathUtils.damp(steeringWheel.current.rotation.z, steer.current * 1.6, 12, delta);
  });
  return <group>
    <mesh position={[0, 0.65, 0.18]}><boxGeometry args={[1.22, 0.16, 0.56]} /><meshStandardMaterial color="#101827" roughness={0.82} /></mesh>
    <mesh position={[-0.48, 0.72, 0.26]}><boxGeometry args={[0.12, 0.16, 0.28]} /><meshStandardMaterial color="#27364b" emissive="#46d5e8" emissiveIntensity={1.6} /></mesh>
    <mesh position={[0.08, 0.72, 0.26]}><boxGeometry args={[0.24, 0.12, 0.18]} /><meshStandardMaterial color="#172033" emissive="#f8d66d" emissiveIntensity={2.4} /></mesh>
    <mesh position={[0.08, 0.79, 0.26]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.13, 16]} /><meshBasicMaterial color="#f9df72" /></mesh>
    <group ref={steeringWheel} position={[-0.48, 0.8, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><torusGeometry args={[0.27, 0.045, 8, 16]} /><meshStandardMaterial color="#111827" roughness={0.55} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.07, 0.48, 0.045]} /><meshStandardMaterial color="#334155" /></mesh>
      <mesh rotation={[0, 0, 0.52]}><boxGeometry args={[0.055, 0.42, 0.045]} /><meshStandardMaterial color="#334155" /></mesh>
      <mesh rotation={[0, 0, -0.52]}><boxGeometry args={[0.055, 0.42, 0.045]} /><meshStandardMaterial color="#334155" /></mesh>
      <mesh position={[0, 0, 0.04]}><sphereGeometry args={[0.08, 10, 8]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <group scale={0.4}>
        <mesh position={[-0.2, 0.03, 0.08]} rotation={[0, 0, -0.48]}><capsuleGeometry args={[0.07, 0.3, 5, 8]} /><meshStandardMaterial color="#d9946b" /></mesh>
        <mesh position={[0.2, 0.03, 0.08]} rotation={[0, 0, 0.48]}><capsuleGeometry args={[0.07, 0.3, 5, 8]} /><meshStandardMaterial color="#d9946b" /></mesh>
        <mesh position={[-0.2, 0.19, 0.08]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#efb08a" /></mesh>
        <mesh position={[0.2, 0.19, 0.08]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#efb08a" /></mesh>
      </group>
    </group>
    <mesh position={[-0.73, 1.12, 0]} rotation={[0, 0, -0.1]}><boxGeometry args={[0.09, 1.15, 0.11]} /><meshStandardMaterial color="#182538" /></mesh>
    <mesh position={[0.73, 1.12, 0]} rotation={[0, 0, 0.1]}><boxGeometry args={[0.09, 1.15, 0.11]} /><meshStandardMaterial color="#182538" /></mesh>
  </group>;
}

export function CarModel({ speed, steer, brake, signal, flashing, driverView }: CarModelProps) {
  const night = useSim((state) => state.night);
  const blink = signal !== "off" && flashing ? "#ffd447" : "#3b3210";
  const brakeLight = brake > 0 ? "#ff1838" : "#5c101a";
  return <group>
    <group visible={!driverView}>
    <mesh castShadow position={[0, 0.38, 0]}><boxGeometry args={[1.64, 0.42, 2.75]} /><meshStandardMaterial color="#246fce" metalness={0.38} roughness={0.3} /></mesh>
    <mesh castShadow position={[0, 0.61, 0.88]} rotation={[-0.04, 0, 0]}><boxGeometry args={[1.53, 0.18, 0.62]} /><meshStandardMaterial color="#1d61b7" metalness={0.35} roughness={0.28} /></mesh>
    <mesh castShadow position={[0, 0.61, -0.88]} rotation={[0.04, 0, 0]}><boxGeometry args={[1.53, 0.18, 0.56]} /><meshStandardMaterial color="#1d61b7" metalness={0.35} roughness={0.28} /></mesh>
    <mesh castShadow position={[0, 0.83, -0.1]}><boxGeometry args={[1.34, 0.5, 1.25]} /><meshStandardMaterial color="#152e49" metalness={0.15} roughness={0.18} /></mesh>
    <mesh position={[0, 0.87, 0.32]} rotation={[0, 0, 0]}><boxGeometry args={[1.16, 0.3, 0.04]} /><meshStandardMaterial color={glass} metalness={0.1} roughness={0.08} transparent opacity={0.82} /></mesh>
    <mesh position={[0, 0.87, -0.47]}><boxGeometry args={[1.16, 0.3, 0.04]} /><meshStandardMaterial color={darkGlass} metalness={0.1} roughness={0.08} transparent opacity={0.82} /></mesh>
    <mesh position={[-0.68, 0.85, -0.1]}><boxGeometry args={[0.05, 0.43, 1.1]} /><meshStandardMaterial color="#111d2d" /></mesh>
    <mesh position={[0.68, 0.85, -0.1]}><boxGeometry args={[0.05, 0.43, 1.1]} /><meshStandardMaterial color="#111d2d" /></mesh>
    <mesh position={[0, 1.1, -0.1]}><boxGeometry args={[1.34, 0.06, 1.22]} /><meshStandardMaterial color="#111d2d" /></mesh>
    <mesh position={[-0.9, 0.65, -0.18]} rotation={[0, 0, 0.08]}><boxGeometry args={[0.22, 0.12, 0.3]} /><meshStandardMaterial color="#172033" /></mesh>
    <mesh position={[0.9, 0.65, -0.18]} rotation={[0, 0, -0.08]}><boxGeometry args={[0.22, 0.12, 0.3]} /><meshStandardMaterial color="#172033" /></mesh>
    {[-0.62, 0.62].map((x) => <group key={x}>
      <mesh position={[x, 0.41, 1.39]}><boxGeometry args={[0.3, 0.16, 0.06]} /><meshStandardMaterial color={night ? "#ffffff" : "#f7f1c8"} emissive={night ? "#ffffff" : "#fff0a6"} emissiveIntensity={night ? 4 : 3} /></mesh>
      <mesh position={[x, 0.41, -1.39]}><boxGeometry args={[0.3, 0.16, 0.06]} /><meshStandardMaterial color={night ? "#d3132f" : brakeLight} emissive={night ? "#ff2838" : brakeLight} emissiveIntensity={night ? (brake > 0 ? 5 : 1.2) : (brake > 0 ? 4 : 0.4)} /></mesh>
    </group>)}
    <mesh position={[0.79, 0.5, 1.39]}><boxGeometry args={[0.18, 0.13, 0.08]} /><meshStandardMaterial color={signal === "left" ? blink : "#3b3210"} emissive={signal === "left" ? blink : "#3b3210"} emissiveIntensity={4} /></mesh><mesh position={[0.79, 0.5, -1.42]}><boxGeometry args={[0.18, 0.13, 0.08]} /><meshStandardMaterial color={signal === "left" ? blink : "#3b3210"} emissive={signal === "left" ? blink : "#3b3210"} emissiveIntensity={4} /></mesh>
    <mesh position={[-0.79, 0.5, 1.39]}><boxGeometry args={[0.18, 0.13, 0.08]} /><meshStandardMaterial color={signal === "right" ? blink : "#3b3210"} emissive={signal === "right" ? blink : "#3b3210"} emissiveIntensity={4} /></mesh><mesh position={[-0.79, 0.5, -1.42]}><boxGeometry args={[0.18, 0.13, 0.08]} /><meshStandardMaterial color={signal === "right" ? blink : "#3b3210"} emissive={signal === "right" ? blink : "#3b3210"} emissiveIntensity={4} /></mesh>
    </group>
    {night && <><spotLight position={[-0.62, 0.44, 1.48]} rotation={[0, Math.PI, 0]} color="#ffffff" intensity={7} distance={18} angle={0.34} penumbra={0.5} decay={2} castShadow={false} /><spotLight position={[0.62, 0.44, 1.48]} rotation={[0, Math.PI, 0]} color="#ffffff" intensity={7} distance={18} angle={0.34} penumbra={0.5} decay={2} castShadow={false} /></>}
    <Wheel position={[-0.82, 0.3, 0.88]} speed={speed} steer={steer} steering /><Wheel position={[0.82, 0.3, 0.88]} speed={speed} steer={steer} steering />
    <Wheel position={[-0.82, 0.3, -0.88]} speed={speed} steer={steer} steering={false} /><Wheel position={[0.82, 0.3, -0.88]} speed={speed} steer={steer} steering={false} />
    <Interior steer={steer} />
  </group>;
}
