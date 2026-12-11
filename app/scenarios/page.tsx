"use client";

import { useState } from "react";
import { Simulator } from "@/components/sim/Simulator";
import { ScenarioPlayer, type Scenario } from "@/components/scenarios/ScenarioPlayer";

const scenarios: Scenario[] = [
  {
    id: "right-turn", title: "Girar a la derecha con direccional", summary: "Aprendé a señalizar con tiempo y entrar a la esquina con control.", emoji: "↗️", color: "#f6d365",
    steps: [
      { id: "approach", caption: "Primero mirá el espejo…", detail: "El piloto automático busca el carril derecho y mantiene el control." },
      { id: "signal", caption: "Activá la direccional 30 m antes…", detail: "La señal avisa a las demás personas qué vas a hacer.", waitFor: { key: "e", prompt: "Presioná E para practicar la direccional derecha" } },
      { id: "corner", caption: "Reducí suavemente y girá a la derecha.", detail: "Entrá a tu carril sin cortar la esquina." },
      { id: "after", caption: "Enderezá el volante al terminar el giro.", detail: "La direccional se apaga después de completar el giro." },
    ],
  },
  {
    id: "stop-sign", title: "Alto total en la señal de PARE", summary: "Practicá frenar por completo, observar y continuar con seguridad.", emoji: "🛑", color: "#ff7b72",
    steps: [
      { id: "approach", caption: "Observá la señal de PARE con anticipación.", detail: "El piloto automático lee el próximo evento y prepara la detención." },
      { id: "brake", caption: "Frená de forma progresiva…", detail: "La detención será completa, 2 m antes de la línea." },
      { id: "wait", caption: "Alto total: mirá a ambos lados.", detail: "Mirá a ambos lados antes de continuar." },
      { id: "continue", caption: "Está libre: soltá el freno y avanzá.", detail: "El piloto automático continúa cuando termina la espera." },
    ],
  },
  {
    id: "traffic-light", title: "Semáforo en amarillo y rojo", summary: "Entendé cuándo bajar la velocidad y detenerte ante la luz roja.", emoji: "🚦", color: "#7dd3fc",
    steps: [
      { id: "approach", caption: "Vas acercándote al semáforo en verde.", detail: "Mantené una velocidad que te permita reaccionar." },
      { id: "caution", caption: "Cambió a amarillo: dejá de acelerar.", detail: "El amarillo anuncia que debés detenerte si podés hacerlo con seguridad." },
      { id: "wait", caption: "Está en rojo: frená completamente.", detail: "Esperá la señal verde antes de cruzar la intersección." },
      { id: "continue", caption: "La señal está verde: continuá.", detail: "Avanzá con control y mantené tu carril." },
    ],
  },
];

export default function ScenariosPage() {
  const [selected, setSelected] = useState<Scenario | null>(null);
  if (selected) return <main style={{ position: "fixed", inset: 0, background: "#9ed8ff" }}><Simulator /><ScenarioPlayer key={selected.id} scenario={selected} onExit={() => setSelected(null)} /></main>;

  return <main style={{ minHeight: "100vh", background: "linear-gradient(145deg, #091634 0%, #102653 55%, #1d4770 100%)", color: "#fff", padding: "clamp(24px, 6vw, 72px) clamp(18px, 7vw, 100px)", fontFamily: "Arial, sans-serif" }}>
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <a href="/drive" style={{ color: "#b8d2ff", textDecoration: "none", fontSize: 14 }}>← Volver a conducir</a>
      <div style={{ maxWidth: 730, marginTop: 42 }}><div style={{ color: "#f6d365", fontSize: 12, letterSpacing: 2, fontWeight: 800, textTransform: "uppercase" }}>drAIve · watch & learn</div><h1 style={{ fontSize: "clamp(38px, 6vw, 70px)", lineHeight: 0.98, margin: "14px 0 18px", letterSpacing: -2 }}>Escenarios que<br /><span style={{ color: "#9ed8ff" }}>te enseñan.</span></h1><p style={{ color: "#c3d1e9", fontSize: 18, lineHeight: 1.5, maxWidth: 600 }}>Mirá cómo se resuelven situaciones reales de manejo. En momentos clave, tomá el control y aprendé haciendo.</p></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(245px, 1fr))", gap: 18, marginTop: 48 }}>{scenarios.map((scenario, index) => <button key={scenario.id} disabled={index > 0} onClick={() => setSelected(scenario)} style={{ opacity: index > 0 ? 0.45 : 1, textAlign: "left", color: "#fff", background: "#ffffff0e", border: "1px solid #ffffff20", borderRadius: 22, padding: 22, cursor: index > 0 ? "not-allowed" : "pointer", minHeight: 235, transition: "transform .2s, background .2s" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}><span style={{ fontSize: 36 }}>{scenario.emoji}</span><span style={{ color: scenario.color, fontSize: 12, fontWeight: 800 }}>0{index + 1}</span></div><h2 style={{ fontSize: 20, lineHeight: 1.15, margin: "28px 0 10px" }}>{scenario.title}</h2><p style={{ color: "#b9c8e2", fontSize: 14, lineHeight: 1.45, margin: 0 }}>{scenario.summary}</p><div style={{ color: scenario.color, fontWeight: 800, fontSize: 13, marginTop: 20 }}>{index > 0 ? "Próximamente" : "Ver escenario →"}</div></button>)}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 38, color: "#abc0df", fontSize: 13 }}><span>🎬 Demostración paso a paso</span><span>⌨️ Interacciones con teclado</span><span>🚗 Simulador 3D en vivo</span></div>
    </div>
  </main>;
}
