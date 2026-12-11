"use client";

import { useEffect, useRef, useState } from "react";
import { type Controls, type Signal, useSim } from "@/lib/sim/state";

export type ScenarioStep = {
  duration: number;
  caption: string;
  detail?: string;
  controls: Controls;
  signal?: Signal;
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

type ScenarioPlayerProps = { scenario: Scenario; onExit: () => void };

export function ScenarioPlayer({ scenario, onExit }: ScenarioPlayerProps) {
  const set = useSim((state) => state.set);
  const speed = useSim((state) => state.speedKmh);
  const signal = useSim((state) => state.signal);
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [interactionDone, setInteractionDone] = useState(false);
  const [complete, setComplete] = useState(false);
  const [paused, setPaused] = useState(false);
  const stepRef = useRef(0);
  const elapsedRef = useRef(0);
  const doneRef = useRef(false);
  const pausedRef = useRef(false);
  const interactionRef = useRef(false);

  useEffect(() => {
    set({ controls: { throttle: 0, brake: 0, steer: 0 }, signal: "off", mode: "learn" });
    const onKeyDown = (event: KeyboardEvent) => {
      const current = scenario.steps[stepRef.current];
      if (current?.waitFor && event.key.toLowerCase() === current.waitFor.key.toLowerCase()) {
        interactionRef.current = true;
        setInteractionDone(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    let animationFrame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.08);
      previous = now;
      const current = scenario.steps[stepRef.current];
      if (!doneRef.current && current && !pausedRef.current) {
        const waiting = current.waitFor && !interactionRef.current;
        const nextControls = waiting ? { throttle: 0, brake: 0.15, steer: 0 } : current.controls;
        set({ controls: nextControls, signal: current.signal ?? "off" });
        if (!waiting) {
          elapsedRef.current += delta;
          setElapsed(elapsedRef.current);
          if (elapsedRef.current >= current.duration) {
            const nextIndex = stepRef.current + 1;
            if (nextIndex >= scenario.steps.length) {
              doneRef.current = true;
              setComplete(true);
              set({ controls: { throttle: 0, brake: 0, steer: 0 }, signal: "off" });
            } else {
              stepRef.current = nextIndex;
              elapsedRef.current = 0;
              interactionRef.current = false;
              setStepIndex(nextIndex);
              setElapsed(0);
              setInteractionDone(false);
            }
          }
        }
      }
      animationFrame = window.requestAnimationFrame(tick);
    };
    animationFrame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("keydown", onKeyDown);
      set({ controls: { throttle: 0, brake: 0, steer: 0 }, signal: "off" });
    };
  }, [scenario, set]);

  const current = scenario.steps[stepIndex];
  const totalDuration = scenario.steps.reduce((sum, step) => sum + step.duration, 0);
  const completedDuration = scenario.steps.slice(0, stepIndex).reduce((sum, step) => sum + step.duration, 0);
  const progress = complete ? 100 : Math.min(100, ((completedDuration + elapsed) / totalDuration) * 100);
  const waiting = Boolean(current?.waitFor && !interactionDone && !complete);

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none", color: "#fff", fontFamily: "Arial, sans-serif" }}>
      <div style={{ position: "absolute", top: 18, left: "50%", transform: "translateX(-50%)", width: "min(680px, calc(100% - 36px))", pointerEvents: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#081735ee", border: "1px solid #ffffff2b", borderRadius: 18, padding: "13px 16px", boxShadow: "0 14px 40px #00102d55" }}>
          <span style={{ fontSize: 28 }}>{scenario.emoji}</span>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#9fb5dc", fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5 }}>Escenario guiado · {stepIndex + 1}/{scenario.steps.length}</div>
            <strong style={{ fontSize: 16 }}>{scenario.title}</strong>
          </div>
          <button onClick={() => { pausedRef.current = !pausedRef.current; setPaused(pausedRef.current); }} style={{ border: "1px solid #ffffff44", background: paused ? "#f6d365" : "transparent", color: paused ? "#17213e" : "#fff", borderRadius: 10, padding: "8px 10px", cursor: "pointer", fontWeight: 800 }}>{paused ? "▶ Seguir" : "Ⅱ Pausar"}</button>
          <button onClick={onExit} style={{ border: "1px solid #ffffff44", background: "transparent", color: "#fff", borderRadius: 10, padding: "8px 10px", cursor: "pointer" }}>Salir</button>
        </div>
        <div style={{ height: 5, background: "#ffffff38", borderRadius: 10, margin: "8px 3px 0", overflow: "hidden" }}><div style={{ height: "100%", width: `${progress}%`, background: scenario.color, transition: "width .15s linear" }} /></div>
      </div>

      <div style={{ position: "absolute", left: "50%", bottom: 34, transform: "translateX(-50%)", width: "min(700px, calc(100% - 36px))", pointerEvents: "auto" }}>
        {complete ? (
          <div style={{ background: "#092b26f2", border: "1px solid #53e0ad88", borderRadius: 20, padding: "18px 20px", textAlign: "center", boxShadow: "0 12px 34px #00102d66" }}>
            <div style={{ fontSize: 28 }}>✨</div><strong style={{ display: "block", fontSize: 20, marginTop: 4 }}>¡Escenario completado!</strong>
            <span style={{ color: "#b9ddd4", fontSize: 13 }}>Ya viste la secuencia. Probá otro escenario para seguir practicando.</span>
            <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 14 }}><button onClick={onExit} style={primaryButton}>Elegir otro</button><a href="/drive" style={secondaryButton}>Ir a conducir</a></div>
          </div>
        ) : (
          <div style={{ background: "#081735ee", border: `1px solid ${waiting ? "#f6d365aa" : "#ffffff2b"}`, borderRadius: 20, padding: "16px 20px", boxShadow: "0 12px 34px #00102d66" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1 }}><div style={{ color: "#9fb5dc", fontSize: 11, textTransform: "uppercase", letterSpacing: 1.4, marginBottom: 5 }}>{waiting ? "Tu turno" : "Mirá y aprendé"}</div><div style={{ fontWeight: 800, fontSize: 19, lineHeight: 1.2 }}>{current?.caption}</div>{current?.detail && <div style={{ color: "#b9c8e2", marginTop: 6, fontSize: 13 }}>{current.detail}</div>}</div>
              <div style={{ minWidth: 70, textAlign: "right" }}><div style={{ color: "#9fb5dc", fontSize: 10 }}>VELOCIDAD</div><strong style={{ fontSize: 25 }}>{speed}</strong><span style={{ fontSize: 11 }}> km/h</span></div>
            </div>
            {waiting && <div style={{ marginTop: 13, padding: "10px 13px", borderRadius: 12, background: "#f6d3651c", color: "#ffe8a3", fontWeight: 800, fontSize: 14 }}>⌨️ {current.waitFor?.prompt}</div>}
            {signal !== "off" && <div style={{ marginTop: 10, color: "#ffd84d", fontSize: 12 }}>● Direccional {signal === "right" ? "derecha" : "izquierda"} activa</div>}
          </div>
        )}
      </div>
    </div>
  );
}

const primaryButton: React.CSSProperties = { border: 0, background: "#f6d365", color: "#17213e", borderRadius: 11, padding: "10px 14px", fontWeight: 800, cursor: "pointer" };
const secondaryButton: React.CSSProperties = { border: "1px solid #ffffff44", background: "transparent", color: "#fff", borderRadius: 11, padding: "9px 14px", fontWeight: 700, textDecoration: "none" };
