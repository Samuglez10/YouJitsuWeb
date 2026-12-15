import { currentUserId, supabase } from "@/lib/supabase/client";
import type { Post } from "@/lib/types";
import type { PostType } from "@/lib/postTypes";
import { uploadJpeg } from "./storage";

export async function createPost(input: {
  title: string;
  description: string;
  date: string; // ISO
  type: PostType;
  image: Blob | null;
}) {
  const uid = await currentUserId();
  if (!uid) return;

  let media_url: string | null = null;
  if (input.image) {
    media_url = await uploadJpeg("posts", `${uid.toLowerCase()}/${crypto.randomUUID()}.jpg`, input.image);
  }

  // id, author_id y created_at los pone la base de datos
  const { error } = await supabase().from("posts").insert({
    title: input.title,
    description: input.description,
    date: input.date,
    type: input.type,
    media_url,
  });
  if (error) throw error;
}

export async function fetchPosts(uid: string): Promise<Post[]> {
  const { data, error } = await supabase()
    .from("posts")
    .select()
    .eq("author_id", uid)
    .order("date", { ascending: false }) // más recientes primero
    .order("created_at", { ascending: false }); // desempate si tienen la misma fecha
  if (error) throw error;
  return (data ?? []) as Post[];
}
