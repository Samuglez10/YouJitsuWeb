import { Suspense } from "react";
import { Spinner } from "@/components/ui";
import { AcademyDetail } from "./AcademyDetail";

// El id de la URL solo se conoce al abrir la página, por eso va dentro de <Suspense>
export default function AcademyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20 text-zinc-400">
          <Spinner className="size-7" />
        </div>
      }
    >
      <AcademyDetail />
    </Suspense>
  );
}
