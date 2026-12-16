// Modelos de la app. Los nombres de campos son los mismos que en Supabase (snake_case),
// así no hace falta traducir nada como con los CodingKeys de Swift.

export type UUID = string;

export interface UserProfile {
  id: UUID;
  user_name: string;
  full_name: string;
  belt: string;
  degrees: number;
  bio: string | null;
  discipline: string | null;
  photo_url: string | null;
  academy_id: UUID | null;
  created_at: string | null;
}

export const DISCIPLINE_OPTIONS = [
  "Jiu-Jitsu Brasileño",
  "No-Gi / Grappling",
  "MMA",
  "Otra",
] as const;

export interface Post {
  id: UUID;
  author_id: UUID;
  title: string;
  description: string;
  date: string;
  type: string;
  media_url: string | null;
  /** Si trae un id, el post es de esa academia; si es null, es un post personal */
  academy_id: UUID | null;
  created_at: string | null;
}

export interface Academy {
  id: UUID;
  name: string;
  description: string;
  city: string | null;
  logo_url: string | null;
  owner_id: UUID;
  created_at: string | null;
}

export type AcademyRole = "admin" | "coach";

export const ROLE_LABEL: Record<AcademyRole, string> = {
  admin: "Admin",
  coach: "Coach",
};

/** Una academia a la que pertenezco, con mi rol */
export interface MyAcademy {
  role: AcademyRole;
  academy: Academy;
}

/** Un miembro del staff con su perfil */
export interface AcademyMember {
  role: AcademyRole;
  profile: UserProfile;
}

export interface AcademyClass {
  id: UUID;
  academy_id: UUID;
  title: string;
  starts_at: string;
  ends_at: string;
  coach_id: UUID | null;
  notes: string | null;
  coach: UserProfile | null; // viene unido desde profiles
}

export interface ClassInput {
  academy_id: UUID;
  title: string;
  starts_at: string;
  ends_at: string;
  coach_id: UUID | null;
  notes: string | null;
}

/** Un alumno inscrito a una clase. checked_in_at se llena cuando el coach escanea su QR. */
export interface ClassEnrollment {
  id: UUID;
  class_id: UUID;
  user_id: UUID;
  created_at: string | null;
  checked_in_at: string | null;
  profile?: UserProfile | null; // solo viene en la lista de asistencia
}

/** Lo que responde check_in_enrollment */
export interface CheckInResult {
  already: boolean;
  full_name: string | null;
  checked_in_at: string;
}
