"use client";

import type { ReactNode } from "react";
import { useSim } from "@/lib/sim/state";

type Vec3 = readonly [number, number, number];

const pastelFacades = ["#f7c6a3", "#b9e3c6", "#f4b6c2", "#f8df9e", "#b9d9f2"];
const roofColors = ["#9b7653", "#7c8790", "#a65f43", "#6e7880"];

function Sidewalk({ orientation, position, length }: { orientation: "horizontal" | "vertical"; position: Vec3; length: number }) {
  const size: Vec3 = orientation === "horizontal" ? [length, 0.16, 1.35] : [1.35, 0.16, length];
  const curbSize: Vec3 = orientation === "horizontal" ? [length, 0.2, 0.16] : [0.16, 0.2, length];
  const curbOffset: Vec3 = orientation === "horizontal" ? [0, 0.1, position[2] > 0 ? -0.72 : 0.72] : [position[0] > 0 ? -0.72 : 0.72, 0.1, 0];
  return (
    <group position={position}>
      <mesh receiveShadow position={[0, 0.08, 0]}>
        <boxGeometry args={size} />
        <meshStandardMaterial color="#d6c8aa" />
      </mesh>
      <mesh receiveShadow position={curbOffset}>
        <boxGeometry args={curbSize} />
        <meshStandardMaterial color="#b8b3a5" />
      </mesh>
    </group>
  );
}

function Building({ position, width, depth, height, color, roofColor, night }: { position: Vec3; width: number; depth: number; height: number; color: string; roofColor: string; night: boolean }) {
  const windows = [-0.32, 0.32];
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh castShadow position={[0, height + 0.58, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[Math.max(width, depth) * 0.76, 1.2, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.82} metalness={0.22} />
      </mesh>
      {windows.map((x) => (
        <mesh key={`front-${x}`} position={[x * width, height * 0.58, depth / 2 + 0.025]}>
          <boxGeometry args={[0.42, 0.46, 0.04]} />
          <meshStandardMaterial color={night ? "#ffe68a" : "#9ad7e8"} emissive={night ? "#ffd45c" : "#315b69"} emissiveIntensity={night ? 2.2 : 0.18} />
        </mesh>
      ))}
      {windows.map((x) => (
        <mesh key={`side-${x}`} position={[width / 2 + 0.025, height * 0.58, x * depth]}>
          <boxGeometry args={[0.04, 0.46, 0.42]} />
          <meshStandardMaterial color={night ? "#ffe68a" : "#9ad7e8"} emissive={night ? "#ffd45c" : "#315b69"} emissiveIntensity={night ? 2.2 : 0.18} />
        </mesh>
      ))}
      <mesh position={[0, 0.55, depth / 2 + 0.03]}>
        <boxGeometry args={[0.5, 1.05, 0.05]} />
        <meshStandardMaterial color="#80583e" />
      </mesh>
    </group>
  );
}

function RoundTree({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 1.45, 7]} />
        <meshStandardMaterial color="#765137" />
      </mesh>
      <mesh castShadow position={[0, 1.72, 0]}>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshStandardMaterial color="#368b55" flatShading />
      </mesh>
      <mesh castShadow position={[0.55, 1.5, 0.22]} scale={0.62}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#4aa862" flatShading />
      </mesh>
    </group>
  );
}

function Palm({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 1.8, 0]} rotation={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 3.6, 7]} />
        <meshStandardMaterial color="#8b633f" />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index * Math.PI * 2) / 6;
        return (
          <mesh key={index} castShadow position={[Math.cos(angle) * 0.52, 3.62, Math.sin(angle) * 0.52]} rotation={[0.18, angle, -0.42]}>
            <coneGeometry args={[0.18, 1.7, 4]} />
            <meshStandardMaterial color={index % 2 ? "#2f874e" : "#3d9c5a"} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

function StreetLamp({ position, rotation = 0, night, lit }: { position: Vec3; rotation?: number; night: boolean; lit: boolean }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.055, 0.08, 3.3, 7]} />
        <meshStandardMaterial color="#344255" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0.22, 3.22, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.48, 0.07, 0.07]} />
        <meshStandardMaterial color="#344255" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0.42, 3.14, 0]}>
        <sphereGeometry args={[0.13, 8, 6]} />
        <meshStandardMaterial color={night ? "#fff1b0" : "#ffeaa3"} emissive={night ? "#ffbf5f" : "#f6c85f"} emissiveIntensity={night ? 3 : 0.7} />
      </mesh>
      {night && lit && <pointLight position={[0.42, 3.14, 0]} color="#ffbd66" intensity={1.1} distance={7} decay={2} castShadow={false} />}
    </group>
  );
}

function ParkedCar({ position, color, rotation = 0 }: { position: Vec3; color: string; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 0.27, 0]}>
        <boxGeometry args={[1.45, 0.48, 2.45]} />
        <meshStandardMaterial color={color} metalness={0.25} roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, 0.62, -0.08]}>
        <boxGeometry args={[1.1, 0.42, 1.05]} />
        <meshStandardMaterial color="#b8dce4" roughness={0.18} />
      </mesh>
      {[-0.58, 0.58].map((x) => [-0.72, 0.72].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 0.16, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.15, 10]} />
          <meshStandardMaterial color="#202832" />
        </mesh>
      )))}
    </group>
  );
}

function Crosswalk() {
  return (
    <group position={[0, 0.075, 0]}>
      {Array.from({ length: 6 }, (_, index) => (
        <mesh key={`north-${index}`} position={[0, 0, -1.5 + index * 0.6]}>
          <boxGeometry args={[5.9, 0.035, 0.3]} />
          <meshBasicMaterial color="#f8f4dc" />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, index) => (
        <mesh key={`east-${index}`} position={[-1.5 + index * 0.6, 0.01, 0]}>
          <boxGeometry args={[0.3, 0.035, 5.9]} />
          <meshBasicMaterial color="#f8f4dc" />
        </mesh>
      ))}
    </group>
  );
}

function Cloud({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const puffs: Vec3[] = [[-1.25, 0, 0], [0, 0.25, 0], [1.15, 0.02, 0], [0.45, -0.05, 0.45]];
  return (
    <group position={position} scale={scale}>
      {puffs.map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]}>
          <sphereGeometry args={[0.85 + (index % 2) * 0.16, 8, 6]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.72} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Volcano() {
  return (
    <group position={[0, 0, -51]}>
      <mesh position={[0, 7, 0]} scale={[1.55, 1, 0.68]}>
        <coneGeometry args={[10, 14, 7]} />
        <meshStandardMaterial color="#315b5b" flatShading />
      </mesh>
      <mesh position={[-10, 4.2, 0.3]} scale={[1.15, 1, 0.62]}>
        <coneGeometry args={[6.3, 8.2, 6]} />
        <meshStandardMaterial color="#3d6a62" flatShading />
      </mesh>
      <mesh position={[7, 3.2, 0.8]} scale={[0.7, 1, 0.55]}>
        <coneGeometry args={[4.6, 6.2, 6]} />
        <meshStandardMaterial color="#456f65" flatShading />
      </mesh>
    </group>
  );
}

function DetailsGroup({ children }: { children: ReactNode }) {
  return <group>{children}</group>;
}

export function WorldDetails() {
  const night = useSim((state) => state.night);
  const roadHalfWidth = 4;
  const sidewalkOffset = roadHalfWidth + 1.2;
  const sidewalks = [
    // Center roads: stop before every crossing road.
    ["horizontal", [0, 0, -sidewalkOffset], 9.4, -9.3], ["horizontal", [0, 0, -sidewalkOffset], 9.4, 9.3],
    ["horizontal", [0, 0, sidewalkOffset], 9.4, -9.3], ["horizontal", [0, 0, sidewalkOffset], 9.4, 9.3],
    ["vertical", [-sidewalkOffset, 0, 0], 5.8, -7.5], ["vertical", [-sidewalkOffset, 0, 0], 5.8, 7.5],
    ["vertical", [sidewalkOffset, 0, 0], 5.8, -7.5], ["vertical", [sidewalkOffset, 0, 0], 5.8, 7.5],
    // Inner loop edges: leave gaps at the center crossing and the corners.
    ["horizontal", [0, 0, -15 + sidewalkOffset], 9.4, -9.3], ["horizontal", [0, 0, -15 + sidewalkOffset], 9.4, 9.3],
    ["horizontal", [0, 0, 15 - sidewalkOffset], 9.4, -9.3], ["horizontal", [0, 0, 15 - sidewalkOffset], 9.4, 9.3],
    ["vertical", [-18 + sidewalkOffset, 0, 0], 5.8, -7.5], ["vertical", [-18 + sidewalkOffset, 0, 0], 5.8, 7.5],
    ["vertical", [18 - sidewalkOffset, 0, 0], 5.8, -7.5], ["vertical", [18 - sidewalkOffset, 0, 0], 5.8, 7.5],
    // Outer loop edges remain clear of the perpendicular roads.
    ["horizontal", [0, 0, -15 - sidewalkOffset], 42, 0], ["horizontal", [0, 0, 15 + sidewalkOffset], 42, 0],
    ["vertical", [-18 - sidewalkOffset, 0, 0], 38, 0], ["vertical", [18 + sidewalkOffset, 0, 0], 38, 0],
  ] as const;
  const cornerSidewalks: Vec3[] = [
    [-22.1, 0, -20.2], [-22.1, 0, 20.2], [22.1, 0, -20.2], [22.1, 0, 20.2],
  ];
  const buildings = [
    { position: [-29, 0, -24] as Vec3, width: 5.8, depth: 4.8, height: 4.2 },
    { position: [-29, 0, 24] as Vec3, width: 5.8, depth: 5.3, height: 5.2 },
    { position: [29, 0, -24] as Vec3, width: 6.2, depth: 5, height: 3.8 },
    { position: [29, 0, 24] as Vec3, width: 5.5, depth: 5.3, height: 5.6 },
    { position: [-11, 0, -24] as Vec3, width: 5.2, depth: 4.2, height: 3.4 },
    { position: [12, 0, 24] as Vec3, width: 5.8, depth: 4.5, height: 4.5 },
  ];
  const roundTrees: Array<[Vec3, number]> = [
    [[-5, 0, -23], 0.72], [[8, 0, -23], 0.9], [[-5, 0, 23], 0.8], [[17, 0, 23], 0.72],
    [[-17, 0, 23], 0.86], [[-27, 0, -12], 0.85], [[27, 0, 12], 0.9],
  ];
  const palms: Array<[Vec3, number]> = [
    [[-34, 0, -9], 0.9], [[34, 0, 9], 1], [[-34, 0, 10], 0.78], [[34, 0, -10], 0.82],
  ];
  const lamps: Array<[Vec3, number]> = [
    [[-10, 0, -9.8], 0], [[10, 0, -9.8], 0], [[-10, 0, 9.8], Math.PI], [[10, 0, 9.8], Math.PI],
    [[-12.8, 0, -8], Math.PI / 2], [[-12.8, 0, 8], Math.PI / 2], [[12.8, 0, -8], -Math.PI / 2], [[12.8, 0, 8], -Math.PI / 2],
    [[-14, 0, -21.2], 0], [[0, 0, -21.2], 0], [[14, 0, -21.2], 0],
    [[-14, 0, 21.2], Math.PI], [[0, 0, 21.2], Math.PI], [[14, 0, 21.2], Math.PI],
    [[-24.2, 0, -12], Math.PI / 2], [[-24.2, 0, 0], Math.PI / 2], [[-24.2, 0, 12], Math.PI / 2],
    [[24.2, 0, -12], -Math.PI / 2], [[24.2, 0, 0], -Math.PI / 2], [[24.2, 0, 12], -Math.PI / 2],
  ];

  return (
    <DetailsGroup>
      <fog attach="fog" args={[night ? "#0b1430" : "#b9e8ff", 42, 96]} />
      {sidewalks.map(([orientation, basePosition, length, center], index) => {
        const position: Vec3 = orientation === "horizontal" ? [center, basePosition[1], basePosition[2]] : [basePosition[0], basePosition[1], center];
        return <Sidewalk key={index} orientation={orientation} position={position} length={length} />;
      })}
      {cornerSidewalks.map((position, index) => (
        <mesh key={`corner-sidewalk-${index}`} receiveShadow position={[position[0], 0.08, position[2]]}>
          <boxGeometry args={[2.2, 0.16, 2.2]} />
          <meshStandardMaterial color="#d6c8aa" />
        </mesh>
      ))}
      <Crosswalk />
      {buildings.map((building, index) => (
        <Building key={index} {...building} night={night} color={pastelFacades[index % pastelFacades.length]} roofColor={roofColors[index % roofColors.length]} />
      ))}
      {roundTrees.map(([position, scale], index) => <RoundTree key={`tree-${index}`} position={position} scale={scale} />)}
      {palms.map(([position, scale], index) => <Palm key={`palm-${index}`} position={position} scale={scale} />)}
      {lamps.map(([position, rotation], index) => <StreetLamp key={`lamp-${index}`} position={position} rotation={rotation} night={night} lit={index < 6} />)}
      <ParkedCar position={[-8, 0, -7]} color="#e66c58" rotation={Math.PI / 2} />
      <ParkedCar position={[8, 0, 7]} color="#f2c84b" rotation={-Math.PI / 2} />
      <ParkedCar position={[25.7, 0, -7]} color="#6a9ee8" />
      <Volcano />
      <Cloud position={[-17, 18, -36]} scale={1.2} />
      <Cloud position={[17, 21, -29]} scale={0.95} />
      <Cloud position={[31, 16, -9]} scale={0.75} />
    </DetailsGroup>
  );
}
