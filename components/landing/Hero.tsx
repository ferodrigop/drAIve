import Link from "next/link";

const rules = [
  { number: "01", label: "Direccionales", detail: "Señalizá cada giro." },
  { number: "02", label: "Velocidad", detail: "Mantené el control." },
  { number: "03", label: "Altos y luces", detail: "Leé la calle." },
];

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-[#eee8d5]/10 bg-[#151713] px-5 pb-14 pt-5 text-[#f4f0e4] sm:px-8 lg:px-12 lg:pb-20">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(circle_at_82%_16%,rgba(247,190,44,.18),transparent_23%),radial-gradient(circle_at_12%_65%,rgba(111,128,87,.13),transparent_30%)]" />
      <div className="pointer-events-none absolute -right-32 top-32 -z-10 h-[520px] w-[38%] rotate-[18deg] border-x-[46px] border-[#f6c12e]/[.06]" />

      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-[#eee8d5]/15 pb-4">
          <Link href="/" className="group flex items-center gap-3" aria-label="drAIve, inicio">
            <span className="grid size-10 place-items-center rounded-sm bg-[#f6c12e] font-mono text-sm font-black text-[#151713] shadow-[4px_4px_0_#78611b] transition group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:shadow-none">D/</span>
            <span className="text-xl font-black tracking-[-.06em]">dr<span className="text-[#f6c12e]">AI</span>ve</span>
          </Link>
          <div className="flex items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-[.22em] text-[#b6b39f]">
            <span className="hidden sm:inline">SV · 001 / BETA</span>
            <span className="flex items-center gap-2"><i className="size-2 rounded-full bg-[#99b86a] shadow-[0_0_12px_#99b86a]" /> En línea</span>
          </div>
        </header>

        <div className="grid items-center gap-14 pt-14 lg:grid-cols-[1.05fr_.95fr] lg:gap-10 lg:pt-20">
          <div>
            <p className="mb-6 flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-[.22em] text-[#f6c12e]"><span className="h-px w-8 bg-[#f6c12e]" /> Ruta de aprendizaje</p>
            <h1 className="max-w-2xl text-[3.65rem] font-black leading-[.88] tracking-[-.075em] sm:text-7xl lg:text-[6.4rem]">
              Manejá bien.<br /><span className="text-[#f6c12e]">Sin riesgo.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-7 text-[#c8c4b5] sm:text-xl">
              El simulador de manejo 3D que vive en tu navegador. Practicá <strong className="font-bold text-[#f4f0e4]">direccionales, velocidad, altos y semáforos</strong> antes de salir a la calle.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/drive" className="group inline-flex items-center gap-4 rounded-sm bg-[#f6c12e] px-6 py-4 text-base font-black text-[#151713] shadow-[5px_5px_0_#78611b] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#78611b] focus:outline-none focus:ring-2 focus:ring-[#f6c12e] focus:ring-offset-2 focus:ring-offset-[#151713]">
                Empezar a manejar <span aria-hidden className="text-xl transition group-hover:translate-x-1">↗</span>
              </Link>
              <Link href="/scenarios" className="inline-flex items-center gap-2 border-b border-[#b6b39f] pb-1 text-sm font-bold text-[#e2dfd2] transition hover:border-[#f6c12e] hover:text-[#f6c12e]">
                Ver escenarios <span aria-hidden>→</span>
              </Link>
            </div>
            <p className="mt-9 font-mono text-[10px] uppercase tracking-[.17em] text-[#8f8d80]">Aprendé en modo guía · medite en modo práctica</p>
          </div>

          <div className="relative mx-auto w-full max-w-[500px] lg:ml-auto">
            <div className="absolute -left-4 top-7 z-10 hidden -rotate-6 bg-[#f4f0e4] px-3 py-2 font-mono text-[10px] font-black uppercase tracking-[.15em] text-[#151713] shadow-[4px_4px_0_#78611b] sm:block">Zona de práctica</div>
            <div className="relative overflow-hidden rounded-[2rem] border border-[#eee8d5]/20 bg-[#20231d] p-5 shadow-[18px_18px_0_rgba(0,0,0,.22)] sm:p-7">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#8f9582]"><span>Dashboard / 01</span><span className="text-[#99b86a]">● listo</span></div>
              <div className="mt-6 grid grid-cols-[1fr_auto] items-center gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#f6c12e]">Velocidad actual</p>
                  <div className="mt-1 flex items-baseline gap-2"><span className="text-8xl font-black leading-none tracking-[-.1em] text-[#f4f0e4]">55</span><span className="font-mono text-xs text-[#b6b39f]">km/h</span></div>
                </div>
                <div className="relative grid size-28 place-items-center rounded-full border-[6px] border-[#464b3d] bg-[#151713] [background:conic-gradient(from_220deg,#f6c12e_0deg_104deg,#4e5544_104deg_260deg,transparent_260deg)] after:absolute after:inset-3 after:rounded-full after:bg-[#151713] sm:size-36 sm:border-8"><span className="relative z-10 mt-8 font-mono text-[9px] font-bold uppercase tracking-widest text-[#99b86a]">seguro</span></div>
              </div>
              <div className="relative mt-8 h-36 overflow-hidden rounded-xl border border-[#eee8d5]/10 bg-[#30372d]">
                <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(30deg,transparent_48%,#c9d0b9_49%,#c9d0b9_51%,transparent_52%)] [background-size:42px_42px]" />
                <div className="absolute left-1/2 top-0 h-full w-20 -translate-x-1/2 bg-[#4b5146] shadow-[0_0_0_1px_rgba(0,0,0,.16)]" />
                <div className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 border-l-2 border-dashed border-[#f6c12e]" />
                <div className="absolute bottom-4 left-1/2 h-10 w-7 -translate-x-1/2 rounded-sm border-2 border-[#d95836] bg-[#f4f0e4] shadow-[0_4px_8px_rgba(0,0,0,.25)]"><span className="block pt-2 text-center text-[6px] font-black text-[#d95836]">ALTO</span></div>
                <div className="absolute bottom-3 left-3 rounded-sm bg-[#f6c12e] px-2 py-1 font-mono text-[9px] font-black text-[#151713]">S05</div>
                <span className="absolute right-3 top-3 font-mono text-[9px] uppercase tracking-wider text-[#c5ceb5]">San Salvador → Santa Tecla</span>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#eee8d5]/10 pt-4 font-mono text-[10px] uppercase tracking-[.14em] text-[#8f9582]"><span>Próximo: semáforo</span><span className="text-[#f6c12e]">02:18</span></div>
            </div>
          </div>
        </div>

        <div className="mt-16 grid border-y border-[#eee8d5]/15 sm:grid-cols-3">
          {rules.map((rule) => <div key={rule.number} className="flex items-center gap-4 border-b border-[#eee8d5]/15 py-5 last:border-0 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-0"><span className="font-mono text-xs font-bold text-[#f6c12e]">{rule.number}</span><div><p className="font-bold">{rule.label}</p><p className="mt-0.5 text-sm text-[#8f9582]">{rule.detail}</p></div></div>)}
        </div>
      </div>
    </section>
  );
}
