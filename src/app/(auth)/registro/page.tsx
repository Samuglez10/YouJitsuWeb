"use client";

import { AtSign, Lock, Mail, Phone, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BeltSelector } from "@/components/Belt";
import { errorText, Spinner } from "@/components/ui";
import type { BeltRank } from "@/lib/belts";
import { signUp } from "@/lib/services/auth";
import { AuthCard } from "../AuthCard";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ userName: "", fullName: "", email: "", phone: "", password: "" });
  const [belt, setBelt] = useState<BeltRank>("Blanca");
  const [degrees, setDegrees] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  /** null = todo bien. Si hay texto, es el error a mostrar. */
  function validationError(): string | null {
    const user = form.userName.trim();
    const mail = form.email.trim();
    if (!user || !form.fullName.trim() || !mail || !form.password) return "Completa todos los campos";
    if (user.length < 3 || user.length > 20) return "El usuario debe tener entre 3 y 20 caracteres";
    if (!/^[A-Za-z0-9._]+$/.test(user)) return "El usuario solo puede tener letras, números, punto y guion bajo";
    if (!mail.includes("@") || !mail.includes(".")) return "Escribe un correo válido";
    if (form.password.length < 6) return "La contraseña debe tener al menos 6 caracteres";
    return null;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const invalid = validationError();
    if (invalid) return setError(invalid);
    setLoading(true);
    setError(null);
    try {
      await signUp({
        userName: form.userName.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        belt,
        degrees,
      });
      router.replace("/login?registrado=1");
    } catch (err) {
      setError(errorText(err));
      setLoading(false);
    }
  }

  const fields = [
    { key: "userName", icon: AtSign, placeholder: "Nombre de usuario", type: "text", auto: "username" },
    { key: "fullName", icon: UserRound, placeholder: "Nombre completo", type: "text", auto: "name" },
    { key: "email", icon: Mail, placeholder: "Correo electrónico", type: "email", auto: "email" },
    { key: "phone", icon: Phone, placeholder: "Número de teléfono", type: "tel", auto: "tel" },
    { key: "password", icon: Lock, placeholder: "Contraseña", type: "password", auto: "new-password" },
  ] as const;

  return (
    <AuthCard subtitle="Regístrate para comenzar">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <fieldset disabled={loading} className="flex flex-col gap-4">
          {fields.map(({ key, icon: Icon, placeholder, type, auto }) => (
            <label key={key} className="field">
              <Icon className="size-4 shrink-0 text-zinc-500" />
              <input
                type={type}
                placeholder={placeholder}
                autoComplete={auto}
                autoCapitalize={key === "fullName" ? "words" : "none"}
                value={form[key]}
                onChange={set(key)}
              />
            </label>
          ))}

          <BeltSelector
            belt={belt}
            degrees={degrees}
            onChange={(b, d) => {
              setBelt(b);
              setDegrees(d);
            }}
          />
        </fieldset>

        {error && <p className="text-center text-sm text-red-600">{error}</p>}

        <button type="submit" className="btn-primary py-3" disabled={loading}>
          {loading ? <Spinner /> : "Registrarme"}
        </button>
      </form>

      <Link href="/login" className="text-center text-sm font-bold text-brand hover:underline">
        ¿Ya tienes cuenta? Inicia sesión
      </Link>
    </AuthCard>
  );
}
