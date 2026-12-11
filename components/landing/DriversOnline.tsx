"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function DriversOnline() {
  const [online, setOnline] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel("drivers-online", { config: { presence: { key: crypto.randomUUID() } } });
    const syncPresence = () => setOnline(Object.keys(channel.presenceState()).length);

    channel.on("presence", { event: "sync" }, syncPresence).subscribe(async (status) => {
      if (status === "SUBSCRIBED") await channel.track({ joined_at: new Date().toISOString() });
    });
    return () => { void supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="inline-flex items-center gap-3 border border-[#99b86a]/30 bg-[#99b86a]/10 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[.1em] text-[#b9d88b]">
      <span className="relative flex size-2.5" aria-hidden><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#99b86a] opacity-70" /><span className="relative inline-flex size-2.5 rounded-full bg-[#99b86a]" /></span>
      {online} conductores en línea
    </div>
  );
}
