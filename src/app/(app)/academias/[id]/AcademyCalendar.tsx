"use client";

import { Check, ChevronLeft, ChevronRight, CirclePlus, Pencil, QrCode, UserRound, Users } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { ErrorBanner, errorText } from "@/components/ui";
import { addMonths, formatTime, sameDay, startOfDay, startOfMonth } from "@/lib/dates";
import { classesOf } from "@/lib/services/classes";
import { cancelEnrollment, enroll, enrollmentsFor } from "@/lib/services/enrollments";
import { currentUserId } from "@/lib/supabase/client";
import { useLoad } from "@/lib/useLoad";
import type { AcademyClass, AcademyMember, ClassEnrollment } from "@/lib/types";
import { ClassEditorModal } from "./ClassEditorModal";
import { EnrollmentQrModal } from "./EnrollmentQrModal";
import { RosterModal } from "./RosterModal";

// En México la semana empieza en domingo
const WEEKDAYS = ["D", "L", "M", "M", "J", "V", "S"];

type EditorMode = { kind: "new"; day: Date } | { kind: "edit"; item: AcademyClass };

export function AcademyCalendar({
  academyId,
  isAdmin,
  isStaff,
  staff,
}: {
  academyId: string;
  isAdmin: boolean;
  /** Admin o coach: puede ver la lista de asistencia y escanear QR */
  isStaff: boolean;
  staff: AcademyMember[];
}) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(() => startOfDay(new Date()));
  const [classes, setClasses] = useState<AcademyClass[]>([]);
  const [enrollments, setEnrollments] = useState<ClassEnrollment[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditorMode | null>(null);
  const [showQr, setShowQr] = useState<AcademyClass | null>(null);
  const [rosterOf, setRosterOf] = useState<AcademyClass | null>(null);
  const [busyClass, setBusyClass] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [list, uid] = await Promise.all([classesOf(academyId, month, addMonths(month, 1)), currentUserId()]);
      setClasses(list);
      setMyId(uid);
      // Un alumno recibe solo sus inscripciones; el staff, las de todos
      setEnrollments(await enrollmentsFor(list.map((c) => c.id)));
    } catch (e) {
      setError(errorText(e));
    }
  }, [academyId, month]);

  useLoad(load);

  /** Días del mes, con huecos (null) al inicio para que el día 1 caiga en su columna */
  const daysInGrid = useMemo(() => {
    const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const leading = month.getDay();
    const days = Array.from({ length: total }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1));
    return [...Array<Date | null>(leading).fill(null), ...days];
  }, [month]);

  const classesOfSelectedDay = classes.filter((c) => sameDay(new Date(c.starts_at), selectedDay));

  /** Mi inscripción por clase, y cuántos se inscribieron / llegaron (esto último solo lo ve el staff) */
  const { mine, counts } = useMemo(() => {
    const mine = new Map<string, ClassEnrollment>();
    const counts = new Map<string, { enrolled: number; attended: number }>();
    for (const e of enrollments) {
      if (e.user_id === myId) mine.set(e.class_id, e);
      const c = counts.get(e.class_id) ?? { enrolled: 0, attended: 0 };
      c.enrolled += 1;
      if (e.checked_in_at) c.attended += 1;
      counts.set(e.class_id, c);
    }
    return { mine, counts };
  }, [enrollments, myId]);

  async function toggleEnrollment(item: AcademyClass) {
    const current = mine.get(item.id);
    if (current && !confirm("¿Cancelar tu inscripción a esta clase?")) return;
    setBusyClass(item.id);
    try {
      if (current) await cancelEnrollment(current.id);
      else await enroll(item.id);
      setEnrollments(await enrollmentsFor(classes.map((c) => c.id)));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusyClass(null);
    }
  }

  function changeMonth(delta: number) {
    const next = addMonths(month, delta);
    setMonth(next);
    // Si regresas al mes actual, selecciona hoy; si no, el día 1
    const today = new Date();
    setSelectedDay(
      next.getMonth() === today.getMonth() && next.getFullYear() === today.getFullYear() ? startOfDay(today) : next,
    );
  }

  const raw = month.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  const monthLabel = raw.charAt(0).toUpperCase() + raw.slice(1); // "Diciembre de 2026"
  const dayLabel = selectedDay.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  return (
    <>
      <section>
        <h2 className="section-title">Calendario</h2>
        <ErrorBanner message={error} onClose={() => setError(null)} />
        <div className="card p-4">
          {/* Mes */}
          <div className="mb-3 flex items-center justify-between">
            <button className="btn-ghost p-2" onClick={() => changeMonth(-1)} aria-label="Mes anterior">
              <ChevronLeft className="size-5" />
            </button>
            <p className="font-semibold">{monthLabel}</p>
            <button className="btn-ghost p-2" onClick={() => changeMonth(1)} aria-label="Mes siguiente">
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1.5 text-center">
            {WEEKDAYS.map((d, i) => (
              <span key={i} className="pb-1 text-xs font-semibold text-zinc-500">
                {d}
              </span>
            ))}
            {daysInGrid.map((day, i) => {
              if (!day) return <span key={`empty-${i}`} />;
              const isSelected = sameDay(day, selectedDay);
              const isToday = sameDay(day, new Date());
              const hasClasses = classes.some((c) => sameDay(new Date(c.starts_at), day));
              return (
                <button
                  key={day.getDate()}
                  onClick={() => setSelectedDay(day)}
                  className="flex flex-col items-center gap-0.5"
                  aria-pressed={isSelected}
                  aria-label={day.toLocaleDateString("es-MX", { day: "numeric", month: "long" })}
                >
                  <span
                    className={`flex size-8 items-center justify-center rounded-full text-sm transition ${
                      isSelected
                        ? "bg-brand font-semibold text-white"
                        : isToday
                          ? "font-bold text-brand hover:bg-brand-soft"
                          : "hover:bg-zinc-100"
                    }`}
                  >
                    {day.getDate()}
                  </span>
                  <span className={`size-1.5 rounded-full ${hasClasses ? "bg-brand" : "bg-transparent"}`} />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clases del día elegido */}
      <section>
        <h2 className="section-title normal-case first-letter:uppercase">{dayLabel}</h2>
        <ul className="card divide-y divide-black/5">
          {classesOfSelectedDay.length === 0 && <li className="px-4 py-3 text-sm text-zinc-500">Sin clases este día</li>}
          {classesOfSelectedDay.map((item) => (
            <li key={item.id}>
              <ClassRow
                item={item}
                mine={mine.get(item.id)}
                count={isStaff ? (counts.get(item.id) ?? { enrolled: 0, attended: 0 }) : undefined}
                busy={busyClass === item.id}
                onEdit={isAdmin ? () => setEditing({ kind: "edit", item }) : undefined}
                onToggleEnrollment={() => toggleEnrollment(item)}
                onShowQr={() => setShowQr(item)}
                onOpenRoster={isStaff ? () => setRosterOf(item) : undefined}
              />
            </li>
          ))}
          {isAdmin && (
            <li>
              <button className="btn-ghost w-full justify-start rounded-t-none px-4 py-3" onClick={() => setEditing({ kind: "new", day: selectedDay })}>
                <CirclePlus className="size-5" /> Agregar clase
              </button>
            </li>
          )}
        </ul>
      </section>

      {editing && (
        <ClassEditorModal
          academyId={academyId}
          staff={staff}
          day={editing.kind === "new" ? editing.day : new Date(editing.item.starts_at)}
          existing={editing.kind === "edit" ? editing.item : undefined}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}

      {showQr && mine.get(showQr.id) && (
        <EnrollmentQrModal item={showQr} enrollment={mine.get(showQr.id)!} onClose={() => setShowQr(null)} />
      )}
      {rosterOf && <RosterModal item={rosterOf} onClose={() => setRosterOf(null)} onChanged={load} />}
    </>
  );
}

function ClassRow({
  item,
  mine,
  count,
  busy,
  onEdit,
  onToggleEnrollment,
  onShowQr,
  onOpenRoster,
}: {
  item: AcademyClass;
  mine?: ClassEnrollment;
  /** Solo para el staff */
  count?: { enrolled: number; attended: number };
  busy: boolean;
  onEdit?: () => void;
  onToggleEnrollment: () => void;
  onShowQr: () => void;
  onOpenRoster?: () => void;
}) {
  const finished = new Date(item.ends_at) < new Date();

  return (
    <div className="flex flex-col gap-2.5 px-4 py-3">
      <div className="flex items-start gap-3">
        <div className="w-16 shrink-0 text-right">
          <p className="text-sm font-semibold">{formatTime(item.starts_at)}</p>
          <p className="text-xs text-zinc-500">{formatTime(item.ends_at)}</p>
        </div>
        <span className="w-[3px] self-stretch rounded-full bg-brand" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{item.title}</p>
          <p className="flex items-center gap-1 text-xs text-zinc-500">
            <UserRound className="size-3" /> {item.coach?.full_name ?? "Sin coach asignado"}
          </p>
          {item.notes && <p className="text-xs text-zinc-500">{item.notes}</p>}
        </div>
        {onEdit && (
          <button onClick={onEdit} className="rounded-full p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700" aria-label={`Editar ${item.title}`}>
            <Pencil className="size-4" />
          </button>
        )}
      </div>

      {/* Acciones: alineadas con el texto de la clase (ancho de la hora + barra + separaciones) */}
      <div className="flex flex-wrap items-center gap-2 pl-[calc(4rem+3px+1.5rem)]">
        {mine?.checked_in_at ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-200">
            <Check className="size-3.5" /> Asististe
          </span>
        ) : mine ? (
          <>
            <button className="btn-primary px-3 py-1.5 text-xs" onClick={onShowQr}>
              <QrCode className="size-4" /> Mi QR
            </button>
            <button className="btn-ghost px-3 py-1.5 text-xs" disabled={busy} onClick={onToggleEnrollment}>
              Cancelar inscripción
            </button>
          </>
        ) : !finished ? (
          <button className="btn-primary px-3 py-1.5 text-xs" disabled={busy} onClick={onToggleEnrollment}>
            Apuntarme
          </button>
        ) : null}

        {onOpenRoster && count && (
          <button className="btn-ghost px-3 py-1.5 text-xs" onClick={onOpenRoster}>
            <Users className="size-4" /> Asistencia · {count.attended}/{count.enrolled}
          </button>
        )}
      </div>
    </div>
  );
}
