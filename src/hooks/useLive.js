import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { supabase } from "../supabase/client";

// Re-run `refetch` the moment something changes in the database (another phone made an offer, accepted a counter, moved a job...)
// and whenever the app comes back to the foreground. Changes are bunched so a burst triggers one reload.
// tables: names of public tables to watch. Row security still applies: a user is only told about rows they can read.
const useLive = (tables, refetch) => {
  const latest = useRef(refetch);
  latest.current = refetch;
  const key = tables.join(",");

  useEffect(() => {
    let timer;
    const bump = () => { clearTimeout(timer); timer = setTimeout(() => latest.current(), 300); };
    const channel = supabase.channel(`live-${key}-${Math.random().toString(36).slice(2)}`);
    key.split(",").forEach((table) => channel.on("postgres_changes", { event: "*", schema: "public", table }, bump));
    channel.subscribe();
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") bump(); });
    return () => { clearTimeout(timer); sub.remove(); supabase.removeChannel(channel); };
  }, [key]);
};

export default useLive;
