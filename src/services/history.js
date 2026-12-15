import { supabase } from "../supabase/client";
import { TEXT } from "../constants/constant";

// Every step of a load's life, oldest first (written by database triggers, so nothing can be skipped)
export const getLoadHistory = async (loadId) => {
  const { data, error } = await supabase
    .from("load_events")
    .select("id, seq, at, kind, actor_name, actor_role, amount, message, data")
    .eq("load_id", loadId)
    .order("seq", { ascending: true });
  if (error) return { error: TEXT.history.error };
  return { events: data || [] };
};
