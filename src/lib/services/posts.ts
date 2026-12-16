import { currentUserId, supabase } from "@/lib/supabase/client";
import type { Post } from "@/lib/types";
import type { PostType } from "@/lib/postTypes";
import { storagePathFromUrl, uploadJpeg } from "./storage";

export async function createPost(input: {
  title: string;
  description: string;
  date: string; // ISO
  type: PostType;
  image: Blob | null;
  /** Si lo mandas, el post se publica a nombre de esa academia (solo su admin puede) */
  academyId?: string;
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
    academy_id: input.academyId ?? null,
  });
  if (error) throw error;
}

export async function fetchPosts(uid: string): Promise<Post[]> {
  const { data, error } = await supabase()
    .from("posts")
    .select()
    .eq("author_id", uid)
    .is("academy_id", null) // los posts de academia no salen en el perfil personal
    .order("date", { ascending: false }) // más recientes primero
    .order("created_at", { ascending: false }); // desempate si tienen la misma fecha
  if (error) throw error;
  return (data ?? []) as Post[];
}

/** Posts publicados por una academia */
export async function fetchAcademyPosts(academyId: string): Promise<Post[]> {
  const { data, error } = await supabase()
    .from("posts")
    .select()
    .eq("academy_id", academyId)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Post[];
}

// ── Editar y borrar ────────────────────────────────────

const NO_PERMISSION = "No se pudo: no tienes permiso o el post ya no existe.";

/**
 * Edita un post. `image`: undefined = dejar la foto como está, null = quitarla,
 * Blob = reemplazarla. No se tocan author_id ni academy_id.
 */
export async function updatePost(
  post: Post,
  input: {
    title: string;
    description: string;
    date: string; // ISO
    type: PostType;
    image: Blob | null | undefined;
  },
) {
  const changes: Record<string, unknown> = {
    title: input.title,
    description: input.description,
    date: input.date,
    type: input.type,
  };

  if (input.image === null) {
    changes.media_url = null;
  } else if (input.image) {
    const uid = await currentUserId();
    if (!uid) return;
    changes.media_url = await uploadJpeg("posts", `${uid.toLowerCase()}/${crypto.randomUUID()}.jpg`, input.image);
  }

  // .select() para saber cuántas filas cambiaron: si la política de seguridad
  // lo rechaza, Supabase no da error, solo devuelve 0 filas
  const { data, error } = await supabase().from("posts").update(changes).eq("id", post.id).select("id");
  if (error) throw error;
  if (!data || data.length === 0) throw new Error(NO_PERMISSION);

  if (input.image !== undefined && post.media_url) await removeImage(post.media_url);
}

export async function deletePost(post: Post) {
  const { data, error } = await supabase().from("posts").delete().eq("id", post.id).select("id");
  if (error) throw error;
  if (!data || data.length === 0) throw new Error(NO_PERMISSION);

  if (post.media_url) await removeImage(post.media_url);
}

/**
 * Borra la foto del bucket "posts". Es "lo intento": si la política de Storage no lo
 * permite, la foto se queda ahí sin usar, pero el post ya se editó/borró bien.
 */
async function removeImage(url: string) {
  const path = storagePathFromUrl(url, "posts");
  if (!path) return;
  try {
    await supabase().storage.from("posts").remove([path]);
  } catch {
    /* se ignora a propósito */
  }
}
