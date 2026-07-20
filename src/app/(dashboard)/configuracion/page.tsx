import { Settings } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ConfiguracionPage() {
  return (
    <EmptyState
      icon={Settings}
      title="Configuración"
      subtitle="Todavía sin datos conectados."
      message="Este módulo se conecta en un próximo paso."
    />
  );
}