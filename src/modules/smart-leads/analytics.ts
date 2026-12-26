import { LEAD_SOURCE_LABELS, LEAD_STATUS_META } from "@/lib/formatters";
import type {
  Campaign,
  FollowUpTask,
  Lead,
  LeadSource,
  LeadStatus,
} from "@/types/domain";

export interface DerivedSourceMetric {
  source: LeadSource;
  label: string;
  count: number;
  percentage: number;
}

export interface DerivedFunnelStage {
  stage: LeadStatus;
  label: string;
  count: number;
  value: number;
  percentage: number;
}

export interface DerivedCampaignPerformance {
  campaignId: string;
  name: string;
  totalLeads: number;
  qualifiedLeads: number;
  wonLeads: number;
  pipelineValue: number;
  conversionRate: number;
}

export interface DerivedSmartLeadsAnalytics {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  qualifiedLeads: number;
  proposalLeads: number;
  wonLeads: number;
  lostLeads: number;
  conversionRate: number;
  pipelineValue: number;
  followUpTotal: number;
  followUpCompleted: number;
  followUpPending: number;
  followUpCompletionRate: number;
  leadsBySource: DerivedSourceMetric[];
  funnelDistribution: DerivedFunnelStage[];
  campaignPerformance: DerivedCampaignPerformance[];
}

const ALL_STAGES: LeadStatus[] = [
  "nuevo",
  "contactado",
  "calificado",
  "propuesta",
  "cerrado_ganado",
  "cerrado_perdido",
];

const ALL_SOURCES: LeadSource[] = [
  "formulario_web_demo",
  "campana_social_demo",
  "mensajeria_demo",
  "referido_demo",
  "llamada_entrante_demo",
];

export function computeSmartLeadsAnalytics(
  leads: Lead[],
  followUps: FollowUpTask[],
  campaigns: Campaign[]
): DerivedSmartLeadsAnalytics {
  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === "nuevo").length;
  const contactedLeads = leads.filter((l) => l.status === "contactado").length;
  const qualifiedLeads = leads.filter((l) => l.status === "calificado").length;
  const proposalLeads = leads.filter((l) => l.status === "propuesta").length;
  const wonLeads = leads.filter((l) => l.status === "cerrado_ganado").length;
  const lostLeads = leads.filter((l) => l.status === "cerrado_perdido").length;

  const progressed = qualifiedLeads + proposalLeads + wonLeads;
  const conversionRate =
    totalLeads > 0 ? Number(((progressed / totalLeads) * 100).toFixed(1)) : 0;

  const pipelineValue = leads
    .filter((l) => l.status !== "cerrado_perdido")
    .reduce((sum, l) => sum + l.estimatedValue, 0);

  const followUpTotal = followUps.length;
  const followUpCompleted = followUps.filter(
    (f) => f.status === "completado"
  ).length;
  const followUpPending = followUpTotal - followUpCompleted;
  const followUpCompletionRate =
    followUpTotal > 0
      ? Number(((followUpCompleted / followUpTotal) * 100).toFixed(1))
      : 0;

  const leadsBySource: DerivedSourceMetric[] = ALL_SOURCES.map((source) => {
    const count = leads.filter((l) => l.source === source).length;
    const percentage =
      totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;
    return {
      source,
      label: LEAD_SOURCE_LABELS[source],
      count,
      percentage,
    };
  });

  const funnelDistribution: DerivedFunnelStage[] = ALL_STAGES.map((stage) => {
    const stageLeads = leads.filter((l) => l.status === stage);
    const count = stageLeads.length;
    const value = stageLeads.reduce((sum, l) => sum + l.estimatedValue, 0);
    const percentage =
      totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;
    return {
      stage,
      label: LEAD_STATUS_META[stage].label,
      count,
      value,
      percentage,
    };
  });

  const campaignPerformance: DerivedCampaignPerformance[] = campaigns.map(
    (camp) => {
      const associated = leads.filter((l) => l.campaignId === camp.id);
      const cTotal = associated.length;
      const cQualified = associated.filter(
        (l) =>
          l.status === "calificado" ||
          l.status === "propuesta" ||
          l.status === "cerrado_ganado"
      ).length;
      const cWon = associated.filter(
        (l) => l.status === "cerrado_ganado"
      ).length;
      const cValue = associated
        .filter((l) => l.status !== "cerrado_perdido")
        .reduce((sum, l) => sum + l.estimatedValue, 0);
      const cRate =
        cTotal > 0 ? Number(((cQualified / cTotal) * 100).toFixed(1)) : 0;

      return {
        campaignId: camp.id,
        name: camp.name,
        totalLeads: cTotal,
        qualifiedLeads: cQualified,
        wonLeads: cWon,
        pipelineValue: cValue,
        conversionRate: cRate,
      };
    }
  );

  return {
    totalLeads,
    newLeads,
    contactedLeads,
    qualifiedLeads,
    proposalLeads,
    wonLeads,
    lostLeads,
    conversionRate,
    pipelineValue,
    followUpTotal,
    followUpCompleted,
    followUpPending,
    followUpCompletionRate,
    leadsBySource,
    funnelDistribution,
    campaignPerformance,
  };
}
