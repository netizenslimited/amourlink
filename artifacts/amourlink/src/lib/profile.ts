import { supabase } from "./supabase";

export async function createProfile(profile: {
  id: string;
  username: string;
  email: string;
  phone: string;
  gender: string;
  county: string;
  looking_for: string;
  profile_photo_url?: string | null;
}) {
  const { data, error } = await supabase
    .from("profiles")
    .insert([{ ...profile, payment_verified: false }]);
  return { data, error };
}

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  return { data, error };
}

export async function updatePaymentVerified(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ payment_verified: true })
    .eq("id", userId);
  return { data, error };
}

export async function uploadProfilePhoto(userId: string, file: File) {
  const fileExt = file.name.split(".").pop();
  const filePath = `${userId}/profile.${fileExt}`;

  const { data, error } = await supabase.storage
    .from("profile-photos")
    .upload(filePath, file, { upsert: true });

  if (error) return { url: null, error };

  const { data: urlData } = supabase.storage
    .from("profile-photos")
    .getPublicUrl(filePath);

  return { url: urlData.publicUrl, error: null };
}
