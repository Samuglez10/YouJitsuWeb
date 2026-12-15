import { Bell } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui";

export default function NotificationsPage() {
  return (
    <>
      <PageHeader title="Avisos" />
      <div className="card">
        <EmptyState icon={<Bell />} title="Sin avisos por ahora">
          Aquí verás nuevos seguidores, clases y menciones.
        </EmptyState>
      </div>
    </>
  );
}
