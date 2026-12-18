import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import { decode } from "base64-arraybuffer";
import { supabase } from "../supabase/client";
import { DOC_LABELS, TEXT } from "../constants/constant";
import { getMyProfile } from "./auth";

const BUCKET = "documents";
const IMAGE_OPTIONS = { mediaType: "photo", quality: 0.7, maxWidth: 1600, maxHeight: 1600, includeBase64: true, selectionLimit: 1 };

// status for the person: missing | pending | verified | rejected (the newest upload of that type decides)
const stateOf = (rows) => (rows.length ? rows[0].status : "missing");

// Required documents for this account type, with the state of each one.
export const getDocsState = async () => {
  const { profile, error } = await getMyProfile();
  if (error) return { error };
  if (!profile) return { error: TEXT.errors.noProfile };

  const [{ data: setting, error: e1 }, { data: docs, error: e2 }] = await Promise.all([
    supabase.from("settings").select("value").eq("key", "required_documents").maybeSingle(),
    supabase.from("documents").select("kind, status, storage_path, created_at").eq("profile_id", profile.id).order("created_at", { ascending: false }),
  ]);
  if (e1 || e2) return { error: TEXT.errors.generic };

  const required = (setting?.value && setting.value[profile.role]) || [];
  const items = required.map((kind) => {
    const rows = (docs || []).filter((d) => d.kind === kind);
    const state = stateOf(rows);
    // path / uploadedAt: the newest upload of this type (rows are newest first)
    return { kind, label: DOC_LABELS[kind] || kind, state, canUpload: state === "missing" || state === "rejected", path: rows[0]?.storage_path || "", uploadedAt: rows[0]?.created_at || "" };
  });
  const done = items.filter((i) => i.state !== "missing" && i.state !== "rejected").length;
  return { profile, items, done, total: items.length, allDone: done === items.length };
};

// source: "camera" | "gallery". Resolves { asset } | { cancelled } | { error }
export const pickImage = async (source, options) => {
  const res = await (source === "camera" ? launchCamera : launchImageLibrary)({ ...IMAGE_OPTIONS, ...options });
  if (res.didCancel) return { cancelled: true };
  if (res.errorCode) {
    if (res.errorCode === "permission") return { error: TEXT.docs.permission };
    if (res.errorCode === "camera_unavailable") return { error: TEXT.docs.noCamera };
    return { error: `${TEXT.docs.failed} (${res.errorCode})` };
  }
  const asset = res.assets && res.assets[0];
  if (!asset || !asset.base64) return { error: TEXT.docs.failed };
  return { asset };
};

// Upload the file to private storage (folder = profile id) and record it for admin review.
export const uploadDocument = async (profileId, kind, asset) => {
  // iOS reports "image/jpg"; the bucket only accepts the standard names
  const raw = asset.type || "";
  const ext = raw.includes("png") ? "png" : raw.includes("webp") ? "webp" : "jpg";
  const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  const path = `${profileId}/${kind}-${Date.now()}.${ext}`;

  const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, decode(asset.base64), { contentType: type, upsert: false });
  if (upErr) { console.warn("upload failed", upErr.message); return { error: `${TEXT.docs.failed} (${upErr.message})` }; }

  const { error: dbErr } = await supabase.from("documents").insert({ profile_id: profileId, kind, label: DOC_LABELS[kind] || kind, storage_path: path });
  if (dbErr) {
    console.warn("document row failed", dbErr.message);
    await supabase.storage.from(BUCKET).remove([path]);
    return { error: `${TEXT.docs.failed} (${dbErr.message})` };
  }
  return {};
};

// Short-lived link to look at an uploaded file (the bucket is private)
export const getDocumentUrl = async (path) => {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 300);
  if (error || !data?.signedUrl) return { error: TEXT.docs.viewFailed };
  return { url: data.signedUrl };
};
