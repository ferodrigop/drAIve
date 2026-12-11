import { Hero } from "@/components/landing/Hero";
import { DriversOnline } from "@/components/landing/DriversOnline";
import { Leaderboard } from "@/components/leaderboard/Leaderboard";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#151713] text-[#f4f0e4]">
      <Hero />
      <section className="bg-[#1b1e18] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[#eee8d5]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[.22em] text-[#f6c12e]">La comunidad en ruta</p>
              <h2 className="mt-3 max-w-xl text-4xl font-black leading-none tracking-[-.06em] sm:text-5xl">La calle también puntúa.</h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-[#8f9582]">Practicá, mejorá y compará tu manejo con conductores reales.</p>
          </div>
          <div className="grid gap-8 lg:grid-cols-[.72fr_1.28fr] lg:items-start">
            <div className="border-l-4 border-[#f6c12e] bg-[#252920] p-6 sm:p-8 lg:sticky lg:top-8">
              <p className="font-mono text-xs font-bold uppercase tracking-[.18em] text-[#8f9582]">Estado de la ruta</p>
              <h3 className="mt-3 text-2xl font-black tracking-tight">Hay más gente practicando.</h3>
              <p className="mt-3 leading-6 text-[#b6b39f]">Entrá a la pista, completá un escenario y dejá tu marca.</p>
              <div className="mt-7"><DriversOnline /></div>
              <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#eee8d5]/10 pt-5 font-mono text-[10px] uppercase tracking-wider text-[#8f9582]"><span>Escenarios<br /><b className="mt-1 inline-block text-xl text-[#f4f0e4]">05</b></span><span>Modo<br /><b className="mt-1 inline-block text-xl text-[#f4f0e4]">3D</b></span></div>
            </div>
            <Leaderboard />
          </div>
        </div>
      </section>
    </main>
  );
}
