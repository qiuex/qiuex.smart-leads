import {
  BarChart3,
  Bot,
  Kanban,
  LayoutDashboard,
  Megaphone,
  PhoneCall,
  Settings,
  ShieldAlert,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export const AGENT_NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Leads",
    href: "/leads",
    icon: Users,
  },
  {
    label: "Campañas",
    href: "/campanas",
    icon: Megaphone,
  },
  {
    label: "CRM Pipeline",
    href: "/crm",
    icon: Kanban,
  },
  {
    label: "Seguimientos",
    href: "/seguimientos",
    icon: PhoneCall,
  },
  {
    label: "Asistente IA",
    href: "/asistente-ia",
    icon: Bot,
    badge: "IA",
  },
  {
    label: "Automatizaciones",
    href: "/automatizaciones",
    icon: Workflow,
  },
  {
    label: "Analítica",
    href: "/analitica",
    icon: BarChart3,
  },
  {
    label: "Configuración",
    href: "/configuracion",
    icon: Settings,
  },
];

export const ADMIN_NAV_ITEM: NavItem = {
  label: "Panel Admin QIUEX",
  href: "/admin",
  icon: ShieldAlert,
  badge: "Futuro",
};
