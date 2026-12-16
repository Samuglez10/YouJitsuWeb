"use client";

/* eslint-disable @next/next/no-img-element */
import { ImagePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { ErrorBanner, errorText, Modal, Spinner } from "@/components/ui";
import { dayInputToISO, toDayInput, todayInput } from "@/lib/dates";
import { POST_TYPES, type PostType } from "@/lib/postTypes";
import { createPost, updatePost } from "@/lib/services/posts";
import { toJpeg } from "@/lib/services/storage";
import type { Post } from "@/lib/types";

export function CreatePostModal({
  academyId,
  post,
  onClose,
  onPublished,
}: {
  /** Si lo mandas, el post es de esa academia en vez de personal */
  academyId?: string;
  /** Si lo mandas, en vez de crear se edita este post */
  post?: Post;
  onClose: () => void;
  onPublished: () => void;
}) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [description, setDescription] = useState(post?.description ?? "");
  const [date, setDate] = useState(post ? toDayInput(new Date(post.date)) : todayInput());
  const [type, setType] = useState<PostType>((post?.type as PostType | undefined) ?? "training");
  const [image, setImage] = useState<File | null>(null); // foto nueva elegida
  const [preview, setPreview] = useState<string | null>(post?.media_url ?? null);
  const [imageChanged, setImageChanged] = useState(false); // ¿quitó o cambió la foto?
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const canPublish = title.trim() !== "" && !publishing;

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!canPublish) return;
    setPublishing(true);
    setError(null);
    try {
      if (post) {
        await updatePost(post, {
          title: title.trim(),
          description: description.trim(),
          date: dayInputToISO(date),
          type,
          // undefined = dejar la foto igual, null = quitarla, Blob = reemplazarla
          image: !imageChanged ? undefined : image ? await toJpeg(image) : null,
        });
      } else {
        await createPost({
          title: title.trim(),
          description: description.trim(),
          date: dayInputToISO(date),
          type,
          image: image ? await toJpeg(image) : null,
          academyId,
        });
      }
      onPublished();
    } catch (err) {
      setError(errorText(err));
      setPublishing(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={post ? "Editar post" : academyId ? "Post de la academia" : "Nuevo post"}
      actions={
        <button type="submit" form="new-post" className="btn-primary" disabled={!canPublish}>
          {publishing ? <Spinner className="size-4" /> : post ? "Guardar" : "Publicar"}
        </button>
      }
    >
      <form id="new-post" onSubmit={publish} className="flex flex-col gap-4">
        <ErrorBanner message={error} onClose={() => setError(null)} />

        <p className="section-title -mb-2">Post</p>
        <div className="card flex flex-col divide-y divide-black/5">
          <input
            className="bg-transparent px-4 py-3 outline-none"
            placeholder="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
          <textarea
            className="resize-none bg-transparent px-4 py-3 outline-none"
            rows={4}
            placeholder="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <p className="section-title -mb-2">Detalles</p>
        <div className="card flex flex-col divide-y divide-black/5">
          <div className="flex flex-wrap gap-2 px-4 py-3" role="radiogroup" aria-label="Tipo">
            {POST_TYPES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={type === value}
                onClick={() => setType(value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  type === value ? "bg-brand text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </div>
          <label className="flex items-center justify-between px-4 py-3">
            Fecha
            <input type="date" className="bg-transparent text-zinc-600 outline-none" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
        </div>

        <p className="section-title -mb-2">Contenido</p>
        <div className="card p-3">
          {preview ? (
            <div className="flex flex-col gap-2">
              <img src={preview} alt="" className="h-52 w-full rounded-xl object-cover" />
              <button
                type="button"
                className="btn-ghost self-start text-red-600"
                onClick={() => {
                  setImage(null);
                  setPreview(null);
                  setImageChanged(true);
                }}
              >
                Quitar foto
              </button>
            </div>
          ) : (
            <label className="btn-ghost w-full cursor-pointer justify-start">
              <ImagePlus className="size-5" /> Agregar foto
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setImage(f);
                  setPreview(URL.createObjectURL(f));
                  setImageChanged(true);
                }}
              />
            </label>
          )}
        </div>
      </form>
    </Modal>
  );
}
