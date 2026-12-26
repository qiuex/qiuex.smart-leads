import type { BadgeVariant } from "@/components/ui/badge";
import type {
  CampaignManagementMode,
  CampaignStatus,
  LeadDeliveryMode,
  LeadNotificationChannel,
  LeadPriority,
  LeadSource,
  LeadStatus,
} from "@/types/domain";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; variant: BadgeVariant }
> = {
  nuevo: { label: "Nuevo", variant: "sky" },
  contactado: { label: "Contactado", variant: "violet" },
  calificado: { label: "Calificado", variant: "emerald" },
  propuesta: { label: "Propuesta", variant: "amber" },
  cerrado_ganado: { label: "Cerrado Ganado", variant: "emerald" },
  cerrado_perdido: { label: "Cerrado Perdido", variant: "rose" },
};

export const LEAD_PRIORITY_META: Record<
  LeadPriority,
  { label: string; variant: BadgeVariant }
> = {
  alta: { label: "Alta", variant: "rose" },
  media: { label: "Media", variant: "amber" },
  baja: { label: "Baja", variant: "neutral" },
};

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  formulario_web_demo: "Formulario Web (Demo)",
  campana_social_demo: "Campaña Social (Demo)",
  mensajeria_demo: "Mensajería (Demo)",
  referido_demo: "Referido (Demo)",
  llamada_entrante_demo: "Llamada Entrante (Demo)",
};

export const CAMPAIGN_STATUS_META: Record<
  CampaignStatus,
  { label: string; variant: BadgeVariant }
> = {
  borrador: { label: "Borrador", variant: "neutral" },
  pendiente_aprobacion: { label: "Pendiente de aprobación", variant: "amber" },
  lista_publicar: { label: "Lista para publicar", variant: "sky" },
  activa: { label: "Activa", variant: "emerald" },
  pausada: { label: "Pausada", variant: "amber" },
  finalizada: { label: "Finalizada", variant: "violet" },
};

export const CAMPAIGN_MANAGEMENT_MODE_LABELS: Record<
  CampaignManagementMode,
  string
> = {
  qiuex_managed: "Gestionada por QIUEX",
  meta_ads_manager_client: "Meta Ads Manager del cliente (Supervisión QIUEX)",
};

export const LEAD_DELIVERY_MODE_LABELS: Record<LeadDeliveryMode, string> = {
  direct_to_client: "Entrega directa al cliente (sin CRM/IA obligatorio)",
  smart_leads_crm: "QIUEX Smart Leads CRM (gestión centralizada)",
};

export const NOTIFICATION_CHANNEL_LABELS: Record<
  LeadNotificationChannel,
  string
> = {
  email: "Correo electrónico",
  whatsapp: "WhatsApp (futuro)",
  both: "Correo y WhatsApp",
  none: "Sin notificaciones",
};
