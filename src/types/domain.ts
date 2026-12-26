export type AgentRole = "agent" | "team_lead" | "super_admin";

export type SubscriptionTier = "starter" | "pro" | "enterprise";

export interface AgentProfile {
  id: string;
  fullName: string;
  email: string;
  role: AgentRole;
  agencyName: string;
  avatarInitials: string;
  timezone: string;
  subscriptionTier: SubscriptionTier;
  /** Identifica explícitamente que este perfil pertenece al modo demostración */
  isDemo: boolean;
}

export type LeadStatus =
  | "nuevo"
  | "contactado"
  | "calificado"
  | "propuesta"
  | "cerrado_ganado"
  | "cerrado_perdido";

export type LeadSource =
  | "formulario_web_demo"
  | "campana_social_demo"
  | "mensajeria_demo"
  | "referido_demo"
  | "llamada_entrante_demo";

export type LeadPriority = "alta" | "media" | "baja";

export interface Lead {
  id: string;
  /** Propiedad estricta por agente para aislamiento multi-tenant / RLS en Supabase */
  agentId: string;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  priority: LeadPriority;
  score: number;
  estimatedValue: number;
  campaignId?: string;
  tags: string[];
  notes: string;
  lastContactAt: string;
  nextFollowUpAt?: string;
  createdAt: string;
  isDemo: true;
}

export type CampaignStatus = "activa" | "pausada" | "borrador" | "finalizada";

export interface Campaign {
  id: string;
  agentId: string;
  name: string;
  channelLabel: string;
  status: CampaignStatus;
  budget: number;
  spent: number;
  leadsCount: number;
  qualifiedCount: number;
  conversionRate: number;
  roiEstimate: number;
  startDate: string;
  endDate?: string;
  isDemo: true;
}

export type FollowUpType = "llamada" | "seguimiento" | "reunion" | "recordatorio";
export type FollowUpStatus = "pendiente" | "completado" | "reprogramado";

export interface FollowUpTask {
  id: string;
  agentId: string;
  leadId: string;
  leadName: string;
  company: string;
  type: FollowUpType;
  title: string;
  notes: string;
  scheduledAt: string;
  durationMinutes?: number;
  callOutcome?: string;
  priority: LeadPriority;
  status: FollowUpStatus;
  isDemo: true;
}

export type AutomationTrigger =
  | "nuevo_lead"
  | "sin_respuesta_24h"
  | "score_alto"
  | "cambio_etapa_crm";

export interface AutomationRule {
  id: string;
  agentId: string;
  name: string;
  description: string;
  trigger: AutomationTrigger;
  conditionSummary: string;
  actionSummary: string;
  isActive: boolean;
  executionsCount: number;
  lastTriggeredAt?: string;
  isDemo: true;
}

export type AiSuggestionCategory =
  | "calificacion"
  | "mensaje"
  | "siguiente_paso"
  | "riesgo";

export interface AiSuggestion {
  id: string;
  agentId: string;
  leadId?: string;
  leadName?: string;
  category: AiSuggestionCategory;
  title: string;
  summary: string;
  suggestedDraft: string;
  confidence: number;
  createdAt: string;
  isDemo: true;
}

export interface FunnelStageMetric {
  stage: LeadStatus;
  label: string;
  count: number;
  value: number;
  percentage: number;
}

export interface WeeklyLeadPoint {
  day: string;
  leads: number;
  qualified: number;
}

export interface ChannelMetric {
  channel: string;
  leads: number;
  conversionRate: number;
}

export interface AnalyticsOverview {
  periodLabel: string;
  totalLeads: number;
  qualifiedLeads: number;
  conversionRate: number;
  avgResponseMinutes: number;
  pipelineValue: number;
  callsCompleted: number;
  funnelStages: FunnelStageMetric[];
  weeklySeries: WeeklyLeadPoint[];
  channelBreakdown: ChannelMetric[];
  isDemo: true;
}

export interface AdminAccountSummary {
  id: string;
  agentName: string;
  email: string;
  agencyName: string;
  plan: SubscriptionTier;
  status: "activo" | "prueba" | "suspendido";
  leadsLimit: number;
  leadsUsed: number;
  createdAt: string;
  isDemo: true;
}
