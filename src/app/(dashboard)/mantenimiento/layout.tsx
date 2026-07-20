import { Tabs } from "@/components/layout/Tabs";

const mantenimientoTabs = [
  { label: "Solicitudes",  href: "/mantenimiento/solicitudes" },
  { label: "Agenda",       href: "/mantenimiento/agenda" },
  { label: "Registro",     href: "/mantenimiento/registro" },
  { label: "Órdenes",      href: "/mantenimiento/ordenes" },
  { label: "Repuestos",    href: "/mantenimiento/repuestos" },
  { label: "Historial",    href: "/mantenimiento/historial" },
];

export default function MantenimientoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <Tabs items={mantenimientoTabs} />
      {children}
    </div>
  );
}