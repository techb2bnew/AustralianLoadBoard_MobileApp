import { decode } from "base64-arraybuffer";
import { supabase } from "../supabase/client";
import { pickImage } from "./documents";
import { TEXT } from "../constants/constant";

const BUCKET = "pod";
const PHOTO = { quality: 0.7, maxWidth: 1600, maxHeight: 1600 };
export const MAX_PHOTOS = 3;

// Camera or gallery. Resolves { asset } | { cancelled } | { error }
export const pickProofPhoto = (source) => pickImage(source, PHOTO);

// Upload the photos, then submit the proof. The database moves the job to "ePOD submitted" in the same step.
// assets: picked photos. Resolves { step } | { error }
export const submitProof = async (bookingId, receiver, note, assets) => {
  const paths = [];
  for (let i = 0; i < assets.length; i += 1) {
    const raw = assets[i].type || "";
    const ext = raw.includes("png") ? "png" : raw.includes("webp") ? "webp" : "jpg";
    const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    const path = `${bookingId}/${Date.now()}-${i + 1}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, decode(assets[i].base64), { contentType: type, upsert: false });
    if (error) { if (paths.length) await supabase.storage.from(BUCKET).remove(paths); return { error: TEXT.proof.uploadFailed }; }
    paths.push(path);
  }
  const { data, error } = await supabase.rpc("submit_delivery_proof", { p_booking: bookingId, p_receiver: receiver, p_note: note || null, p_photos: paths });
  if (error) {
    await supabase.storage.from(BUCKET).remove(paths);
    return { error: error.code === "P0001" && error.message ? error.message : TEXT.proof.failed };
  }
  return { step: data };
};

// The proof of a booking with short-lived links to the photos, or { proof: null } when none was submitted
export const getProof = async (bookingId) => {
  const { data, error } = await supabase.from("delivery_proofs").select("receiver_name, note, photos, submitted_at").eq("booking_id", bookingId).maybeSingle();
  if (error) return { error: TEXT.proof.failed };
  if (!data) return { proof: null };
  const urls = await Promise.all((data.photos || []).map(async (p) => (await supabase.storage.from(BUCKET).createSignedUrl(p, 3600)).data?.signedUrl || ""));
  return { proof: { ...data, urls: urls.filter(Boolean) } };
};
