"use client";

/* eslint-disable @next/next/no-img-element */
import { Building2, Camera, Crown, Loader2, Swords, UserRound, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ROLE_LABEL, type AcademyRole } from "@/lib/types";

export function Spinner({ className = "size-5" }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} aria-label="Cargando" />;
}

/** Ventana modal: equivale a los .sheet de SwiftUI */
export function Modal({
  open,
  onClose,
  title,
  children,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Botón de la derecha en el encabezado (Guardar, Publicar…) */
  actions?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-3xl bg-zinc-50 p-0 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="flex max-h-[85dvh] flex-col">
          <header className="flex items-center justify-between gap-2 border-b border-black/5 px-4 py-3">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancelar
            </button>
            <h2 className="truncate text-[15px] font-semibold">{title}</h2>
            <div className="flex min-w-20 justify-end">{actions}</div>
          </header>
          <div className="overflow-y-auto p-4">{children}</div>
        </div>
      )}
    </dialog>
  );
}

/** Aviso de error que se cierra (equivale a errorAlert) */
export function ErrorBanner({ message, onClose }: { message: string | null; onClose: () => void }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-4 flex items-start gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
      <p className="flex-1">{message}</p>
      <button type="button" onClick={onClose} aria-label="Cerrar aviso">
        <X className="size-4" />
      </button>
    </div>
  );
}

export function Avatar({ url, size = 40 }: { url: string | null | undefined; size?: number }) {
  return url ? (
    <img src={url} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-200 text-zinc-500"
      style={{ width: size, height: size }}
    >
      <UserRound style={{ width: size * 0.55, height: size * 0.55 }} />
    </span>
  );
}

export function AcademyLogo({ url, size = 44 }: { url: string | null | undefined; size?: number }) {
  const radius = size * 0.25;
  return url ? (
    <img src={url} alt="" className="shrink-0 object-cover" style={{ width: size, height: size, borderRadius: radius }} />
  ) : (
    <span
      className="inline-flex shrink-0 items-center justify-center bg-brand-soft text-brand"
      style={{ width: size, height: size, borderRadius: radius }}
    >
      <Building2 style={{ width: size * 0.5, height: size * 0.5 }} />
    </span>
  );
}

export function Chip({ icon: Icon, children }: { icon?: LucideIcon; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
      {Icon && <Icon className="size-3.5" />}
      {children}
    </span>
  );
}

export function RoleBadge({ role }: { role: AcademyRole }) {
  return <Chip icon={role === "admin" ? Crown : Swords}>{ROLE_LABEL[role]}</Chip>;
}

/** icon va ya dibujado (<House />) para poder usarlo también desde páginas del servidor */
export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <span className="text-zinc-400 [&>svg]:size-10">{icon}</span>
      <p className="font-semibold">{title}</p>
      {children && <p className="text-sm text-zinc-500">{children}</p>}
    </div>
  );
}

/**
 * Elegir una imagen (PhotosPicker en Swift). Muestra la vista previa con
 * URL.createObjectURL y te pasa el File para que lo conviertas/subas.
 */
export function ImagePicker({
  currentUrl,
  onPick,
  shape = "circle",
  size = 100,
  disabled,
}: {
  currentUrl?: string | null;
  onPick: (file: File) => void;
  shape?: "circle" | "rounded";
  size?: number;
  disabled?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  const src = preview ?? currentUrl ?? null;
  const radius = shape === "circle" ? "9999px" : `${size * 0.25}px`;

  return (
    <label
      className={`relative inline-block cursor-pointer ${disabled ? "pointer-events-none opacity-60" : ""}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt="" className="size-full object-cover" style={{ borderRadius: radius }} />
      ) : shape === "circle" ? (
        <Avatar url={null} size={size} />
      ) : (
        <AcademyLogo url={null} size={size} />
      )}
      <span className="absolute -right-1 -bottom-1 rounded-full bg-brand p-1.5 text-white ring-2 ring-white">
        <Camera className="size-4" />
      </span>
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setPreview(URL.createObjectURL(file));
          onPick(file);
          e.target.value = "";
        }}
      />
      <span className="sr-only">Elegir foto</span>
    </label>
  );
}

export function errorText(e: unknown) {
  return e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String(e.message) : "Algo salió mal";
}
