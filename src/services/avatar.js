import { decode } from "base64-arraybuffer";
import { supabase } from "../supabase/client";
import { pickImage } from "./documents";
import { TEXT } from "../constants/constant";

const BUCKET = "avatars";
// small square-ish photo: well under the 2 MB limit of the bucket
const PHOTO = { quality: 0.7, maxWidth: 800, maxHeight: 800 };
const cache = {}; // path -> { url, at }

// Short-lived link for a photo path (the bucket is private). Cached for 50 minutes.
export const getAvatarUrl = async (path) => {
  if (!path) return "";
  const hit = cache[path];
  if (hit && Date.now() - hit.at < 50 * 60 * 1000) return hit.url;
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (!data?.signedUrl) return "";
  cache[path] = { url: data.signedUrl, at: Date.now() };
  return data.signedUrl;
};

// source: "camera" | "gallery". Uploads, saves the path on the profile, deletes the old file.
// Resolves { path } | { cancelled } | { error }
export const changeAvatar = async (profile, source) => {
  const picked = await pickImage(source, PHOTO);
  if (picked.cancelled) return { cancelled: true };
  if (picked.error) return { error: picked.error };
  // iOS reports "image/jpg"; the bucket only accepts the standard names
  const raw = picked.asset.type || "";
  const ext = raw.includes("png") ? "png" : raw.includes("webp") ? "webp" : "jpg";
  const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  const path = `${profile.id}/photo-${Date.now()}.${ext}`;
  const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, decode(picked.asset.base64), { contentType: type, upsert: false });
  if (upErr) return { error: `${TEXT.docs.failed} (${upErr.message})` };
  const { error: dbErr } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", profile.id);
  if (dbErr) { await supabase.storage.from(BUCKET).remove([path]); return { error: TEXT.errors.generic }; }
  if (profile.avatar_path) await supabase.storage.from(BUCKET).remove([profile.avatar_path]);
  return { path };
};

export const removeAvatar = async (profile) => {
  const { error } = await supabase.from("profiles").update({ avatar_path: null }).eq("id", profile.id);
  if (error) return { error: TEXT.errors.generic };
  if (profile.avatar_path) await supabase.storage.from(BUCKET).remove([profile.avatar_path]);
  return {};
};
