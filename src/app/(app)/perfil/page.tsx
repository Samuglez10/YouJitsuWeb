"use client";

import { Pencil, Plus, SquarePen, Swords } from "lucide-react";
import { useCallback, useState } from "react";
import { BeltView } from "@/components/Belt";
import { PageHeader } from "@/components/PageHeader";
import { CreatePostModal } from "@/components/CreatePostModal";
import { PostCard } from "@/components/PostCard";
import { Avatar, Chip, EmptyState, ErrorBanner, errorText, Spinner } from "@/components/ui";
import { toBelt } from "@/lib/belts";
import { signOut } from "@/lib/services/auth";
import { deletePost, fetchPosts } from "@/lib/services/posts";
import { fetchProfile } from "@/lib/services/profile";
import { currentUserId } from "@/lib/supabase/client";
import { useLoad } from "@/lib/useLoad";
import type { Post, UserProfile } from "@/lib/types";
import { EditProfileModal } from "./EditProfileModal";

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showNewPost, setShowNewPost] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  const loadPosts = useCallback(async () => {
    const uid = await currentUserId();
    if (!uid) return;
    try {
      setPosts(await fetchPosts(uid));
    } catch (e) {
      setError(errorText(e));
    }
  }, []);

  const load = useCallback(async () => {
    const uid = await currentUserId();
    if (!uid) return;
    try {
      const p = await fetchProfile(uid);
      setProfile(p);
      if (!p) setError("No se encontró tu perfil");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
    await loadPosts();
  }, [loadPosts]);

  useLoad(load);

  async function removePost(post: Post) {
    if (!confirm("¿Eliminar este post? No se puede deshacer.")) return;
    setDeletingId(post.id);
    try {
      await deletePost(post);
      await loadPosts();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Perfil"
        actions={
          profile && (
            <>
              <button className="btn-ghost" onClick={() => setShowNewPost(true)}>
                <Plus className="size-4" /> Post
              </button>
              <button className="btn-ghost" onClick={() => setShowEdit(true)}>
                <Pencil className="size-4" /> Editar
              </button>
            </>
          )
        }
      />
      <ErrorBanner message={error} onClose={() => setError(null)} />

      {loading ? (
        <div className="flex justify-center py-20 text-zinc-400">
          <Spinner className="size-7" />
        </div>
      ) : profile ? (
        <div className="flex flex-col gap-6">
          <section className="card flex flex-col items-center gap-4 px-5 py-6 text-center">
            <Avatar url={profile.photo_url} size={120} />
            <div>
              <h2 className="text-xl font-bold">{profile.full_name || "Tu nombre"}</h2>
              {profile.user_name && <p className="text-zinc-500">@{profile.user_name}</p>}
            </div>

            <div className="flex w-full max-w-xs flex-col items-center gap-2">
              {profile.discipline && <Chip icon={Swords}>{profile.discipline}</Chip>}
              <BeltView belt={toBelt(profile.belt)} degrees={profile.degrees} />
            </div>

            {profile.bio && <p className="max-w-md whitespace-pre-line">{profile.bio}</p>}

            {/* Estadísticas */}
            <div className="flex w-full max-w-xs divide-x divide-black/10 rounded-2xl bg-zinc-100 py-3">
              <Stat label="Posts" value={posts.length} />
              <Stat label="Amigos" value={0} />
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-bold">Publicaciones</h2>
            {posts.length === 0 ? (
              <div className="card">
                <EmptyState icon={<SquarePen />} title="Sin publicaciones">
                  Toca “Post” para compartir tu primera técnica o entrenamiento.
                </EmptyState>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {posts.map((p) => (
                  <PostCard
                    key={p.id}
                    post={p}
                    onEdit={() => setEditingPost(p)}
                    onDelete={() => removePost(p)}
                    deleting={deletingId === p.id}
                  />
                ))}
              </div>
            )}
          </section>

          <button className="btn-ghost self-center text-red-600" onClick={() => signOut()}>
            Cerrar sesión
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-16 text-zinc-500">
          No se pudo cargar el perfil
          <button className="btn-ghost text-red-600" onClick={() => signOut()}>
            Cerrar sesión
          </button>
        </div>
      )}

      {showEdit && profile && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEdit(false)}
          onSaved={(p) => {
            setProfile(p);
            setShowEdit(false);
          }}
        />
      )}
      {showNewPost && (
        <CreatePostModal
          onClose={() => setShowNewPost(false)}
          onPublished={() => {
            setShowNewPost(false);
            loadPosts();
          }}
        />
      )}
      {editingPost && (
        <CreatePostModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onPublished={() => {
            setEditingPost(null);
            loadPosts();
          }}
        />
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-1 flex-col items-center">
      <span className="font-semibold">{value}</span>
      <span className="text-xs text-zinc-500">{label}</span>
    </div>
  );
}
