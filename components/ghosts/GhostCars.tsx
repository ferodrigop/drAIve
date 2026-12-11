"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { useSim } from "@/lib/sim/state";
import { createClient } from "@/lib/supabase/client";

type GhostPayload = {
  id: string;
  name: string;
  hue: number;
  x: number;
  z: number;
  heading: number;
  speedKmh: number;
};

type GhostPeer = GhostPayload & { updatedAt: number };

const peers = new Map<string, GhostPeer>();
let ghostCount = 0;
const countListeners = new Set<() => void>();

function setGhostCount(next: number) {
  if (next === ghostCount) return;
  ghostCount = next;
  countListeners.forEach((listener) => listener());
}

function subscribeGhostCount(listener: () => void) {
  countListeners.add(listener);
  return () => countListeners.delete(listener);
}

function getGhostCount() {
  return ghostCount;
}

function angleLerp(current: number, target: number, amount: number) {
  const difference = THREE.MathUtils.euclideanModulo(target - current + Math.PI, Math.PI * 2) - Math.PI;
  return current + difference * amount;
}

function GhostCar({ peer }: { peer: GhostPeer }) {
  const car = useRef<THREE.Group>(null);
  const initialized = useRef(false);
  const color = `hsl(${peer.hue} 85% 55%)`;

  useFrame((_, delta) => {
    if (!car.current) return;
    if (!initialized.current) {
      car.current.position.set(peer.x, 0.3, peer.z);
      car.current.rotation.y = peer.heading;
      initialized.current = true;
    }
    const amount = 1 - Math.exp(-8 * delta);
    car.current.position.x = THREE.MathUtils.lerp(car.current.position.x, peer.x, amount);
    car.current.position.z = THREE.MathUtils.lerp(car.current.position.z, peer.z, amount);
    car.current.rotation.y = angleLerp(car.current.rotation.y, peer.heading, amount);
  });

  return (
    <group ref={car}>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[1.2, 0.35, 2.1]} />
        <meshStandardMaterial color={color} transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, 0.45, -0.1]}>
        <boxGeometry args={[0.82, 0.28, 0.95]} />
        <meshStandardMaterial color={color} transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, 0.38, 0.82]}>
        <boxGeometry args={[0.75, 0.12, 0.25]} />
        <meshStandardMaterial color="#fef3c7" transparent opacity={0.45} />
      </mesh>
      <Html position={[0, 1.05, 0]} center distanceFactor={8} style={{ pointerEvents: "none", whiteSpace: "nowrap" }}>
        <span style={{ borderRadius: 5, background: "#111827aa", color: "white", font: "700 11px Arial", padding: "3px 6px" }}>
          {peer.name}
        </span>
      </Html>
    </group>
  );
}

export function GhostCars() {
  const [visiblePeers, setVisiblePeers] = useState<GhostPeer[]>([]);

  useEffect(() => {
    const supabase = createClient();
    const id = crypto.randomUUID();
    const nickname = window.sessionStorage.getItem("draive-nickname")?.trim();
    const name = nickname || `Conductor ${Math.floor(10 + Math.random() * 90)}`;
    const hue = Math.floor(Math.random() * 360);
    const channel = supabase.channel("ghosts", { config: { broadcast: { self: false } } });
    let mounted = true;

    const broadcastPosition = () => {
      const sim = useSim.getState();
      const payload: GhostPayload = {
        id,
        name,
        hue,
        x: sim.position[0],
        z: sim.position[2],
        heading: sim.heading,
        speedKmh: sim.speedKmh,
      };
      void channel.send({ type: "broadcast", event: "ghost", payload });
    };

    channel.on("broadcast", { event: "ghost" }, ({ payload }: { payload: GhostPayload }) => {
      if (!mounted || !payload || payload.id === id || typeof payload.id !== "string") return;
      peers.set(payload.id, { ...payload, updatedAt: Date.now() });
      setVisiblePeers(Array.from(peers.values()));
      setGhostCount(peers.size);
    });
    void channel.subscribe();

    const broadcastTimer = window.setInterval(broadcastPosition, 150);
    const cleanupTimer = window.setInterval(() => {
      const cutoff = Date.now() - 3000;
      let changed = false;
      peers.forEach((peer, peerId) => {
        if (peer.updatedAt < cutoff) {
          peers.delete(peerId);
          changed = true;
        }
      });
      if (changed) {
        setVisiblePeers(Array.from(peers.values()));
        setGhostCount(peers.size);
      }
    }, 1000);

    return () => {
      mounted = false;
      window.clearInterval(broadcastTimer);
      window.clearInterval(cleanupTimer);
      peers.clear();
      setGhostCount(0);
      void supabase.removeChannel(channel);
    };
  }, []);

  return <group>{visiblePeers.map((peer) => <GhostCar key={peer.id} peer={peer} />)}</group>;
}

export function GhostCount() {
  const count = useSyncExternalStore(subscribeGhostCount, getGhostCount, () => 0);
  return <span>{count} conductores en la pista</span>;
}
