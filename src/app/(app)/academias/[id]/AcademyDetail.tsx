"use client";

import { ChevronLeft, MapPin, Plus, SquarePen, X } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { MiniBelt } from "@/components/Belt";
import { CreatePostModal } from "@/components/CreatePostModal";
import { PostCard } from "@/components/PostCard";
import {
  AcademyLogo,
  Avatar,
  EmptyState,
  ErrorBanner,
  errorText,
  ImagePicker,
  RoleBadge,
  Spinner,
} from "@/components/ui";
import { toBelt } from "@/lib/belts";
import * as academies from "@/lib/services/academies";
import { deletePost, fetchAcademyPosts } from "@/lib/services/posts";
import { toJpeg } from "@/lib/services/storage";
import { currentUserId } from "@/lib/supabase/client";
import { useLoad } from "@/lib/useLoad";
import type { Academy, AcademyMember, Post, UserProfile } from "@/lib/types";
import { AcademyCalendar } from "./AcademyCalendar";

export function AcademyDetail() {
  const { id } = useParams<{ id: string }>();
  const [academy, setAcademy] = useState<Academy | null>(null);
  const [members, setMembers] = useState<AcademyMember[]>([]);
  const [followers, setFollowers] = useState<UserProfile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [showNewPost, setShowNewPost] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [myId, setMyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // En Swift el rol llegaba desde la lista; aquí lo sacamos del staff
  const myRole = members.find((m) => m.profile.id === myId)?.role ?? null;
  const isAdmin = myRole === "admin";
  const isFollowing = followers.some((f) => f.id === myId);
  const followersNotStaff = useMemo(() => {
    const staffIds = new Set(members.map((m) => m.profile.id));
    return followers.filter((f) => !staffIds.has(f.id));
  }, [members, followers]);

  const load = useCallback(async () => {
    try {
      const [a, m, f, p, uid] = await Promise.all([
        academies.fetchAcademy(id),
        academies.members(id),
        academies.followers(id),
        fetchAcademyPosts(id),
        currentUserId(),
      ]);
      setAcademy(a);
      setMembers(m);
      setFollowers(f);
      setPosts(p);
      setMyId(uid);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useLoad(load);

  /** Corre una acción, muestra el error si falla y bloquea botones mientras tanto */
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function removePost(post: Post) {
    if (!confirm("¿Eliminar este post de la academia? No se puede deshacer.")) return;
    setDeletingPostId(post.id);
    try {
      await deletePost(post);
      setPosts(await fetchAcademyPosts(id));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setDeletingPostId(null);
    }
  }

  const toggleFollow = () =>
    run(async () => {
      if (isFollowing) await academies.unfollow(id);
      else await academies.follow(id);
      setFollowers(await academies.followers(id));
    });

  const makeCoach = (userId: string) =>
    run(async () => {
      await academies.addCoach(userId, id);
      setMembers(await academies.members(id));
    });

  const removeCoach = (userId: string) =>
    run(async () => {
      await academies.removeCoach(userId, id);
      setMembers(await academies.members(id));
    });

  async function changeLogo(file: File) {
    setUploading(true);
    try {
      const url = await academies.uploadLogo(id, await toJpeg(file));
      setAcademy((a) => a && { ...a, logo_url: url });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-zinc-400">
        <Spinner className="size-7" />
      </div>
    );
  }
  if (!academy) {
    return <p className="py-20 text-center text-zinc-500">No se encontró la academia.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/academias" className="btn-ghost -ml-3 self-start">
        <ChevronLeft className="size-4" /> Academias
      </Link>
      <ErrorBanner message={error} onClose={() => setError(null)} />

      {/* Encabezado */}
      <section className="card flex flex-col items-center gap-2.5 px-5 py-6 text-center">
        {isAdmin ? (
          <ImagePicker shape="rounded" size={96} currentUrl={academy.logo_url} onPick={changeLogo} disabled={uploading} />
        ) : (
          <AcademyLogo url={academy.logo_url} size={96} />
        )}
        <h1 className="text-xl font-bold">{academy.name}</h1>
        {academy.city && (
          <p className="flex items-center gap-1 text-sm text-zinc-500">
            <MapPin className="size-4" /> {academy.city}
          </p>
        )}
        {academy.description && <p className="max-w-md whitespace-pre-line">{academy.description}</p>}
        <p className="text-sm text-zinc-500">
          {followers.length} {followers.length === 1 ? "seguidor" : "seguidores"}
        </p>

        {/* El staff no necesita seguir su propia academia */}
        {myRole === null && (
          <button
            onClick={toggleFollow}
            disabled={busy}
            className={`btn-primary w-full max-w-xs ${isFollowing ? "bg-zinc-400 hover:bg-zinc-500" : ""}`}
          >
            {isFollowing ? "Siguiendo" : "Seguir"}
          </button>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Publicaciones</h2>
          {isAdmin && (
            <button className="btn-ghost" onClick={() => setShowNewPost(true)}>
              <Plus className="size-4" /> Post
            </button>
          )}
        </div>
        {posts.length === 0 ? (
          <div className="card">
            <EmptyState icon={<SquarePen />} title="Sin publicaciones">
              {isAdmin ? "Toca “Post” para compartir un aviso o información de tu academia." : "Esta academia aún no ha publicado nada."}
            </EmptyState>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {posts.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                onEdit={isAdmin ? () => setEditingPost(p) : undefined}
                onDelete={isAdmin ? () => removePost(p) : undefined}
                deleting={deletingPostId === p.id}
              />
            ))}
          </div>
        )}
      </section>

      <AcademyCalendar academyId={academy.id} isAdmin={isAdmin} isStaff={myRole !== null} staff={members} />

      <section>
        <h2 className="section-title">Staff</h2>
        <ul className="card divide-y divide-black/5">
          {members.map((m) => (
            <PersonRow key={m.profile.id} profile={m.profile}>
              <RoleBadge role={m.role} />
              {isAdmin && m.role === "coach" && (
                <button
                  onClick={() => removeCoach(m.profile.id)}
                  disabled={busy}
                  className="rounded-full p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                  title="Quitar coach"
                  aria-label={`Quitar a ${m.profile.full_name} como coach`}
                >
                  <X className="size-4" />
                </button>
              )}
            </PersonRow>
          ))}
        </ul>
      </section>

      {isAdmin && (
        <section>
          <h2 className="section-title">Seguidores ({followers.length})</h2>
          <ul className="card divide-y divide-black/5">
            {followersNotStaff.length === 0 && (
              <li className="px-4 py-3 text-sm text-zinc-500">Cuando alguien siga a tu academia, aparecerá aquí.</li>
            )}
            {followersNotStaff.map((f) => (
              <PersonRow key={f.id} profile={f}>
                <button className="btn-primary px-3 py-1.5 text-xs" disabled={busy} onClick={() => makeCoach(f.id)}>
                  Hacer coach
                </button>
              </PersonRow>
            ))}
          </ul>
          <p className="px-1 pt-2 text-xs text-zinc-500">Solo los seguidores pueden ser coaches.</p>
        </section>
      )}

      {editingPost && (
        <CreatePostModal
          post={editingPost}
          academyId={academy.id}
          onClose={() => setEditingPost(null)}
          onPublished={async () => {
            setEditingPost(null);
            setPosts(await fetchAcademyPosts(id));
          }}
        />
      )}

      {showNewPost && (
        <CreatePostModal
          academyId={academy.id}
          onClose={() => setShowNewPost(false)}
          onPublished={async () => {
            setShowNewPost(false);
            setPosts(await fetchAcademyPosts(id));
          }}
        />
      )}
    </div>
  );
}

function PersonRow({ profile, children }: { profile: UserProfile; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Avatar url={profile.photo_url} size={36} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <span className="truncate">{profile.full_name}</span>
          <MiniBelt belt={toBelt(profile.belt)} degrees={profile.degrees} />
        </p>
        <p className="text-xs text-zinc-500">@{profile.user_name}</p>
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </li>
  );
}
