import { Hero } from "@/components/landing/Hero";
import { DriversOnline } from "@/components/landing/DriversOnline";
import { Leaderboard } from "@/components/leaderboard/Leaderboard";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080b12] text-white">
      <Hero />
      <section className="border-y border-white/10 bg-slate-950/50 px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[.72fr_1.28fr] lg:items-start">
          <div className="rounded-3xl border border-cyan-300/15 bg-cyan-300/[.045] p-7 lg:sticky lg:top-8">
            <p className="text-sm font-semibold uppercase tracking-[.18em] text-cyan-300">En tiempo real</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight">La ruta se vive acompañado.</h2>
            <p className="mt-4 leading-7 text-slate-400">Compará tu práctica con otros conductores y entrá cuando estés listo.</p>
            <div className="mt-7"><DriversOnline /></div>
          </div>
          <Leaderboard />
        </div>
      </section>
    </main>
  );
}
