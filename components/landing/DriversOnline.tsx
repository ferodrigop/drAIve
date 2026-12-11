"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function DriversOnline() {
  const [online, setOnline] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel("drivers-online", {
      config: { presence: { key: crypto.randomUUID() } },
    });

    const syncPresence = () => setOnline(Object.keys(channel.presenceState()).length);

    channel
      .on("presence", { event: "sync" }, syncPresence)
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ joined_at: new Date().toISOString() });
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-bold text-emerald-200">
      <span className="relative flex size-2.5" aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-70" />
        <span className="relative inline-flex size-2.5 rounded-full bg-emerald-300" />
      </span>
      {online} conductores en línea
    </div>
  );
}
