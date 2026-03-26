import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserProfile = {
  id: string;
  username: string;
  email: string;
  phone: string;
  gender: string;
  county: string;
  looking_for: string;
  profile_photo_url: string | null;
  payment_verified: boolean;
  created_at: string;
};
