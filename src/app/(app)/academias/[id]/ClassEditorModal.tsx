"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { ErrorBanner, errorText, Modal, Spinner } from "@/components/ui";
import { addDays, combine, toDayInput, toTimeInput } from "@/lib/dates";
import { createClasses, deleteClass, updateClass } from "@/lib/services/classes";
import type { AcademyClass, AcademyMember, ClassInput } from "@/lib/types";

export function ClassEditorModal({
  academyId,
  staff,
  day,
  existing, // undefined = clase nueva
  onClose,
  onSaved,
}: {
  academyId: string;
  staff: AcademyMember[];
  day: Date;
  existing?: AcademyClass;
  onClose: () => void;
  onSaved: () => void;
}) {
  // Valores por defecto para una clase nueva: 7:00 pm, 1.5 horas
  const [title, setTitle] = useState(existing?.title ?? "");
  const [dayInput, setDayInput] = useState(toDayInput(existing ? new Date(existing.starts_at) : day));
  const [start, setStart] = useState(existing ? toTimeInput(new Date(existing.starts_at)) : "19:00");
  const [end, setEnd] = useState(existing ? toTimeInput(new Date(existing.ends_at)) : "20:30");
  const [coachId, setCoachId] = useState(existing?.coach_id ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [weeks, setWeeks] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validTimes = combine(dayInput, end) > combine(dayInput, start);
  const canSave = title.trim() !== "" && validTimes && !saving;

  /** La clase de la semana N (0 = la elegida) */
  function input(weekOffset: number): ClassInput {
    const base = combine(dayInput, "00:00");
    const d = toDayInput(addDays(base, weekOffset * 7));
    return {
      academy_id: academyId,
      title: title.trim(),
      starts_at: combine(d, start).toISOString(),
      ends_at: combine(d, end).toISOString(),
      coach_id: coachId || null,
      notes: notes.trim() || null,
    };
  }

  async function run(action: () => Promise<void>) {
    setSaving(true);
    setError(null);
    try {
      await action();
      onSaved();
    } catch (e) {
      setError(errorText(e));
      setSaving(false);
    }
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!canSave) return;
    run(() =>
      existing
        ? updateClass(existing.id, input(0))
        : createClasses(Array.from({ length: weeks }, (_, i) => input(i))),
    );
  }

  function remove() {
    if (!existing || !confirm("¿Eliminar esta clase?")) return;
    run(() => deleteClass(existing.id));
  }

  const row = "flex items-center justify-between gap-3 px-4 py-3";

  return (
    <Modal
      open
      onClose={onClose}
      title={existing ? "Editar clase" : "Nueva clase"}
      actions={
        <button type="submit" form="class-editor" className="btn-primary" disabled={!canSave}>
          {saving ? <Spinner className="size-4" /> : "Guardar"}
        </button>
      }
    >
      <form id="class-editor" onSubmit={save} className="flex flex-col gap-4">
        <ErrorBanner message={error} onClose={() => setError(null)} />

        <p className="section-title -mb-2">Clase</p>
        <div className="card flex flex-col divide-y divide-black/5">
          <input
            className="bg-transparent px-4 py-3 outline-none"
            placeholder="Título (ej. Fundamentos, No-Gi, Open mat)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
          <label className={row}>
            Día
            <input type="date" className="bg-transparent text-zinc-600 outline-none" value={dayInput} onChange={(e) => setDayInput(e.target.value)} />
          </label>
          <label className={row}>
            Inicio
            <input type="time" className="bg-transparent text-zinc-600 outline-none" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label className={row}>
            Fin
            <input type="time" className="bg-transparent text-zinc-600 outline-none" value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        {!validTimes && <p className="-mt-2 px-1 text-xs text-red-600">La hora de fin debe ser después del inicio.</p>}

        <p className="section-title -mb-2">Coach</p>
        <label className={`card ${row}`}>
          Imparte
          <select className="bg-transparent text-zinc-600 outline-none" value={coachId} onChange={(e) => setCoachId(e.target.value)}>
            <option value="">Sin asignar</option>
            {staff.map((m) => (
              <option key={m.profile.id} value={m.profile.id}>
                {m.profile.full_name}
              </option>
            ))}
          </select>
        </label>

        <p className="section-title -mb-2">Notas</p>
        <textarea
          className="card resize-none px-4 py-3 outline-none"
          rows={2}
          placeholder="Opcional"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {existing ? (
          <button type="button" className="card px-4 py-3 text-left font-medium text-red-600 hover:bg-red-50" onClick={remove}>
            Eliminar clase
          </button>
        ) : (
          <div>
            <div className={`card ${row}`}>
              <span>
                Repetir: {weeks} {weeks === 1 ? "semana" : "semanas"}
              </span>
              <div className="flex overflow-hidden rounded-lg bg-zinc-100">
                <button type="button" className="px-3 py-1.5 disabled:opacity-40" disabled={weeks <= 1} onClick={() => setWeeks(weeks - 1)} aria-label="Menos semanas">
                  <Minus className="size-4" />
                </button>
                <button type="button" className="border-l border-black/10 px-3 py-1.5 disabled:opacity-40" disabled={weeks >= 12} onClick={() => setWeeks(weeks + 1)} aria-label="Más semanas">
                  <Plus className="size-4" />
                </button>
              </div>
            </div>
            <p className="px-1 pt-2 text-xs text-zinc-500">Crea la misma clase cada semana, el mismo día y a la misma hora.</p>
          </div>
        )}
      </form>
    </Modal>
  );
}
