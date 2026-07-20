import { History } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function HistorialPage() {
  return (
    <EmptyState
      icon={History}
      title="Historial de mantenimiento"
      subtitle="Todavía sin datos conectados."
      message="Sin historial de mantenimiento"
    />
  );
}