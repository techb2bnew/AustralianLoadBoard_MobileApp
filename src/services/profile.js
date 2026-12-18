import { supabase } from "../supabase/client";
import { friendlyError } from "./auth";

const FAIL = "Something went wrong. Check your connection and try again.";

// My profile with business details (company), for the Profile and Edit screens
export const getFullProfile = async () => {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user) return { error: FAIL };
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, role, state, status, created_at, company_id, member_role, avatar_path, companies(id, name, abn, state, truck_types)")
    .eq("user_id", u.user.id)
    .maybeSingle();
  if (error || !data) return { error: error ? friendlyError(error) : FAIL };
  return { profile: data, company: data.companies || null };
};

// input: { name, phone, state, business, abn, truckTypes }. Business details only when the person has a company.
export const saveProfile = async (profile, input) => {
  const { error } = await supabase.from("profiles").update({ full_name: input.name.trim(), phone: input.phone.replace(/\s/g, ""), state: input.state }).eq("id", profile.id);
  if (error) return { error: friendlyError(error) };
  if (profile.company_id && input.business !== undefined) {
    const { error: ce } = await supabase.from("companies").update({ name: input.business.trim(), abn: input.abn.replace(/\s/g, ""), state: input.state, ...(input.truckTypes ? { truck_types: input.truckTypes } : {}) }).eq("id", profile.company_id);
    if (ce) return { error: /abn/i.test(ce.message || "") ? "That ABN does not look valid." : friendlyError(ce) };
  }
  return {};
};

// Calls the database function from migration 0014, then signs out.
export const deleteMyAccount = async () => {
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: error.message?.includes("job in progress") ? error.message : FAIL };
  await supabase.auth.signOut();
  return {};
};
