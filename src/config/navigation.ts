import {
  LayoutDashboard,
  Users,
  Car,
  Wrench,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  dividerAfter?: boolean;
  matchPrefix?: string;
};

export const navItems: NavItem[] = [
  { label: "Inicio", href: "/", icon: LayoutDashboard },
  { label: "Clientes", href: "/clientes", icon: Users },
  { label: "Vehículos", href: "/vehiculos", icon: Car, dividerAfter: true },
  {
    label: "Mantenimiento",
    href: "/mantenimiento/solicitudes",
    icon: Wrench,
    matchPrefix: "/mantenimiento",
  },
];

export const bottomItem: NavItem = {
  label: "Ajustes",
  href: "/configuracion",
  icon: Settings,
};