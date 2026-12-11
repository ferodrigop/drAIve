import Link from "next/link";

const skills = [
  ["↗", "Direccionales", "Aprendé cuándo y cómo señalizar cada giro."],
  ["60", "Velocidad", "Mantenete dentro del límite, sin perder el ritmo."],
  ["!", "Altos y semáforos", "Leé la vía y tomá decisiones con calma."],
];

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[620px] items-center px-5 py-16 sm:px-8 lg:min-h-[700px] lg:px-12">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_72%_36%,rgba(34,211,238,.22),transparent_26%),radial-gradient(circle_at_18%_0%,rgba(59,130,246,.19),transparent_30%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-[linear-gradient(145deg,transparent_18%,rgba(14,165,233,.22)_19%,transparent_20%,transparent_31%,rgba(14,165,233,.12)_32%,transparent_33%)] opacity-70" />

      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-10 flex items-center gap-3 text-lg font-bold tracking-tight">
          <span className="grid size-10 place-items-center rounded-xl bg-cyan-400 text-xl text-slate-950 shadow-lg shadow-cyan-500/30">◉</span>
          drAIve
          <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[.16em] text-cyan-200">beta</span>
        </div>

        <div className="grid items-end gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[.2em] text-cyan-300">Tu primera ruta empieza aquí</p>
            <h1 className="max-w-3xl text-5xl font-black leading-[.95] tracking-[-.055em] text-balance sm:text-6xl lg:text-7xl">
              Aprendé a manejar en 3D, desde tu navegador.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-300 sm:text-xl">
              Practicá lo esencial antes de salir a la calle: elegí <strong className="text-white">Aprender</strong> para recibir guía o <strong className="text-white">Práctica</strong> para medirte en el volante.
            </p>
            <Link href="/drive" className="group mt-9 inline-flex items-center gap-3 rounded-2xl bg-cyan-300 px-6 py-4 text-lg font-extrabold text-slate-950 shadow-xl shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/30">
              Empezar a manejar <span aria-hidden className="transition group-hover:translate-x-1">→</span>
            </Link>
          </div>

          <div className="grid gap-3 rounded-3xl border border-white/10 bg-slate-900/55 p-4 shadow-2xl shadow-black/30 backdrop-blur sm:grid-cols-3 lg:grid-cols-1">
            {skills.map(([symbol, title, detail]) => (
              <article key={title} className="rounded-2xl border border-white/8 bg-white/[.045] p-4">
                <span className="grid size-9 place-items-center rounded-xl bg-cyan-300/15 text-sm font-black text-cyan-200">{symbol}</span>
                <h2 className="mt-4 font-bold">{title}</h2>
                <p className="mt-1 text-sm leading-5 text-slate-400">{detail}</p>
              </article>
            ))}
          </div>
        </div>

        <p className="mt-14 max-w-3xl border-t border-white/10 pt-6 text-sm leading-6 text-slate-400">
          <span className="font-semibold text-slate-200">Próximamente:</span> examen de licencia de El Salvador, partes del carro en 3D, motos y camiones.
        </p>
      </div>
    </section>
  );
}
