import { supabase } from "../supabase/client";
import { ROUTES, TEXT } from "../constants/constant";

const E = TEXT.errors;

// Turn a Supabase / network error into a short message the user can act on.
export const friendlyError = (error) => {
  const m = String(error?.message || "").toLowerCase();
  if (!m) return E.generic;
  if (m.includes("invalid login")) return E.badLogin;
  if (m.includes("already registered") || m.includes("already been registered")) return E.emailTaken;
  if (m.includes("not confirmed")) return E.notConfirmed;
  if (m.includes("rate limit") || m.includes("too many")) return E.rateLimit;
  if (m.includes("network") || m.includes("fetch")) return E.network;
  if (m.includes("password")) return E.passwordShort;
  return E.generic;
};

export const signUp = async ({ role, name, email, phone, password, business = "", abn = "", state = "" }) => {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    // The database trigger turns this into a pending profile and company (migrations 0011 and 0013).
    options: { data: { role, full_name: name.trim(), phone: phone.replace(/\s/g, ""), business_name: business.trim(), abn: abn.replace(/\s/g, ""), state } },
  });
  if (error) return { error: friendlyError(error) };
  // Supabase hides duplicate emails by returning a user with no identities.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) return { error: E.emailTaken };
  return { session: data.session, needsConfirm: !data.session };
};

export const signIn = async ({ email, password }) => {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) return { error: friendlyError(error) };
  return {};
};

export const signOut = () => supabase.auth.signOut();

export const getMyProfile = async () => {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user) return { profile: null };
  const { data, error } = await supabase.from("profiles").select("id, role, full_name, status, reject_reason, company_id").eq("user_id", u.user.id).maybeSingle();
  if (error) return { error: friendlyError(error) };
  return { profile: data };
};

// Where should this person land? verified -> app, everyone else -> status screen.
export const routeFor = (profile) =>
  profile?.status === "verified"
    ? { name: profile.role === "sender" ? ROUTES.SENDER_TABS : profile.role === "broker" ? ROUTES.BROKER_TABS : profile.role === "carrier" ? ROUTES.CARRIER_TABS : profile.role === "driver" ? ROUTES.DRIVER_TABS : ROUTES.HOME, params: { name: profile.full_name, role: profile.role } }
    : { name: ROUTES.PENDING, params: { status: profile?.status || "pending", reason: profile?.reject_reason || "", name: profile?.full_name || "" } };

// Used by Splash and Login: session -> profile -> route. Staff-only logins (no app profile) are signed out.
export const resolveStart = async () => {
  const { data } = await supabase.auth.getSession();
  if (!data?.session) return { route: { name: ROUTES.LOGIN } };
  const { profile, error } = await getMyProfile();
  if (error) return { route: { name: ROUTES.LOGIN }, error };
  if (!profile) { await signOut(); return { route: { name: ROUTES.LOGIN }, error: TEXT.errors.noProfile }; }
  return { route: routeFor(profile) };
};
