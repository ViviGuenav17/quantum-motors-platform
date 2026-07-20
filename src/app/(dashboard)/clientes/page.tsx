import { Users } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ClientesPage() {
  return (
    <EmptyState
      icon={Users}
      title="Clientes"
      subtitle="Todavía sin datos conectados."
      message="Este módulo se conecta en un próximo paso."
    />
  );
}