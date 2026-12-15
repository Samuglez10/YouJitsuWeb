import type { ReactNode } from "react";
import { BrandLogo } from "@/components/Brand";

/** Tarjeta blanca con el logo, compartida por login y registro */
export function AuthCard({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
      <div className="flex flex-col items-center gap-1">
        <BrandLogo size={80} />
        <h1 className="text-3xl font-bold tracking-tight">YouJitsu</h1>
        <p className="text-sm text-zinc-600">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
