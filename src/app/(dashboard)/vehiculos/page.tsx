import { Car } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function VehiculosPage() {
  return (
    <EmptyState
      icon={Car}
      title="Vehículos"
      subtitle="Todavía sin datos conectados."
      message="Este módulo se conecta en un próximo paso."
    />
  );
}