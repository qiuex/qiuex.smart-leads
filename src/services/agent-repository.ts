import {
  DEMO_ADMIN_ACCOUNTS,
  DEMO_AGENT,
  DEMO_AI_SUGGESTIONS,
  DEMO_ANALYTICS,
  DEMO_AUTOMATIONS,
  DEMO_CAMPAIGNS,
  DEMO_FOLLOWUPS,
  DEMO_LEAD_ACTIVITIES,
  DEMO_LEADS,
} from "@/data/demo/mock-data";
import {
  AdminAccountSummary,
  AgentProfile,
  AiSuggestion,
  AnalyticsOverview,
  AutomationRule,
  Campaign,
  FollowUpTask,
  Lead,
  LeadActivity,
} from "@/types/domain";

/**
 * Repositorio de datos aislado por agente (agentId).
 * Actualmente devuelve datos ficticios de demostración filtrados por agentId.
 * En fases futuras se sustituirá por consultas a Supabase con Row Level Security (RLS).
 */
export interface AgentWorkspaceSnapshot {
  agent: AgentProfile;
  leads: Lead[];
  leadActivities: LeadActivity[];
  campaigns: Campaign[];
  followUps: FollowUpTask[];
  automations: AutomationRule[];
  aiSuggestions: AiSuggestion[];
  analytics: AnalyticsOverview;
}

export function getAgentWorkspaceSnapshot(
  agentId: string = DEMO_AGENT.id
): AgentWorkspaceSnapshot {
  return {
    agent: DEMO_AGENT,
    leads: DEMO_LEADS.filter((item) => item.agentId === agentId),
    leadActivities: DEMO_LEAD_ACTIVITIES.filter((item) => item.agentId === agentId),
    campaigns: DEMO_CAMPAIGNS.filter((item) => item.agentId === agentId),
    followUps: DEMO_FOLLOWUPS.filter((item) => item.agentId === agentId),
    automations: DEMO_AUTOMATIONS.filter((item) => item.agentId === agentId),
    aiSuggestions: DEMO_AI_SUGGESTIONS.filter((item) => item.agentId === agentId),
    analytics: DEMO_ANALYTICS,
  };
}

export function getAdminAccountsPreview(): AdminAccountSummary[] {
  return DEMO_ADMIN_ACCOUNTS;
}
