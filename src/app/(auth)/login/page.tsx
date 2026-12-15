"use client";

import { Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { errorText, Spinner } from "@/components/ui";
import { signIn } from "@/lib/services/auth";
import { AuthCard } from "../AuthCard";

export default function LoginPage() {
  // useSearchParams necesita un <Suspense> alrededor
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // ?registrado=1 viene del registro (como didRegister en AuthManager)
  const didRegister = useSearchParams().has("registrado");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(errorText(err));
      setLoading(false);
    }
  }

  return (
    <AuthCard subtitle="Inicia sesión para continuar">
      {didRegister && (
        <p className="text-center text-sm text-green-700">¡Cuenta creada! Inicia sesión para continuar.</p>
      )}

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="field">
          <Mail className="size-4 shrink-0 text-zinc-500" />
          <input
            type="email"
            placeholder="Correo electrónico"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="field">
          <Lock className="size-4 shrink-0 text-zinc-500" />
          <input
            type="password"
            placeholder="Contraseña"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && <p className="text-center text-sm text-red-600">{error}</p>}

        <button type="submit" className="btn-primary py-3" disabled={loading}>
          {loading ? <Spinner /> : "Iniciar sesión"}
        </button>
      </form>

      <Link href="/registro" className="text-center text-sm font-bold text-brand hover:underline">
        ¿No tienes cuenta? Regístrate
      </Link>
    </AuthCard>
  );
}
