import { supabase } from "@/lib/supabase/client";

// Traducción de AuthManager.swift

export async function signIn(email: string, password: string) {
  const { error } = await supabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUp(input: {
  userName: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  belt: string;
  degrees: number;
}) {
  // El trigger de SQL crea la fila en "profiles" con estos datos
  const { data, error } = await supabase().auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        user_name: input.userName,
        full_name: input.fullName,
        phone: input.phone,
        belt: input.belt,
        degrees: input.degrees,
      },
    },
  });
  if (error) throw error;
  // Si la confirmación de correo está apagada, Supabase abre sesión;
  // la cerramos para mandarlo al login, igual que en la app de iOS
  if (data.session) await supabase().auth.signOut();
}

export async function signOut() {
  await supabase().auth.signOut();
}
