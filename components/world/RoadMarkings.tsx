import { Text } from "@react-three/drei";
import { Shape } from "three";

type Vec3 = readonly [number, number, number];

const MARKING_Y = 0.052;
const ARROW_Y = 0.066;
const TEXT_Y = 0.08;
const markingMaterialProps = {
  polygonOffset: true,
  polygonOffsetFactor: -1,
  polygonOffsetUnits: -1,
};

const laneArrowShape = (() => {
  const shape = new Shape();
  shape.moveTo(0, 1.05);
  shape.lineTo(0.45, 0.45);
  shape.lineTo(0.17, 0.45);
  shape.lineTo(0.17, -0.92);
  shape.lineTo(-0.17, -0.92);
  shape.lineTo(-0.17, 0.45);
  shape.lineTo(-0.45, 0.45);
  shape.closePath();
  return shape;
})();

function Stripe({ position, size, color = "#f8faf5", y = MARKING_Y }: { position: Vec3; size: Vec3; color?: string; y?: number }) {
  return (
    <mesh position={[position[0], y, position[2]]}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={color} {...markingMaterialProps} />
    </mesh>
  );
}

function CenterLines() {
  const horizontalRoads = [-15, 0, 15];
  const verticalRoads = [-18, 0, 18];
  const yellow = "#f5d547";
  return (
    <group>
      {horizontalRoads.map((z) => (
        <group key={`yellow-horizontal-${z}`}>
          <Stripe position={[-0.13, 0, z]} size={[42, 0.035, 0.1]} color={yellow} />
          <Stripe position={[0.13, 0, z]} size={[42, 0.035, 0.1]} color={yellow} />
        </group>
      ))}
      {verticalRoads.map((x) => (
        <group key={`yellow-vertical-${x}`}>
          <Stripe position={[x, 0, -0.13]} size={[0.1, 0.035, 38]} color={yellow} />
          <Stripe position={[x, 0, 0.13]} size={[0.1, 0.035, 38]} color={yellow} />
        </group>
      ))}
    </group>
  );
}

function EdgeLines() {
  const horizontalRoads = [-15, 0, 15];
  const verticalRoads = [-18, 0, 18];
  return (
    <group>
      {horizontalRoads.flatMap((z) => [z - 3.62, z + 3.62]).map((z) => (
        <Stripe key={`edge-horizontal-${z}`} position={[0, 0, z]} size={[42, 0.03, 0.105]} />
      ))}
      {verticalRoads.flatMap((x) => [x - 3.62, x + 3.62]).map((x) => (
        <Stripe key={`edge-vertical-${x}`} position={[x, 0, 0]} size={[0.105, 0.03, 38]} />
      ))}
    </group>
  );
}

function ArrowMark({ position, rotation = 0 }: { position: Vec3; rotation?: number }) {
  return (
    <mesh position={[position[0], ARROW_Y, position[2]]} rotation={[Math.PI / 2, rotation, 0]}>
      <shapeGeometry args={[laneArrowShape]} />
      <meshBasicMaterial color="#f8faf5" {...markingMaterialProps} />
    </mesh>
  );
}

function TurnArrow({ position, rotation = 0, mirror = false }: { position: Vec3; rotation?: number; mirror?: boolean }) {
  return (
    <group position={[position[0], ARROW_Y, position[2]]} rotation={[0, rotation, 0]} scale={[mirror ? -1 : 1, 1, 1]}>
      <Stripe position={[0, 0, -0.32]} size={[0.2, 0.025, 1.1]} y={0} />
      <Stripe position={[0.37, 0, 0.2]} size={[0.2, 0.025, 0.82]} y={0} />
      <Stripe position={[0.72, 0, 0.2]} size={[0.2, 0.025, 0.38]} y={0} />
      <Stripe position={[0.78, 0, 0.36]} size={[0.2, 0.025, 0.38]} y={0} />
    </group>
  );
}

function LaneArrows() {
  const arrows: Array<{ position: Vec3; rotation: number }> = [];
  const roadCoordinates = [-15, 0, 15];
  for (const z of roadCoordinates) {
    for (const x of [-11, 11]) {
      arrows.push({ position: [x, 0, z - 1.78], rotation: Math.PI / 2 });
      arrows.push({ position: [x, 0, z + 1.78], rotation: -Math.PI / 2 });
    }
  }
  for (const x of [-18, 0, 18]) {
    for (const z of [-10, 10]) {
      arrows.push({ position: [x - 1.78, 0, z], rotation: 0 });
      arrows.push({ position: [x + 1.78, 0, z], rotation: Math.PI });
    }
  }
  return <group>{arrows.map((arrow, index) => <ArrowMark key={`lane-arrow-${index}`} {...arrow} />)}</group>;
}

function TurnArrows() {
  return (
    <group>
      <TurnArrow position={[3.15, 0, -1.8]} rotation={Math.PI} />
      <TurnArrow position={[-3.15, 0, 1.8]} rotation={0} mirror />
      <TurnArrow position={[1.8, 0, 3.15]} rotation={-Math.PI / 2} />
      <TurnArrow position={[-1.8, 0, -3.15]} rotation={Math.PI / 2} mirror />
    </group>
  );
}

function Crosswalk({ position, orientation }: { position: Vec3; orientation: "horizontal" | "vertical" }) {
  return (
    <group position={position}>
      {Array.from({ length: 5 }, (_, index) => {
        const offset = (index - 2) * 0.42;
        const size: Vec3 = orientation === "horizontal" ? [0.22, 0.035, 5.8] : [5.8, 0.035, 0.22];
        const stripePosition: Vec3 = orientation === "horizontal" ? [offset, 0, 0] : [0, 0, offset];
        return <Stripe key={index} position={stripePosition} size={size} y={0.075} />;
      })}
    </group>
  );
}

function StopBar({ position, orientation }: { position: Vec3; orientation: "horizontal" | "vertical" }) {
  const size: Vec3 = orientation === "horizontal" ? [0.28, 0.04, 6.7] : [6.7, 0.04, 0.28];
  return <Stripe position={position} size={size} y={0.073} />;
}

function Alto({ position, rotation = 0 }: { position: Vec3; rotation?: number }) {
  return (
    <Text
      position={[position[0], TEXT_Y, position[2]]}
      rotation={[-Math.PI / 2, 0, rotation]}
      fontSize={0.72}
      anchorX="center"
      anchorY="middle"
      color="#f8faf5"
      depthOffset={-1}
    >
      ALTO
    </Text>
  );
}

export function RoadMarkings() {
  return (
    <group>
      <CenterLines />
      <EdgeLines />
      <LaneArrows />
      <TurnArrows />
      <Crosswalk position={[-3.35, 0, 0]} orientation="horizontal" />
      <Crosswalk position={[3.35, 0, 0]} orientation="horizontal" />
      <Crosswalk position={[0, 0, -3.35]} orientation="vertical" />
      <Crosswalk position={[0, 0, 3.35]} orientation="vertical" />
      <StopBar position={[-5.15, 0, 0]} orientation="horizontal" />
      <StopBar position={[5.15, 0, 0]} orientation="horizontal" />
      <StopBar position={[0, 0, -5.15]} orientation="vertical" />
      <StopBar position={[0, 0, 5.15]} orientation="vertical" />
      <Alto position={[-6.4, 0, 0]} rotation={Math.PI} />
      <Alto position={[6.4, 0, 0]} />
      <Alto position={[0, 0, -6.4]} rotation={-Math.PI / 2} />
      <Alto position={[0, 0, 6.4]} rotation={Math.PI / 2} />
    </group>
  );
}
