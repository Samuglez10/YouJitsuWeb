// Ayudas para fechas. Los <input type="date"> y "time" trabajan con texto
// ("2026-12-15", "19:00") en la hora local; Supabase guarda en UTC (ISO).

const pad = (n: number) => String(n).padStart(2, "0");

/** Date → "YYYY-MM-DD" en hora local */
export function toDayInput(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayInput() {
  return toDayInput(new Date());
}

/** Date → "HH:MM" en hora local */
export function toTimeInput(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Junta un día y una hora locales en un Date (combine() de ClassEditorView) */
export function combine(day: string, time: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  return new Date(y, m - 1, d, h, min);
}

/** "YYYY-MM-DD" → ISO a mediodía local, para que la zona horaria no cambie el día */
export function dayInputToISO(day: string) {
  return combine(day, "12:00").toISOString();
}

export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

export function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
}
