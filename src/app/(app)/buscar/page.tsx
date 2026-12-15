"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { MiniBelt } from "@/components/Belt";
import { PageHeader } from "@/components/PageHeader";
import { Avatar, EmptyState, ErrorBanner, errorText, Spinner } from "@/components/ui";
import { toBelt } from "@/lib/belts";
import { searchUsers } from "@/lib/services/profile";
import type { UserProfile } from "@/lib/types";

export default function SearchPage() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Busca 300 ms después de que dejas de escribir
  useEffect(() => {
    const q = text.trim();
    if (q.length < 2) return;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        setResults(await searchUsers(q));
      } catch (e) {
        setError(errorText(e));
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [text]);

  // Con menos de 2 letras no mostramos nada (sin borrar el estado)
  const searching = text.trim().length >= 2;
  const shown = searching ? results : [];

  return (
    <>
      <PageHeader title="Buscar" />
      <ErrorBanner message={error} onClose={() => setError(null)} />
      <label className="field mb-4 bg-white ring-1 ring-black/5">
        <Search className="size-4 shrink-0 text-zinc-500" />
        <input placeholder="Buscar por usuario" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
        {searching && loading && <Spinner className="size-4 text-zinc-400" />}
      </label>

      {searching && !loading && results.length === 0 ? (
        <div className="card">
          <EmptyState icon={<Search />} title="Sin resultados" />
        </div>
      ) : (
        shown.length > 0 && (
          <ul className="card divide-y divide-black/5">
            {shown.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar url={p.photo_url} />
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate font-medium">
                    {p.full_name} <MiniBelt belt={toBelt(p.belt)} degrees={p.degrees} />
                  </p>
                  <p className="text-xs text-zinc-500">@{p.user_name}</p>
                </div>
              </li>
            ))}
          </ul>
        )
      )}
    </>
  );
}
