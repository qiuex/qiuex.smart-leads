"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { DEMO_AGENT_ID } from "@/data/demo/mock-data";
import { getAgentWorkspaceSnapshot } from "@/services/agent-repository";
import {
  AgentProfile,
  AiSuggestion,
  AnalyticsOverview,
  AutomationRule,
  Campaign,
  FollowUpTask,
  Lead,
  LeadStatus,
} from "@/types/domain";

interface WorkspaceContextValue {
  agent: AgentProfile;
  leads: Lead[];
  campaigns: Campaign[];
  followUps: FollowUpTask[];
  automations: AutomationRule[];
  aiSuggestions: AiSuggestion[];
  analytics: AnalyticsOverview;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  addDemoLead: (
    payload: Pick<
      Lead,
      "fullName" | "company" | "email" | "phone" | "priority" | "estimatedValue" | "notes"
    >
  ) => void;
  toggleCampaignStatus: (campaignId: string) => void;
  toggleAutomation: (automationId: string) => void;
  toggleFollowUpComplete: (taskId: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => getAgentWorkspaceSnapshot(DEMO_AGENT_ID), []);

  const [leads, setLeads] = useState<Lead[]>(initial.leads);
  const [campaigns, setCampaigns] = useState<Campaign[]>(initial.campaigns);
  const [followUps, setFollowUps] = useState<FollowUpTask[]>(initial.followUps);
  const [automations, setAutomations] = useState<AutomationRule[]>(
    initial.automations
  );

  const updateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId
          ? { ...lead, status, lastContactAt: new Date().toISOString() }
          : lead
      )
    );
  };

  const addDemoLead: WorkspaceContextValue["addDemoLead"] = (payload) => {
    const newLead: Lead = {
      id: `lead-demo-${Date.now()}`,
      agentId: initial.agent.id,
      fullName: payload.fullName,
      company: payload.company || "Sin empresa (Demo)",
      email: payload.email,
      phone: payload.phone,
      source: "formulario_web_demo",
      status: "nuevo",
      priority: payload.priority,
      score: payload.priority === "alta" ? 85 : payload.priority === "media" ? 65 : 45,
      estimatedValue: payload.estimatedValue,
      tags: ["Nuevo (Demo)"],
      notes: payload.notes,
      lastContactAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    setLeads((prev) => [newLead, ...prev]);
  };

  const toggleCampaignStatus = (campaignId: string) => {
    setCampaigns((prev) =>
      prev.map((camp) => {
        if (camp.id !== campaignId) return camp;
        const nextStatus = camp.status === "activa" ? "pausada" : "activa";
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
    setFollowUps((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: task.status === "completado" ? "pendiente" : "completado",
            }
          : task
      )
    );
  };

  const value: WorkspaceContextValue = {
    agent: initial.agent,
    leads,
    campaigns,
    followUps,
    automations,
    aiSuggestions: initial.aiSuggestions,
    analytics: initial.analytics,
    updateLeadStatus,
    addDemoLead,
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
