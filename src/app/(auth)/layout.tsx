// Fondo de las pantallas de login y registro
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-zinc-950 px-6 py-10">
      <div
        aria-hidden
        className="absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(60% 50% at 80% 10%, #b3191f88, transparent 70%), radial-gradient(50% 45% at 10% 90%, #b3191f55, transparent 70%), linear-gradient(160deg, #18181b, #09090b)",
        }}
      />
      <div className="relative w-full max-w-sm">{children}</div>
    </main>
  );
}
