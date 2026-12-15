/* eslint-disable @next/next/no-img-element */
import { postTypeInfo } from "@/lib/postTypes";
import type { Post } from "@/lib/types";
import { Chip } from "./ui";

export function PostCard({ post }: { post: Post }) {
  const type = postTypeInfo(post.type);
  const date = new Date(post.date).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <article className="card flex flex-col gap-2.5 p-4">
      {/* Tipo + fecha */}
      <div className="flex items-center justify-between">
        <Chip icon={type.icon}>{type.label}</Chip>
        <time className="text-xs text-zinc-500" dateTime={post.date}>
          {date}
        </time>
      </div>

      <h3 className="font-semibold">{post.title}</h3>

      {post.media_url && (
        <img src={post.media_url} alt="" className="h-56 w-full rounded-xl bg-zinc-100 object-cover" loading="lazy" />
      )}

      {post.description && <p className="text-sm whitespace-pre-line text-zinc-600">{post.description}</p>}
    </article>
  );
}
