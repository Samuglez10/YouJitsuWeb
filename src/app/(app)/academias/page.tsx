"use client";

import { MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { AcademyLogo, ErrorBanner, errorText, RoleBadge, Spinner } from "@/components/ui";
import { allAcademies, followedAcademies, myAcademies } from "@/lib/services/academies";
import { useLoad } from "@/lib/useLoad";
import type { Academy, AcademyRole, MyAcademy } from "@/lib/types";
import { CreateAcademyModal } from "./CreateAcademyModal";

export default function AcademiesPage() {
  const [mine, setMine] = useState<MyAcademy[]>([]); // soy admin o coach
  const [following, setFollowing] = useState<Academy[]>([]); // las sigo
  const [others, setOthers] = useState<Academy[]>([]); // el resto
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const load = useCallback(async () => {
    try {
      const [m, f, all] = await Promise.all([myAcademies(), followedAcademies(), allAcademies()]);
      const myIds = new Set(m.map((x) => x.academy.id));
      const fol = f.filter((a) => !myIds.has(a.id));
      const known = new Set([...myIds, ...fol.map((a) => a.id)]);
      setMine(m);
      setFollowing(fol);
      setOthers(all.filter((a) => !known.has(a.id)));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useLoad(load);

  return (
    <>
      <PageHeader
        title="Academias"
        actions={
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus className="size-4" /> Nueva
          </button>
        }
      />
      <ErrorBanner message={error} onClose={() => setError(null)} />

      {loading ? (
        <div className="flex justify-center py-20 text-zinc-400">
          <Spinner className="size-7" />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <section>
            <h2 className="section-title">Mis academias</h2>
            <div className="card divide-y divide-black/5">
              {mine.length === 0 && (
                <p className="px-4 py-3 text-sm text-zinc-500">
                  Aún no administras ni das clases en ninguna academia. Toca “Nueva” para crear una.
                </p>
              )}
              {mine.map((item) => (
                <AcademyRow key={item.academy.id} academy={item.academy} role={item.role} />
              ))}
            </div>
          </section>

          {following.length > 0 && (
            <section>
              <h2 className="section-title">Siguiendo</h2>
              <div className="card divide-y divide-black/5">
                {following.map((a) => (
                  <AcademyRow key={a.id} academy={a} />
                ))}
              </div>
            </section>
          )}

          {others.length > 0 && (
            <section>
              <h2 className="section-title">Explorar</h2>
              <div className="card divide-y divide-black/5">
                {others.map((a) => (
                  <AcademyRow key={a.id} academy={a} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {showCreate && (
        <CreateAcademyModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}
    </>
  );
}

function AcademyRow({ academy, role }: { academy: Academy; role?: AcademyRole }) {
  return (
    <Link
      href={`/academias/${academy.id}`}
      className="flex items-center gap-3 px-4 py-3 transition first:rounded-t-2xl last:rounded-b-2xl hover:bg-zinc-50"
    >
      <AcademyLogo url={academy.logo_url} size={44} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{academy.name}</p>
        {academy.city && (
          <p className="flex items-center gap-1 text-xs text-zinc-500">
            <MapPin className="size-3" /> {academy.city}
          </p>
        )}
      </div>
      {role && <RoleBadge role={role} />}
    </Link>
  );
}
