import { supabase } from "../supabase/client";
import { TEXT } from "../constants/constant";

const LIMIT = 100;

// My newest notifications (a person only ever sees their own)
export const getNotifications = async () => {
  const { data, error } = await supabase.from("notifications").select("id, kind, title, body, data, read_at, created_at").order("created_at", { ascending: false }).limit(LIMIT);
  if (error) return { error: TEXT.notif.failed };
  return { items: data || [] };
};

// How many are still unread (for the badge on the bell)
export const getUnreadCount = async () => {
  const { count, error } = await supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
  return error ? 0 : count || 0;
};

export const markRead = (id) => supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id).is("read_at", null);
export const markAllRead = () => supabase.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);

// Where a notification leads: the params for the load screen, depending on who is reading. null = nothing to open.
export const targetFor = (n, role) => {
  const id = n.data?.load_id;
  if (!id) return null;
  // A reply to my report opens the load with the report response on top.
  const extra = n.kind === "report_resolved" ? { showReport: true } : {};
  if (role === "driver") return { id, job: true, driver: true, ...extra };
  if (role === "carrier") return n.kind === "job_step" || n.kind === "report_resolved" ? { id, job: true, ...extra } : { id, market: true, canBook: true };
  return { id, ...extra };
};

export const timeAgo = (iso) => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return TEXT.notif.justNow;
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-AU", { day: "numeric", month: "short" });
};
