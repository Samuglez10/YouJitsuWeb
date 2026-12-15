"use client";

import { Check, QrCode, RefreshCw } from "lucide-react";
import { useCallback, useState } from "react";
import { MiniBelt } from "@/components/Belt";
import { Avatar, ErrorBanner, errorText, Modal, Spinner } from "@/components/ui";
import { toBelt } from "@/lib/belts";
import { formatTime } from "@/lib/dates";
import { checkIn, roster } from "@/lib/services/enrollments";
import { useLoad } from "@/lib/useLoad";
import type { AcademyClass, ClassEnrollment } from "@/lib/types";
import { QrScanner, type ScanFeedback } from "./QrScanner";

/** Lista de asistencia de una clase (para el staff): quién se inscribió y quién ya llegó */
export function RosterModal({
  item,
  onClose,
  onChanged,
}: {
  item: AcademyClass;
  onClose: () => void;
  /** Avisa al calendario para que actualice sus conteos */
  onChanged: () => void;
}) {
  const [list, setList] = useState<ClassEnrollment[] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setList(await roster(item.id));
    } catch (e) {
      setError(errorText(e));
    }
  }, [item.id]);

  useLoad(load);

  const attended = list?.filter((e) => e.checked_in_at).length ?? 0;

  async function onScan(enrollmentId: string): Promise<ScanFeedback> {
    const r = await checkIn(enrollmentId, item.id);
    await load();
    onChanged();
    const name = r.full_name ?? "Alumno";
    return r.already
      ? { kind: "already", text: `${name} ya estaba registrado` }
      : { kind: "ok", text: `✓ ${name} registrado` };
  }

  async function manualCheckIn(e: ClassEnrollment) {
    setBusyId(e.id);
    try {
      await checkIn(e.id, item.id);
      await load();
      onChanged();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Asistencia"
      actions={
        <button className="btn-ghost p-2" onClick={load} aria-label="Actualizar lista">
          <RefreshCw className="size-4" />
        </button>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <p className="font-bold">{item.title}</p>
          <p className="text-sm text-zinc-500">
            {new Date(item.starts_at).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })} ·{" "}
            {formatTime(item.starts_at)}
          </p>
        </div>

        <ErrorBanner message={error} onClose={() => setError(null)} />

        <button className="btn-primary" onClick={() => setScanning((s) => !s)}>
          <QrCode className="size-4" /> {scanning ? "Cerrar escáner" : "Escanear QR"}
        </button>

        {scanning && <QrScanner onScan={onScan} />}

        <section>
          <h3 className="section-title">
            {list ? `${attended} de ${list.length} ${list.length === 1 ? "inscrito" : "inscritos"} asistieron` : "Inscritos"}
          </h3>
          <ul className="card divide-y divide-black/5">
            {!list && (
              <li className="flex justify-center py-6 text-zinc-400">
                <Spinner />
              </li>
            )}
            {list?.length === 0 && <li className="px-4 py-3 text-sm text-zinc-500">Nadie se ha inscrito todavía.</li>}
            {list?.map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar url={e.profile?.photo_url} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2">
                    <span className="truncate">{e.profile?.full_name ?? "Alumno"}</span>
                    {e.profile && <MiniBelt belt={toBelt(e.profile.belt)} degrees={e.profile.degrees} />}
                  </p>
                  {e.profile && <p className="text-xs text-zinc-500">@{e.profile.user_name}</p>}
                </div>
                {e.checked_in_at ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-green-700">
                    <Check className="size-4" /> {formatTime(e.checked_in_at)}
                  </span>
                ) : (
                  <button className="btn-ghost px-3 py-1.5 text-xs" disabled={busyId === e.id} onClick={() => manualCheckIn(e)}>
                    Marcar llegada
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p className="px-1 pt-2 text-xs text-zinc-500">
            Si alguien no trae el celular, márcalo a mano con &ldquo;Marcar llegada&rdquo;.
          </p>
        </section>
      </div>
    </Modal>
  );
}
