"use client";

import { useState } from "react";
import { strings } from "@/lib/i18n/strings";
import { useSim, type Lang, type LessonMode } from "@/lib/sim/state";

export function StartScreen({ onStart }: { onStart: () => void }) {
  const set = useSim((state) => state.set);
  const storeLang = useSim((state) => state.lang);
  const [lang, setLang] = useState<Lang>(storeLang);
  const [mode, setMode] = useState<LessonMode>("learn");
  const [nickname, setNickname] = useState("");
  const [showRequired, setShowRequired] = useState(false);
  const copy = strings[lang];

  function begin() {
    if (mode === "practice" && !nickname.trim()) {
      setShowRequired(true);
      return;
    }
    set({ lang, mode, running: true, events: [] });
    window.sessionStorage.setItem("draive-nickname", nickname.trim());
    onStart();
  }

  return (
    <div className="pointer-events-auto flex min-h-full items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm">
      <section className="w-full max-w-xl rounded-3xl border border-white/15 bg-slate-900/95 p-6 text-white shadow-2xl sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xl font-black tracking-tight text-lime-300">{copy.title}</p>
            <p className="mt-1 text-sm text-slate-300">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold hover:bg-white/10"
            onClick={() => setLang(lang === "es" ? "en" : "es")}
            aria-label="Change language"
          >
            {lang === "es" ? "EN" : "ES"}
          </button>
        </div>

        <h1 className="text-lg font-bold">{copy.chooseMode}</h1>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(["learn", "practice"] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => setMode(choice)}
              className={`rounded-2xl border p-4 text-left transition ${
                mode === choice
                  ? "border-lime-300 bg-lime-300/15 ring-1 ring-lime-300"
                  : "border-white/15 bg-white/5 hover:bg-white/10"
              }`}
            >
              <span className="block font-bold">{choice === "learn" ? copy.learn : copy.practice}</span>
              <span className="mt-1 block text-sm text-slate-300">
                {choice === "learn" ? copy.learnDescription : copy.practiceDescription}
              </span>
            </button>
          ))}
        </div>

        {mode === "practice" && (
          <label className="mt-5 block text-sm font-medium">
            {copy.nickname}
            <input
              value={nickname}
              onChange={(event) => {
                setNickname(event.target.value);
                setShowRequired(false);
              }}
              placeholder={copy.nicknamePlaceholder}
              maxLength={32}
              className="mt-2 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-3 text-white outline-none placeholder:text-slate-500 focus:border-lime-300"
            />
            {showRequired && <span className="mt-1 block text-amber-300">{copy.nicknameRequired}</span>}
          </label>
        )}

        <button
          type="button"
          onClick={begin}
          className="mt-6 w-full rounded-xl bg-lime-300 px-4 py-3 font-bold text-slate-950 transition hover:bg-lime-200"
        >
          {copy.start}
        </button>
      </section>
    </div>
  );
}
