"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/sim/state";

type VoiceCopilotProps = {
  text: string;
  lang: Lang;
};

const DEBOUNCE_MS = 180;
const REPEAT_WINDOW_MS = 5_000;

function findVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const preferredLanguages = lang === "es" ? ["es-ES", "es-MX"] : ["en-US", "en-GB"];

  return (
    preferredLanguages
      .map((preferred) => voices.find((voice) => voice.lang.toLowerCase() === preferred.toLowerCase()))
      .find(Boolean) ??
    (lang === "es"
      ? voices.find((voice) => voice.lang.toLowerCase().startsWith("es"))
      : voices.find((voice) => voice.lang.toLowerCase().startsWith("en")))
  );
}

export function VoiceCopilot({ text, lang }: VoiceCopilotProps) {
  const [enabled, setEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const generationRef = useRef(0);
  const lastSpokenRef = useRef<{ text: string; at: number } | null>(null);

  const cancelPlayback = useCallback(() => {
    generationRef.current += 1;
    requestRef.current?.abort();
    requestRef.current = null;
    window.speechSynthesis?.cancel();

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  const speakWithBrowser = useCallback((textToSpeak: string, language: Lang) => {
    if (!window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = language === "es" ? "es-ES" : "en-US";
    const voice = findVoice(language);
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }, []);

  const speak = useCallback(async (textToSpeak: string, language: Lang, generation: number) => {
    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToSpeak, lang: language }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error(`TTS request failed: ${response.status}`);
      const blob = await response.blob();
      if (generation !== generationRef.current) return;

      const objectUrl = URL.createObjectURL(blob);
      objectUrlRef.current = objectUrl;
      const audio = new Audio(objectUrl);
      audioRef.current = audio;
      audio.onended = () => {
        if (objectUrlRef.current === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          objectUrlRef.current = null;
          audioRef.current = null;
        }
      };
      await audio.play();
    } catch {
      if (generation === generationRef.current) speakWithBrowser(textToSpeak, language);
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
    }
  }, [speakWithBrowser]);

  useEffect(() => {
    if (!enabled || !text.trim()) return;

    cancelPlayback();
    const generation = generationRef.current;
    const timer = window.setTimeout(() => {
      const now = Date.now();
      const lastSpoken = lastSpokenRef.current;
      if (lastSpoken && lastSpoken.text === text && now - lastSpoken.at < REPEAT_WINDOW_MS) return;

      lastSpokenRef.current = { text, at: now };
      void speak(text, lang, generation);
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      cancelPlayback();
    };
  }, [cancelPlayback, enabled, lang, speak, text]);

  useEffect(() => () => cancelPlayback(), [cancelPlayback]);

  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={() => setEnabled((value) => !value)}
      className="rounded-lg border border-white/20 bg-slate-950/80 px-3 py-2 text-xs font-bold text-white shadow-lg backdrop-blur transition hover:bg-slate-800"
    >
      {enabled ? "🔊 Copiloto de voz" : "🔊 Copiloto de voz"}
    </button>
  );
}

export default VoiceCopilot;
