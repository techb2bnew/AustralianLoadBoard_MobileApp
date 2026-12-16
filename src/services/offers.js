import { supabase } from "../supabase/client";
import { getMyProfile } from "./auth";
import { TEXT } from "../constants/constant";

const FAIL = TEXT.offers.generic;
// Messages written on purpose inside the database functions (migration 0017) come back with code P0001; those are safe to show.
const fail = (error) => ({ error: error?.code === "P0001" && error.message ? error.message : FAIL });
const rpc = async (name, args) => {
  const { data, error } = await supabase.rpc(name, args);
  return error ? fail(error) : { data };
};

// ----- transport company -----
export const bookLoad = (loadId) => rpc("book_load", { p_load: loadId });
export const makeOffer = (loadId, amount, message) => rpc("make_offer", { p_load: loadId, p_amount: Number(amount), p_message: message || null });
export const answerCounter = (offerId, action, amount, message) => rpc("answer_counter", { p_offer: offerId, p_action: action, p_amount: amount ? Number(amount) : null, p_message: message || null });
export const withdrawOffer = (offerId) => rpc("withdraw_offer", { p_offer: offerId });

// ----- sender -----
export const passToCarriers = (bookingId, rate, negotiable = true) => rpc("pass_to_carriers", { p_booking: bookingId, p_rate: Number(rate), p_negotiable: negotiable });
export const advanceJob = (bookingId) => rpc("advance_job", { p_booking: bookingId });
export const respondOffer = (offerId, action, amount, message) => rpc("respond_offer", { p_offer: offerId, p_action: action, p_amount: amount ? Number(amount) : null, p_message: message || null });

// Offers on one load. The sender sees all of them; a transport company only sees its own.
export const getOffers = async (loadId) => {
  const { data, error } = await supabase
    .from("offers")
    .select("id, amount, message, counter_amount, counter_message, status, created_at, companies(name)")
    .eq("load_id", loadId)
    .order("created_at", { ascending: false });
  if (error) return { error: FAIL };
  return { offers: (data || []).map((o) => ({ ...o, company: o.companies?.name || "" })) };
};

// ----- jobs (bookings) of the transport company -----
const JOB_SELECT = "id, step, agreed_rate, created_at, driver_id, driver:profiles!driver_id(full_name), loads(id, from_place, to_place, pickup_date, rate, rate_type, status, load_categories(name))";
const shapeJob = (b) => ({ ...b, driverName: b.driver?.full_name || "", load: { ...b.loads, category: b.loads?.load_categories?.name || "" } });

export const getMyJobs = async () => {
  const { profile, error: pe } = await getMyProfile();
  if (pe || !profile?.company_id) return { error: pe || FAIL };
  const { data, error } = await supabase.from("bookings").select(JOB_SELECT).eq("company_id", profile.company_id).order("created_at", { ascending: false });
  if (error) return { error: FAIL };
  const jobs = (data || []).map(shapeJob);
  // loads the broker passed on (child loads), so the job list can show where each one stands
  const ids = jobs.map((j) => j.load.id);
  if (ids.length) {
    const { data: kids } = await supabase.from("loads").select("id, status, rate, parent_load_id").in("parent_load_id", ids);
    const byParent = Object.fromEntries((kids || []).map((k) => [k.parent_load_id, k]));
    jobs.forEach((j) => { j.child = byParent[j.load.id] || null; });
  }
  return { jobs };
};

// Jobs assigned to me as a driver (a driver only sees the jobs they were given)
export const getDriverJobs = async () => {
  const { profile, error: pe } = await getMyProfile();
  if (pe || !profile) return { error: pe || FAIL };
  const { data, error } = await supabase.from("bookings").select(JOB_SELECT).eq("driver_id", profile.id).order("created_at", { ascending: false });
  if (error) return { error: FAIL };
  return { jobs: (data || []).map(shapeJob) };
};

// Offers this company still has open (waiting for the sender, or a counter waiting for us)
export const getMyOpenOffers = async () => {
  const { profile, error: pe } = await getMyProfile();
  if (pe || !profile?.company_id) return { error: pe || FAIL };
  const { data, error } = await supabase
    .from("offers")
    .select("id, amount, counter_amount, status, created_at, loads(id, from_place, to_place, status)")
    .eq("company_id", profile.company_id)
    .eq("status", "pending")
    .order("created_at", { ascending: false });
  if (error) return { error: FAIL };
  return { offers: (data || []).filter((o) => o.loads) };
};

// ----- drivers of the transport company -----
export const getDrivers = async () => {
  const { profile, error: pe } = await getMyProfile();
  if (pe || !profile?.company_id) return { error: pe || FAIL };
  const { data, error } = await supabase.from("profiles").select("id, full_name, phone, email, status").eq("company_id", profile.company_id).eq("member_role", "driver").order("full_name");
  if (error) return { error: FAIL };
  return { drivers: data || [] };
};
export const addDriver = (email) => rpc("add_driver", { p_email: email });
export const removeDriver = (driverId) => rpc("remove_driver", { p_driver: driverId });
export const assignDriver = (bookingId, driverId) => rpc("assign_driver", { p_booking: bookingId, p_driver: driverId });
