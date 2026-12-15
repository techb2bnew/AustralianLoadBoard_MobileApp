import { supabase } from "../supabase/client";
import { getMyProfile, friendlyError } from "./auth";

const FAIL = "Something went wrong. Check your connection and try again.";

// ---------- small helpers ----------
const pad = (n) => String(n).padStart(2, "0");
export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "2026-12-15" -> "Tue, 15 Dec 2026"
export const prettyDate = (key) => {
  if (!key) return "";
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `${DAYS[dt.getDay()]}, ${d} ${MONTHS[m - 1]} ${y}`;
};
// Options for a date picker: today + the next `count` days
export const dateOptions = (count = 120, from = new Date()) =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    const key = toKey(d);
    return { key, label: prettyDate(key) };
  });
// 12345678901 -> 12 345 678 901
export const formatAbn = (v = "") => v.replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4");
export const money = (n) => `$${Number(n).toLocaleString("en-AU", { maximumFractionDigits: 2 })}`;

// ---------- data ----------
export const getCategories = async () => {
  const { data, error } = await supabase.from("load_categories").select("id, name, special").eq("enabled", true).order("sort");
  if (error) return { error: friendlyError(error) };
  return { categories: data || [] };
};

const SELECT = "id, from_place, to_place, pickup_date, delivery_date, truck_type, weight_kg, litres, pallets, rate, rate_type, negotiable, notes, status, created_at, load_categories(name), bookings(id, step, agreed_rate, created_at, events, driver_id, driver:profiles!driver_id(full_name), companies(name))";
// bookings comes back as an object (one booking per load) or an array, depending on the API version
const shape = (r) => {
  const b = Array.isArray(r.bookings) ? r.bookings[0] : r.bookings;
  return { ...r, category: r.load_categories?.name || "", booking: b ? { ...b, carrier: b.companies?.name || "", driverName: b.driver?.full_name || "", events: b.events || [] } : null };
};

export const getMyLoads = async () => {
  const { profile, error: pe } = await getMyProfile();
  if (pe || !profile) return { error: pe || FAIL };
  const { data, error } = await supabase.from("loads").select(SELECT).eq("poster_id", profile.id).order("created_at", { ascending: false });
  if (error) return { error: friendlyError(error) };
  return { loads: (data || []).map(shape) };
};

export const getLoad = async (id) => {
  const { data, error } = await supabase.from("loads").select(SELECT).eq("id", id).maybeSingle();
  if (error || !data) return { error: error ? friendlyError(error) : FAIL };
  return { load: shape(data) };
};

// Open loads posted by other people (the "board"). filters: { q, truck }
export const getMarketLoads = async ({ q = "", truck = "" } = {}) => {
  const { profile, error: pe } = await getMyProfile();
  if (pe || !profile) return { error: pe || FAIL };
  let query = supabase.from("loads").select(SELECT).eq("status", "open").neq("poster_id", profile.id).order("created_at", { ascending: false }).limit(100);
  if (truck) query = query.eq("truck_type", truck);
  const term = q.replace(/[^a-zA-Z0-9 ]/g, "").trim();
  if (term) query = query.or(`from_place.ilike.%${term}%,to_place.ilike.%${term}%`);
  const { data, error } = await query;
  if (error) return { error: friendlyError(error) };
  return { loads: (data || []).map(shape) };
};

// input: { categoryId, fromPlace, toPlace, pickupDate, deliveryDate, truckType, weightKg, pallets, litres, rate, rateType, negotiable, notes }
export const postLoad = async (input) => {
  const { profile, error: pe } = await getMyProfile();
  if (pe || !profile) return { error: pe || FAIL };
  const row = {
    poster_id: profile.id,
    category_id: input.categoryId,
    from_place: input.fromPlace,
    to_place: input.toPlace,
    pickup_date: input.pickupDate,
    delivery_date: input.deliveryDate || null,
    truck_type: input.truckType || null,
    weight_kg: input.weightKg || null,
    pallets: input.pallets || null,
    litres: input.litres || null,
    rate: input.rate,
    rate_type: input.rateType,
    negotiable: !!input.negotiable,
    notes: input.notes?.trim() || null,
  };
  const { data, error } = await supabase.from("loads").insert(row).select("id").single();
  if (error) return { error: friendlyError(error) };
  return { id: data.id };
};

export const removeLoad = async (id) => {
  const { error } = await supabase.from("loads").update({ status: "removed" }).eq("id", id).eq("status", "open");
  if (error) return { error: friendlyError(error) };
  return {};
};

export const getProfileCard = async () => {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user) return { error: FAIL };
  const { data, error } = await supabase.from("profiles").select("full_name, email, phone, role, status").eq("user_id", u.user.id).maybeSingle();
  if (error || !data) return { error: error ? friendlyError(error) : FAIL };
  return { profile: data };
};
