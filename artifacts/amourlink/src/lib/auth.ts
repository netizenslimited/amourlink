import { supabase } from "./supabase";

export async function signUp(
  email: string,
  password: string,
  metadata: {
    username: string;
    phone: string;
    gender: string;
    county: string;
    looking_for: string;
  }
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
    },
  });
  return { data, error };
}

export async function signIn(emailOrUsername: string, password: string) {
  let email = emailOrUsername;
  if (!emailOrUsername.includes("@")) {
    const { data: profileData } = await supabase
      .from("profiles")
      .select("email")
      .eq("username", emailOrUsername)
      .single();
    if (profileData?.email) {
      email = profileData.email;
    }
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

export async function signOut() {
  return supabase.auth.signOut();
}

export async function getSession() {
  return supabase.auth.getSession();
}

export async function getUser() {
  return supabase.auth.getUser();
}
