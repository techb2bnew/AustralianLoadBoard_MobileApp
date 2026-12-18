import { supabase } from "../supabase/client";

const FAIL_LIST = "Could not load your reports. Check your connection and try again.";
const FAIL_CONTACTS = "Could not load contact details. Check your connection and try again.";
const FAIL = "Could not send the report. Check your connection and try again.";
// Messages written on purpose in the database function (migration 0016) are safe to show as they are.
const SAFE = ["already have an open report", "not part of this load", "once the load has been booked", "at least 10 characters", "under 500 characters", "Nobody to report"];

// The reports I have sent, newest first (the database only lets me see my own).
export const getMyReports = async () => {
  const { data, error } = await supabase
    .from("reports")
    .select("id, load_id, reason, status, created_at, resolved_at, resolve_note, loads(from_place, to_place)")
    .order("created_at", { ascending: false });
  if (error) return { error: FAIL_LIST };
  return { reports: data || [] };
};

// My reports on one load (used by the load screen when I come from My reports or a notification).
export const getReportsForLoad = async (loadId) => {
  const { data, error } = await supabase
    .from("reports")
    .select("id, reason, status, created_at, resolved_at, resolve_note")
    .eq("load_id", loadId)
    .order("created_at", { ascending: false });
  if (error) return { error: FAIL_LIST };
  return { reports: data || [] };
};

// Who I can call on this job (database function 0033). Empty once the job is complete.
export const getContacts = async (loadId) => {
  const { data, error } = await supabase.rpc("load_contacts", { p_load_id: loadId });
  if (error) return { error: FAIL_CONTACTS };
  return { contacts: data || [] };
};

// Reports the other side of a booked load. The database picks who that is.
export const reportLoad = async (loadId, reason) => {
  const { error } = await supabase.rpc("report_load_party", { p_load_id: loadId, p_reason: reason });
  if (error) return { error: SAFE.some((t) => error.message?.includes(t)) ? error.message : FAIL };
  return {};
};
