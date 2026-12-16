import { supabase } from "../supabase/client";

// Public contact details set by the admin team (Settings > Contact details). Works without signing in.
// Resolves { email, phone, address, hours } with empty strings for anything not filled in, or { error }.
export const getContact = async () => {
  const { data, error } = await supabase.rpc("public_contact");
  if (error) return { error: error.message };
  const c = data || {};
  return { email: c.email || "", phone: c.phone || "", address: c.address || "", hours: c.hours || "" };
};
