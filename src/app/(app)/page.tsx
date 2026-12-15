import { House } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui";

export default function HomePage() {
  return (
    <>
      <PageHeader title="Inicio" />
      <div className="card">
        <EmptyState icon={<House />} title="¡Sesión iniciada!">
          Aquí irá el feed con los posts de tus amigos y las academias que sigues.
        </EmptyState>
      </div>
    </>
  );
}
