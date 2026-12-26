"use client";

import React from "react";
import {
  Award,
  BarChart3,
  CheckCircle2,
  Megaphone,
  PhoneCall,
  Sparkles,
  Target,
  UserPlus,
  Users,
} from "lucide-react";
import { Card, SectionHeader, StatCard } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";
import { formatCurrency } from "@/lib/formatters";

export default function AnaliticaPage() {
  const { derivedAnalytics } = useWorkspace();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Estadísticas y Analítica"
        description="Indicadores calculados en tiempo real a partir de los leads, seguimientos y campañas de la sesión de demostración."
      />

      {/* Core Funnel KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Leads"
          value={derivedAnalytics.totalLeads}
          sublabel={formatCurrency(derivedAnalytics.pipelineValue)}
          icon={Users}
          highlight
        />
        <StatCard
          label="Nuevos"
          value={derivedAnalytics.newLeads}
          sublabel="Sin primer contacto"
          icon={UserPlus}
        />
        <StatCard
          label="Contactados"
          value={derivedAnalytics.contactedLeads}
          sublabel="En seguimiento"
          icon={PhoneCall}
        />
        <StatCard
          label="Calificados"
          value={derivedAnalytics.qualifiedLeads}
          sublabel="Oportunidad válida"
          icon={Sparkles}
        />
        <StatCard
          label="Ganados"
          value={derivedAnalytics.wonLeads}
          sublabel="Cerrado ganado"
          icon={Award}
        />
        <StatCard
          label="Conversión"
          value={`${derivedAnalytics.conversionRate}%`}
          sublabel="Calificado+ / Total"
          icon={Target}
          highlight
        />
      </div>

      {/* Funnel + Follow-up Completion */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Funnel Distribution */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Distribución del Embudo
              </h2>
              <p className="text-xs text-slate-400">
                Calculada dinámicamente según las etapas actuales
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-violet-400" />
          </div>

          {derivedAnalytics.totalLeads === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No hay leads registrados para calcular el embudo.
            </p>
          ) : (
            <div className="space-y-3.5">
              {derivedAnalytics.funnelDistribution.map((stage) => (
                <div key={stage.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">
                      {stage.label}
                    </span>
                    <span className="text-slate-300">
                      {stage.count} ({stage.percentage}%) ·{" "}
                      {formatCurrency(stage.value)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 via-purple-500 to-indigo-400"
                      style={{ width: `${stage.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Leads by Source & Follow-up Completion */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Cumplimiento de Seguimientos
                </h2>
                <p className="text-xs text-slate-400">
                  Tareas completadas frente a pendientes
                </p>
              </div>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[11px] text-slate-400">Completados</p>
                <p className="mt-1 text-xl font-semibold text-emerald-400">
                  {derivedAnalytics.followUpCompleted}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[11px] text-slate-400">Pendientes</p>
                <p className="mt-1 text-xl font-semibold text-amber-300">
                  {derivedAnalytics.followUpPending}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[11px] text-slate-400">Cumplimiento</p>
                <p className="mt-1 text-xl font-semibold text-violet-300">
                  {derivedAnalytics.followUpCompletionRate}%
                </p>
              </div>
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-white">
              Leads por Origen (Demo)
            </h2>
            <div className="space-y-2.5">
              {derivedAnalytics.leadsBySource.map((src) => (
                <div key={src.source} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">{src.label}</span>
                    <span className="font-medium text-white">
                      {src.count} ({src.percentage}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-violet-500"
                      style={{ width: `${src.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Campaign Performance Derived from Associated Leads */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h2 className="text-base font-semibold text-white">
              Rendimiento por Campaña (Basado en Leads Asociados)
            </h2>
            <p className="text-xs text-slate-400">
              Calculado únicamente con los leads vinculados por campaignId. Sin datos simulados de gasto o ROI externo.
            </p>
          </div>
          <Megaphone className="h-4 w-4 text-violet-400" />
        </div>

        {derivedAnalytics.campaignPerformance.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No hay campañas registradas.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {derivedAnalytics.campaignPerformance.map((cp) => (
              <div
                key={cp.campaignId}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
              >
                <p className="text-sm font-semibold text-white">{cp.name}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-slate-400">Leads</p>
                    <p className="font-semibold text-white">{cp.totalLeads}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Calificados+</p>
                    <p className="font-semibold text-violet-300">
                      {cp.qualifiedLeads} ({cp.conversionRate}%)
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Ganados</p>
                    <p className="font-semibold text-emerald-400">
                      {cp.wonLeads}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Pipeline</p>
                    <p className="font-semibold text-white">
                      {formatCurrency(cp.pipelineValue)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
