"use client";

import { ChevronLeft, ChevronRight, CirclePlus, UserRound } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { ErrorBanner, errorText } from "@/components/ui";
import { addMonths, formatTime, sameDay, startOfDay, startOfMonth } from "@/lib/dates";
import { classesOf } from "@/lib/services/classes";
import { useLoad } from "@/lib/useLoad";
import type { AcademyClass, AcademyMember } from "@/lib/types";
import { ClassEditorModal } from "./ClassEditorModal";

// En México la semana empieza en domingo
const WEEKDAYS = ["D", "L", "M", "M", "J", "V", "S"];

type EditorMode = { kind: "new"; day: Date } | { kind: "edit"; item: AcademyClass };

export function AcademyCalendar({
  academyId,
  isAdmin,
  staff,
}: {
  academyId: string;
  isAdmin: boolean;
  staff: AcademyMember[];
}) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(() => startOfDay(new Date()));
  const [classes, setClasses] = useState<AcademyClass[]>([]);
  const [editing, setEditing] = useState<EditorMode | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setClasses(await classesOf(academyId, month, addMonths(month, 1)));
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
                onClick={isAdmin ? () => setEditing({ kind: "edit", item }) : undefined}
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
    </>
  );
}

function ClassRow({ item, onClick }: { item: AcademyClass; onClick?: () => void }) {
  const content = (
    <>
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
    </>
  );
  const cls = "flex w-full items-start gap-3 px-4 py-3 text-left";
  return onClick ? (
    <button onClick={onClick} className={`${cls} transition hover:bg-zinc-50`}>
      {content}
    </button>
  ) : (
    <div className={cls}>{content}</div>
  );
}
