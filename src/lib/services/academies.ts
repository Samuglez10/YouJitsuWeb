import { currentUserId, supabase } from "@/lib/supabase/client";
import type { Academy, AcademyMember, MyAcademy, UserProfile } from "@/lib/types";
import { uploadJpeg } from "./storage";

// Traducción de AcademyService.swift

// ── Academias ──────────────────────────────────────────

export async function myAcademies(): Promise<MyAcademy[]> {
  const uid = await currentUserId();
  if (!uid) return [];
  const { data, error } = await supabase()
    .from("academy_members")
    .select("role, academy:academies(*)")
    .eq("user_id", uid);
  if (error) throw error;
  return (data ?? []) as unknown as MyAcademy[];
}

export async function allAcademies(): Promise<Academy[]> {
  const { data, error } = await supabase().from("academies").select().order("name");
  if (error) throw error;
  return (data ?? []) as Academy[];
}

export async function fetchAcademy(id: string): Promise<Academy | null> {
  const { data, error } = await supabase().from("academies").select().eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Academy | null;
}

export async function createAcademy(input: {
  name: string;
  description: string;
  city: string | null;
}): Promise<Academy> {
  // owner_id lo pone la base de datos; el trigger te hace admin
  const { data, error } = await supabase().from("academies").insert(input).select().single();
  if (error) throw error;
  return data as Academy;
}

// ── Staff ──────────────────────────────────────────────

export async function members(academyId: string): Promise<AcademyMember[]> {
  const { data, error } = await supabase()
    .from("academy_members")
    .select("role, profile:profiles(*)")
    .eq("academy_id", academyId)
    .order("role"); // "admin" sale antes que "coach"
  if (error) throw error;
  return (data ?? []) as unknown as AcademyMember[];
}

export async function addCoach(userId: string, academyId: string) {
  const { error } = await supabase()
    .from("academy_members")
    .insert({ academy_id: academyId, user_id: userId, role: "coach" });
  if (error) throw error;
}

export async function removeCoach(userId: string, academyId: string) {
  const { error } = await supabase()
    .from("academy_members")
    .delete()
    .eq("academy_id", academyId)
    .eq("user_id", userId);
  if (error) throw error;
}

// ── Logo ───────────────────────────────────────────────

export async function uploadLogo(academyId: string, jpeg: Blob): Promise<string> {
  const url = await uploadJpeg("academies", `${academyId.toLowerCase()}/logo.jpg`, jpeg, {
    upsert: true,
    bustCache: true,
  });
  const { error } = await supabase().from("academies").update({ logo_url: url }).eq("id", academyId);
  if (error) throw error;
  return url;
}

// ── Seguidores ─────────────────────────────────────────

export async function followedAcademies(): Promise<Academy[]> {
  const uid = await currentUserId();
  if (!uid) return [];
  const { data, error } = await supabase()
    .from("academy_followers")
    .select("academy:academies(*)")
    .eq("user_id", uid);
  if (error) throw error;
  return ((data ?? []) as unknown as { academy: Academy }[]).map((r) => r.academy);
}

export async function followers(academyId: string): Promise<UserProfile[]> {
  const { data, error } = await supabase()
    .from("academy_followers")
    .select("profile:profiles(*)")
    .eq("academy_id", academyId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as { profile: UserProfile }[]).map((r) => r.profile);
}

export async function follow(academyId: string) {
  // user_id lo pone la base de datos
  const { error } = await supabase().from("academy_followers").insert({ academy_id: academyId });
  if (error) throw error;
}

export async function unfollow(academyId: string) {
  const uid = await currentUserId();
  if (!uid) return;
  const { error } = await supabase()
    .from("academy_followers")
    .delete()
    .eq("academy_id", academyId)
    .eq("user_id", uid);
  if (error) throw error;
}
