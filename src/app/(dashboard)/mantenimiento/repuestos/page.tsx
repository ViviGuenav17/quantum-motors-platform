import { Package } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function RepuestosPage() {
  return (
    <EmptyState
      icon={Package}
      title="Repuestos"
      subtitle="Inventario de repuestos usados en mantenimiento. Todavía sin datos conectados."
      message="sin repuestos"
    />
  );
}