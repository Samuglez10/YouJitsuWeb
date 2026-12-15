import { supabase } from "@/lib/supabase/client";
import type { AcademyClass, ClassInput } from "@/lib/types";

/** Clases de una academia entre dos fechas */
export async function classesOf(academyId: string, from: Date, to: Date): Promise<AcademyClass[]> {
  const { data, error } = await supabase()
    .from("classes")
    .select("*, coach:profiles(*)")
    .eq("academy_id", academyId)
    .gte("starts_at", from.toISOString())
    .lt("starts_at", to.toISOString())
    .order("starts_at");
  if (error) throw error;
  return (data ?? []) as AcademyClass[];
}

export async function createClasses(classes: ClassInput[]) {
  const { error } = await supabase().from("classes").insert(classes);
  if (error) throw error;
}

// coach_id: null sí se manda, para que "Sin asignar" quite al coach al editar
export async function updateClass(id: string, input: ClassInput) {
  const { error } = await supabase().from("classes").update(input).eq("id", id);
  if (error) throw error;
}

export async function deleteClass(id: string) {
  const { error } = await supabase().from("classes").delete().eq("id", id);
  if (error) throw error;
}
