"use client";

/* eslint-disable @next/next/no-img-element */
import { ImagePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { ErrorBanner, errorText, Modal, Spinner } from "@/components/ui";
import { todayInput, dayInputToISO } from "@/lib/dates";
import { POST_TYPES, type PostType } from "@/lib/postTypes";
import { createPost } from "@/lib/services/posts";
import { toJpeg } from "@/lib/services/storage";

export function CreatePostModal({ onClose, onPublished }: { onClose: () => void; onPublished: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayInput());
  const [type, setType] = useState<PostType>("training");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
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
      await createPost({
        title: title.trim(),
        description: description.trim(),
        date: dayInputToISO(date),
        type,
        image: image ? await toJpeg(image) : null,
      });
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
      title="Nuevo post"
      actions={
        <button type="submit" form="new-post" className="btn-primary" disabled={!canPublish}>
          {publishing ? <Spinner className="size-4" /> : "Publicar"}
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
                }}
              />
            </label>
          )}
        </div>
      </form>
    </Modal>
  );
}
