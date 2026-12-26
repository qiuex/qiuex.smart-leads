"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { DEMO_AGENT_ID } from "@/data/demo/mock-data";
import { LEAD_STATUS_META } from "@/lib/formatters";
import {
  computeSmartLeadsAnalytics,
  type DerivedSmartLeadsAnalytics,
} from "@/modules/smart-leads/analytics";
import { getAgentWorkspaceSnapshot } from "@/services/agent-repository";
import {
  AgentProfile,
  AiSuggestion,
  AnalyticsOverview,
  AutomationRule,
  Campaign,
  CampaignManagementMode,
  CampaignStatus,
  FollowUpTask,
  Lead,
  LeadActivity,
  LeadDeliveryMode,
  LeadNotificationChannel,
  LeadPriority,
  LeadSource,
  LeadStatus,
} from "@/types/domain";

export interface LiveLeadMetrics {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  qualifiedLeads: number;
  proposalLeads: number;
  wonLeads: number;
  conversionRate: number;
  pipelineValue: number;
}

interface NewDemoLeadPayload {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  priority: LeadPriority;
  estimatedValue: number;
  notes: string;
}

export interface EditLeadPayload {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  priority: LeadPriority;
  estimatedValue: number;
}

export interface CampaignFormPayload {
  name: string;
  channelLabel: string;
  status: CampaignStatus;
  managementMode: CampaignManagementMode;
  deliveryMode: LeadDeliveryMode;
  notificationPreference: LeadNotificationChannel;
  leadDestinationPlaceholder: string;
  leadRecipientPlaceholder: string;
  objective: string;
  targetAudience: string;
  geographicArea: string;
  budget: number;
  qiuexServiceFee: number;
  startDate: string;
  endDate?: string;
  internalNotes?: string;
}

interface RegisterCallPayload {
  title: string;
  outcome: string;
  durationMinutes?: number;
  notes: string;
}

interface AddFollowUpPayload {
  title: string;
  scheduledAt: string;
  notes: string;
  priority: LeadPriority;
}

interface WorkspaceContextValue {
  agent: AgentProfile;
  leads: Lead[];
  leadActivities: LeadActivity[];
  campaigns: Campaign[];
  followUps: FollowUpTask[];
  automations: AutomationRule[];
  aiSuggestions: AiSuggestion[];
  analytics: AnalyticsOverview;
  derivedAnalytics: DerivedSmartLeadsAnalytics;
  liveMetrics: LiveLeadMetrics;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  updateLeadDetails: (leadId: string, payload: EditLeadPayload) => void;
  addDemoLead: (payload: NewDemoLeadPayload) => Lead;
  addLeadNote: (leadId: string, noteText: string) => void;
  registerLeadCall: (leadId: string, payload: RegisterCallPayload) => void;
  addLeadFollowUp: (leadId: string, payload: AddFollowUpPayload) => void;
  createCampaign: (payload: CampaignFormPayload) => Campaign;
  updateCampaign: (campaignId: string, payload: CampaignFormPayload) => void;
  updateCampaignStatus: (campaignId: string, status: CampaignStatus) => void;
  toggleCampaignStatus: (campaignId: string) => void;
  toggleAutomation: (automationId: string) => void;
  toggleFollowUpComplete: (taskId: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => getAgentWorkspaceSnapshot(DEMO_AGENT_ID), []);

  const [leads, setLeads] = useState<Lead[]>(initial.leads);
  const [leadActivities, setLeadActivities] = useState<LeadActivity[]>(
    initial.leadActivities
  );
  const [campaigns, setCampaigns] = useState<Campaign[]>(initial.campaigns);
  const [followUps, setFollowUps] = useState<FollowUpTask[]>(initial.followUps);
  const [automations, setAutomations] = useState<AutomationRule[]>(
    initial.automations
  );

  const derivedAnalytics = useMemo(
    () => computeSmartLeadsAnalytics(leads, followUps, campaigns),
    [leads, followUps, campaigns]
  );

  const liveMetrics = useMemo<LiveLeadMetrics>(
    () => ({
      totalLeads: derivedAnalytics.totalLeads,
      newLeads: derivedAnalytics.newLeads,
      contactedLeads: derivedAnalytics.contactedLeads,
      qualifiedLeads: derivedAnalytics.qualifiedLeads,
      proposalLeads: derivedAnalytics.proposalLeads,
      wonLeads: derivedAnalytics.wonLeads,
      conversionRate: derivedAnalytics.conversionRate,
      pipelineValue: derivedAnalytics.pipelineValue,
    }),
    [derivedAnalytics]
  );

  const updateLeadStatus = (leadId: string, status: LeadStatus) => {
    const now = new Date().toISOString();
    const target = leads.find((l) => l.id === leadId);
    if (!target || target.status === status) return;

    const prevLabel = LEAD_STATUS_META[target.status].label;
    const nextLabel = LEAD_STATUS_META[status].label;

    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId ? { ...lead, status, lastContactAt: now } : lead
      )
    );

    const activity: LeadActivity = {
      id: `act-demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      agentId: initial.agent.id,
      leadId,
      type: "cambio_estado",
      title: `Estado actualizado a ${nextLabel}`,
      description: `Etapa cambiada de "${prevLabel}" a "${nextLabel}".`,
      status: "completado",
      createdAt: now,
      createdBy: initial.agent.fullName,
      isDemo: true,
    };
    setLeadActivities((prev) => [activity, ...prev]);
  };

  const updateLeadDetails = (leadId: string, payload: EditLeadPayload) => {
    const now = new Date().toISOString();
    const existing = leads.find((l) => l.id === leadId);
    if (!existing) return;

    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId
          ? {
              ...lead,
              fullName: payload.fullName,
              company: payload.company || "Particular (Demo)",
              email: payload.email,
              phone: payload.phone,
              source: payload.source,
              priority: payload.priority,
              estimatedValue: payload.estimatedValue,
              lastContactAt: now,
            }
          : lead
      )
    );

    // Sincronizar nombre/empresa en tareas de seguimiento asociadas
    setFollowUps((prev) =>
      prev.map((task) =>
        task.leadId === leadId
          ? {
              ...task,
              leadName: payload.fullName,
              company: payload.company || "Particular (Demo)",
            }
          : task
      )
    );

    const activity: LeadActivity = {
      id: `act-demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      agentId: initial.agent.id,
      leadId,
      type: "edicion",
      title: "Ficha del lead editada",
      description: `Datos actualizados para ${payload.fullName} (${payload.company || "Particular (Demo)"}).`,
      status: "completado",
      createdAt: now,
      createdBy: initial.agent.fullName,
      isDemo: true,
    };
    setLeadActivities((prev) => [activity, ...prev]);
  };

  const addDemoLead: WorkspaceContextValue["addDemoLead"] = (payload) => {
    const now = new Date().toISOString();
    const newId = `lead-demo-${Date.now()}`;
    const newLead: Lead = {
      id: newId,
      agentId: initial.agent.id,
      assignedAgentName: initial.agent.fullName,
      fullName: payload.fullName,
      company: payload.company || "Particular (Demo)",
      email: payload.email,
      phone: payload.phone,
      source: payload.source,
      status: "nuevo",
      priority: payload.priority,
      score:
        payload.priority === "alta"
          ? 85
          : payload.priority === "media"
          ? 65
          : 45,
      estimatedValue: payload.estimatedValue,
      tags: ["Nuevo (Demo)"],
      notes: payload.notes,
      lastContactAt: now,
      createdAt: now,
      isDemo: true,
    };

    const creationActivity: LeadActivity = {
      id: `act-demo-${Date.now()}-create`,
      agentId: initial.agent.id,
      leadId: newId,
      type: "creacion",
      title: "Lead creado en modo demostración",
      description: payload.notes || "Registro manual en la plataforma.",
      status: "completado",
      createdAt: now,
      createdBy: initial.agent.fullName,
      isDemo: true,
    };

    setLeads((prev) => [newLead, ...prev]);
    setLeadActivities((prev) => [creationActivity, ...prev]);
    return newLead;
  };

  const addLeadNote = (leadId: string, noteText: string) => {
    const trimmed = noteText.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();

    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId
          ? { ...lead, notes: trimmed, lastContactAt: now }
          : lead
      )
    );

    const activity: LeadActivity = {
      id: `act-demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      agentId: initial.agent.id,
      leadId,
      type: "nota",
      title: "Nota interna añadida",
      description: trimmed,
      status: "completado",
      createdAt: now,
      createdBy: initial.agent.fullName,
      isDemo: true,
    };
    setLeadActivities((prev) => [activity, ...prev]);
  };

  const registerLeadCall = (leadId: string, payload: RegisterCallPayload) => {
    const now = new Date().toISOString();
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId ? { ...lead, lastContactAt: now } : lead
      )
    );

    const activity: LeadActivity = {
      id: `act-demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      agentId: initial.agent.id,
      leadId,
      type: "llamada",
      title: payload.title.trim() || "Llamada registrada",
      description: payload.notes.trim() || "Sin notas adicionales.",
      outcome: payload.outcome.trim() || "Contacto realizado",
      durationMinutes: payload.durationMinutes,
      status: "completado",
      createdAt: now,
      createdBy: initial.agent.fullName,
      isDemo: true,
    };
    setLeadActivities((prev) => [activity, ...prev]);
  };

  const addLeadFollowUp = (leadId: string, payload: AddFollowUpPayload) => {
    const targetLead = leads.find((l) => l.id === leadId);
    if (!targetLead) return;

    const now = new Date().toISOString();
    const taskId = `fu-demo-${Date.now()}`;

    const newTask: FollowUpTask = {
      id: taskId,
      agentId: initial.agent.id,
      leadId,
      leadName: targetLead.fullName,
      company: targetLead.company,
      type: "seguimiento",
      title: payload.title.trim(),
      notes: payload.notes.trim() || "Seguimiento programado desde ficha de lead.",
      scheduledAt: payload.scheduledAt,
      priority: payload.priority,
      status: "pendiente",
      isDemo: true,
    };

    const activity: LeadActivity = {
      id: `act-demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      agentId: initial.agent.id,
      leadId,
      type: "seguimiento",
      title: payload.title.trim(),
      description: payload.notes.trim() || "Seguimiento pendiente.",
      status: "pendiente",
      createdAt: now,
      scheduledFor: payload.scheduledAt,
      createdBy: initial.agent.fullName,
      isDemo: true,
    };

    setFollowUps((prev) => [newTask, ...prev]);
    setLeadActivities((prev) => [activity, ...prev]);
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId ? { ...lead, nextFollowUpAt: payload.scheduledAt } : lead
      )
    );
  };

  const createCampaign = (payload: CampaignFormPayload): Campaign => {
    const newCampaign: Campaign = {
      id: `camp-demo-${Date.now()}`,
      agentId: initial.agent.id,
      name: payload.name,
      channelLabel: payload.channelLabel || "Meta Ads (Demo — No conectado)",
      status: payload.status,
      managementMode: payload.managementMode,
      deliveryMode: payload.deliveryMode,
      notificationPreference: payload.notificationPreference,
      leadDestinationPlaceholder: payload.leadDestinationPlaceholder,
      leadRecipientPlaceholder: payload.leadRecipientPlaceholder,
      objective: payload.objective,
      targetAudience: payload.targetAudience,
      geographicArea: payload.geographicArea,
      budget: payload.budget,
      qiuexServiceFee: payload.qiuexServiceFee,
      spent: 0,
      leadsCount: 0,
      qualifiedCount: 0,
      conversionRate: 0,
      roiEstimate: 0,
      startDate: payload.startDate,
      endDate: payload.endDate || undefined,
      internalNotes: payload.internalNotes,
      isDemo: true,
    };
    setCampaigns((prev) => [newCampaign, ...prev]);
    return newCampaign;
  };

  const updateCampaign = (campaignId: string, payload: CampaignFormPayload) => {
    setCampaigns((prev) =>
      prev.map((camp) =>
        camp.id === campaignId
          ? {
              ...camp,
              ...payload,
              endDate: payload.endDate || undefined,
            }
          : camp
      )
    );
  };

  const updateCampaignStatus = (campaignId: string, status: CampaignStatus) => {
    setCampaigns((prev) =>
      prev.map((camp) =>
        camp.id === campaignId ? { ...camp, status } : camp
      )
    );
  };

  const toggleCampaignStatus = (campaignId: string) => {
    setCampaigns((prev) =>
      prev.map((camp) => {
        if (camp.id !== campaignId) return camp;
        const nextStatus: CampaignStatus =
          camp.status === "activa" ? "pausada" : "activa";
        return { ...camp, status: nextStatus };
      })
    );
  };

  const toggleAutomation = (automationId: string) => {
    setAutomations((prev) =>
      prev.map((rule) =>
        rule.id === automationId ? { ...rule, isActive: !rule.isActive } : rule
      )
    );
  };

  const toggleFollowUpComplete = (taskId: string) => {
    const task = followUps.find((t) => t.id === taskId);
    setFollowUps((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: t.status === "completado" ? "pendiente" : "completado",
            }
          : t
      )
    );

    if (task) {
      const nextStatus =
        task.status === "completado" ? "pendiente" : "completado";
      setLeadActivities((prev) =>
        prev.map((act) =>
          act.leadId === task.leadId &&
          act.type === "seguimiento" &&
          act.title === task.title
            ? { ...act, status: nextStatus }
            : act
        )
      );
    }
  };

  const value: WorkspaceContextValue = {
    agent: initial.agent,
    leads,
    leadActivities,
    campaigns,
    followUps,
    automations,
    aiSuggestions: initial.aiSuggestions,
    analytics: initial.analytics,
    derivedAnalytics,
    liveMetrics,
    updateLeadStatus,
    updateLeadDetails,
    addDemoLead,
    addLeadNote,
    registerLeadCall,
    addLeadFollowUp,
    createCampaign,
    updateCampaign,
    updateCampaignStatus,
    toggleCampaignStatus,
    toggleAutomation,
    toggleFollowUpComplete,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace debe usarse dentro de WorkspaceProvider");
  }
  return ctx;
}
