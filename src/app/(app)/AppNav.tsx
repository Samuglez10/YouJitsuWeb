"use client";

import { Bell, Building2, House, Search, Swords, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { BrandTitle } from "@/components/Brand";
import { supabase } from "@/lib/supabase/client";

// Las mismas 5 pestañas de MainTabView
const TABS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Inicio", icon: House },
  { href: "/academias", label: "Academias", icon: Building2 },
  { href: "/buscar", label: "Buscar", icon: Search },
  { href: "/avisos", label: "Avisos", icon: Bell },
  { href: "/perfil", label: "Perfil", icon: Swords },
];

type Variant = "side" | "bottom";

export function AppNav() {
  const router = useRouter();

  // Si la sesión se cierra (aquí o en otra pestaña), regresa al login
  useEffect(() => {
    const { data } = supabase().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        router.replace("/login");
        router.refresh();
      }
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  return (
    <>
      {/* Escritorio: barra lateral */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 border-r border-black/5 bg-white px-3 py-6 md:flex">
        <Link href="/" className="mb-6 px-3">
          <BrandTitle size={28} />
        </Link>
        <Tabs variant="side" />
      </aside>

      {/* Móvil: logo arriba y pestañas abajo, como en iOS */}
      <header className="sticky top-0 z-20 flex h-12 items-center justify-center border-b border-black/5 bg-white/85 backdrop-blur md:hidden">
        <BrandTitle size={22} />
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-black/5 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <Tabs variant="bottom" />
      </nav>
    </>
  );
}

// La ruta actual solo se conoce al abrir la página, así que la pestaña
// marcada se pinta dentro de <Suspense>; mientras, se ven todas sin marcar.
function Tabs({ variant }: { variant: Variant }) {
  return (
    <Suspense fallback={<TabLinks variant={variant} path={null} />}>
      <ActiveTabs variant={variant} />
    </Suspense>
  );
}

function ActiveTabs({ variant }: { variant: Variant }) {
  return <TabLinks variant={variant} path={usePathname()} />;
}

function TabLinks({ variant, path }: { variant: Variant; path: string | null }) {
  const isActive = (href: string) => path !== null && (href === "/" ? path === "/" : path.startsWith(href));

  return TABS.map(({ href, label, icon: Icon }) =>
    variant === "side" ? (
      <Link
        key={href}
        href={href}
        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition ${
          isActive(href) ? "bg-brand-soft text-brand" : "text-zinc-700 hover:bg-zinc-100"
        }`}
      >
        <Icon className="size-5" /> {label}
      </Link>
    ) : (
      <Link
        key={href}
        href={href}
        className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${
          isActive(href) ? "text-brand" : "text-zinc-500"
        }`}
      >
        <Icon className="size-6" /> {label}
      </Link>
    ),
  );
}
