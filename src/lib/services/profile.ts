import { supabase } from "@/lib/supabase/client";
import type { UserProfile } from "@/lib/types";
import { uploadJpeg } from "./storage";

export async function fetchProfile(uid: string): Promise<UserProfile | null> {
  const { data, error } = await supabase().from("profiles").select().eq("id", uid).maybeSingle();
  if (error) throw error;
  return data as UserProfile | null;
}

/** Solo los campos editables */
export type ProfileUpdate = Pick<
  UserProfile,
  "user_name" | "full_name" | "belt" | "degrees" | "bio" | "discipline" | "photo_url"
>;

export async function updateProfile(uid: string, update: ProfileUpdate) {
  const { error } = await supabase().from("profiles").update(update).eq("id", uid);
  if (error) throw error;
}

export async function uploadPhoto(uid: string, jpeg: Blob): Promise<string> {
  // La carpeta debe ser el uid en minúsculas para pasar la política de Storage
  return uploadJpeg("avatars", `${uid.toLowerCase()}/avatar.jpg`, jpeg, {
    upsert: true,
    bustCache: true,
  });
}

export async function searchUsers(text: string): Promise<UserProfile[]> {
  const { data, error } = await supabase()
    .from("profiles")
    .select()
    .ilike("user_name", `%${text.toLowerCase()}%`)
    .limit(20);
  if (error) throw error;
  return (data ?? []) as UserProfile[];
}
