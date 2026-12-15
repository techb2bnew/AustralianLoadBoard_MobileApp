import { supabase } from "../supabase/client";

const FAIL = "Could not send the report. Check your connection and try again.";
// Messages written on purpose in the database function (migration 0016) are safe to show as they are.
const SAFE = ["already have an open report", "not part of this load", "once the load has been booked", "at least 10 characters", "under 500 characters", "Nobody to report"];

// Reports the other side of a booked load. The database picks who that is.
export const reportLoad = async (loadId, reason) => {
  const { error } = await supabase.rpc("report_load_party", { p_load_id: loadId, p_reason: reason });
  if (error) return { error: SAFE.some((t) => error.message?.includes(t)) ? error.message : FAIL };
  return {};
};
