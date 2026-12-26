"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Bot,
  CheckCircle2,
  Circle,
  PhoneCall,
  Sparkles,
  Target,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { LeadDetailModal } from "@/components/leads/lead-detail-modal";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader, StatCard } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";
import {
  CAMPAIGN_STATUS_META,
  formatCurrency,
  formatShortDate,
  LEAD_PRIORITY_META,
  LEAD_STATUS_META,
} from "@/lib/formatters";

export default function DashboardPage() {
  const {
    agent,
    leads,
    campaigns,
    followUps,
    aiSuggestions,
    liveMetrics,
    toggleFollowUpComplete,
  } = useWorkspace();

  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Bienvenido, ${agent.fullName}`}
        description="Resumen operativo en tiempo real basado en los datos de demostración de tu cartera."
        actions={
          <Link
            href="/leads"
            className="qiuex-gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition"
          >
            <Users className="h-4 w-4" />
            Gestionar Leads
          </Link>
        }
      />

      {/* Live Pipeline Indicators synced with Leads & CRM */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Leads"
          value={liveMetrics.totalLeads}
          sublabel={formatCurrency(liveMetrics.pipelineValue)}
          icon={Users}
          highlight
        />
        <StatCard
          label="Nuevos"
          value={liveMetrics.newLeads}
          sublabel="Sin primer contacto"
          icon={UserPlus}
        />
        <StatCard
          label="Contactados"
          value={liveMetrics.contactedLeads}
          sublabel="En conversación"
          icon={PhoneCall}
        />
        <StatCard
          label="Calificados"
          value={liveMetrics.qualifiedLeads}
          sublabel="Oportunidad válida"
          icon={Sparkles}
        />
        <StatCard
          label="Ganados"
          value={liveMetrics.wonLeads}
          sublabel="Cerrado ganado"
          icon={Award}
        />
        <StatCard
          label="Conversión"
          value={`${liveMetrics.conversionRate}%`}
          sublabel="Calificado+ / Total"
          icon={Target}
          highlight
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Leads */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Leads Recientes
              </h2>
              <p className="text-xs text-slate-400">
                Haz clic en un lead para abrir su ficha e historial
              </p>
            </div>
            <Link
              href="/leads"
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
            >
              Ver todos <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-white/5">
            {leads.slice(0, 5).map((lead) => {
              const statusMeta = LEAD_STATUS_META[lead.status];
              const priorityMeta = LEAD_PRIORITY_META[lead.priority];
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => setSelectedLeadId(lead.id)}
                  className="flex w-full flex-col gap-3 py-3.5 text-left transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-white">{lead.fullName}</p>
                      <Badge variant={statusMeta.variant}>
                        {statusMeta.label}
                      </Badge>
                      <Badge variant={priorityMeta.variant}>
                        Prioridad {priorityMeta.label}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      {lead.company} · Score IA: {lead.score}/100
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-sm font-semibold text-white">
                      {formatCurrency(lead.estimatedValue)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatShortDate(lead.createdAt)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* AI Assistant Quick Insights */}
        <Card highlight className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                  <Bot className="h-4 w-4" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  Asistente IA (Demo)
                </h2>
              </div>
              <Badge variant="violet">Sugerencias</Badge>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Recomendaciones locales de demostración basadas en tu cartera actual.
            </p>

            <div className="mt-4 space-y-3">
              {aiSuggestions.slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-black/30 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-violet-300">
                      {item.leadName}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {item.confidence}% confianza
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-white">
                    {item.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/asistente-ia"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/35 bg-violet-500/15 px-4 py-2.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25"
          >
            Abrir Asistente IA <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>

      {/* Bottom Row: Follow-ups & Campaigns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Follow-ups */}
        <Card>
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Próximos Seguimientos y Llamadas
              </h2>
              <p className="text-xs text-slate-400">
                Sincronizado con las tareas creadas desde cada lead
              </p>
            </div>
            <Link
              href="/seguimientos"
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
            >
              Ver agenda <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {followUps.slice(0, 5).map((task) => {
              const isDone = task.status === "completado";
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleFollowUpComplete(task.id)}
                  className="flex w-full items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-left transition hover:border-violet-500/30 hover:bg-white/[0.04]"
                >
                  {isDone ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={`text-sm font-medium ${
                          isDone ? "text-slate-500 line-through" : "text-white"
                        }`}
                      >
                        {task.title}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {formatShortDate(task.scheduledAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {task.leadName} · {task.company}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Campaigns Snapshot */}
        <Card>
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Rendimiento de Campañas (Demo)
              </h2>
              <p className="text-xs text-slate-400">
                Métricas simuladas de captación por canal
              </p>
            </div>
            <Link
              href="/campanas"
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
            >
              Gestionar <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {campaigns.slice(0, 3).map((camp) => {
              const statusMeta = CAMPAIGN_STATUS_META[camp.status];
              return (
                <div
                  key={camp.id}
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white">{camp.name}</p>
                    <Badge variant={statusMeta.variant}>
                      {statusMeta.label}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                    <span>{camp.channelLabel}</span>
                    <div className="flex items-center gap-3">
                      <span>{camp.leadsCount} leads</span>
                      <span className="inline-flex items-center gap-1 font-medium text-violet-300">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {camp.conversionRate}% conv.
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <LeadDetailModal
        leadId={selectedLeadId}
        onClose={() => setSelectedLeadId(null)}
      />
    </div>
  );
}
