import type { BadgeVariant } from "@/components/ui/badge";
import type {
  CampaignStatus,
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
  activa: { label: "Activa", variant: "emerald" },
  pausada: { label: "Pausada", variant: "amber" },
  borrador: { label: "Borrador", variant: "neutral" },
  finalizada: { label: "Finalizada", variant: "sky" },
};
