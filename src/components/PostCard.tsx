/* eslint-disable @next/next/no-img-element */
import { Pencil, Trash2 } from "lucide-react";
import { postTypeInfo } from "@/lib/postTypes";
import type { Post } from "@/lib/types";
import { Chip, Spinner } from "./ui";

export function PostCard({
  post,
  onEdit,
  onDelete,
  deleting = false,
}: {
  post: Post;
  /** Si mandas alguna de las dos, salen los botones de editar / borrar */
  onEdit?: () => void;
  onDelete?: () => void;
  /** Mientras se borra: bloquea los botones y muestra un spinner */
  deleting?: boolean;
}) {
  const type = postTypeInfo(post.type);
  const date = new Date(post.date).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <article className="card flex flex-col gap-2.5 p-4">
      {/* Tipo + fecha (+ editar / borrar) */}
      <div className="flex items-center justify-between gap-2">
        <Chip icon={type.icon}>{type.label}</Chip>
        <div className="flex items-center gap-1">
          <time className="text-xs text-zinc-500" dateTime={post.date}>
            {date}
          </time>
          {onEdit && (
            <button
              onClick={onEdit}
              disabled={deleting}
              className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50"
              aria-label={`Editar ${post.title}`}
            >
              <Pencil className="size-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              disabled={deleting}
              className="rounded-full p-1.5 text-zinc-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              aria-label={`Eliminar ${post.title}`}
            >
              {deleting ? <Spinner className="size-4" /> : <Trash2 className="size-4" />}
            </button>
          )}
        </div>
      </div>

      <h3 className="font-semibold">{post.title}</h3>

      {post.media_url && (
        <img src={post.media_url} alt="" className="h-56 w-full rounded-xl bg-zinc-100 object-cover" loading="lazy" />
      )}

      {post.description && <p className="text-sm whitespace-pre-line text-zinc-600">{post.description}</p>}
    </article>
  );
}
