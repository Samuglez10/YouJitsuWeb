import { supabase } from "@/lib/supabase/client";
import type { CheckInResult, ClassEnrollment } from "@/lib/types";

// Inscripción a clases y asistencia con QR.
// Las reglas de seguridad viven en la base de datos: supabase/enrollments_attendance.sql

/**
 * Inscripciones de estas clases. Un alumno recibe solo las suyas; el staff
 * recibe las de todos (así sale el conteo en el calendario).
 */
export async function enrollmentsFor(classIds: string[]): Promise<ClassEnrollment[]> {
  if (classIds.length === 0) return [];
  const { data, error } = await supabase().from("class_enrollments").select().in("class_id", classIds);
  if (error) throw error;
  return (data ?? []) as ClassEnrollment[];
}

export async function enroll(classId: string) {
  // user_id lo pone la base de datos
  const { error } = await supabase().from("class_enrollments").insert({ class_id: classId });
  if (error) throw error;
}

export async function cancelEnrollment(enrollmentId: string) {
  const { error } = await supabase().from("class_enrollments").delete().eq("id", enrollmentId);
  if (error) throw error;
}

/** Lista de una clase con el perfil de cada alumno (solo la ve el staff) */
export async function roster(classId: string): Promise<ClassEnrollment[]> {
  const { data, error } = await supabase()
    .from("class_enrollments")
    .select("*, profile:profiles!class_enrollments_user_id_fkey(*)")
    .eq("class_id", classId)
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as unknown as ClassEnrollment[];
}

/** Marca la asistencia. Falla con un mensaje claro si el QR no es de esa clase, etc. */
export async function checkIn(enrollmentId: string, classId: string): Promise<CheckInResult> {
  const { data, error } = await supabase().rpc("check_in_enrollment", {
    p_enrollment_id: enrollmentId,
    p_class_id: classId,
  });
  if (error) throw error;
  return data as CheckInResult;
}

// ── Contenido del QR ───────────────────────────────────

const QR_PREFIX = "yj:enroll:";

export function qrPayload(enrollmentId: string) {
  return QR_PREFIX + enrollmentId;
}

/** Texto leído de un QR → id de inscripción (o null si no es un QR de YouJitsu) */
export function parseQr(text: string): string | null {
  const t = text.trim();
  if (!t.startsWith(QR_PREFIX)) return null;
  const id = t.slice(QR_PREFIX.length);
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null;
}
