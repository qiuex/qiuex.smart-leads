"use client";

import React from "react";
import { BarChart3, Clock, PhoneCall, Target, Users } from "lucide-react";
import { Card, SectionHeader, StatCard } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";
import { formatCurrency } from "@/lib/formatters";

export default function AnaliticaPage() {
  const { analytics } = useWorkspace();
  const maxWeeklyLeads = Math.max(
    ...analytics.weeklySeries.map((p) => p.leads),
    1
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Estadísticas y Analítica"
        description={`Rendimiento comercial privado del agente · ${analytics.periodLabel}`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Leads Totales"
          value={analytics.totalLeads}
          sublabel={`${analytics.qualifiedLeads} calificados`}
          icon={Users}
          highlight
        />
        <StatCard
          label="Tasa de Conversión"
          value={`${analytics.conversionRate}%`}
          sublabel="De nuevo a calificado"
          icon={Target}
        />
        <StatCard
          label="Tiempo Medio Respuesta"
          value={`${analytics.avgResponseMinutes} min`}
          sublabel="Objetivo < 15 min"
          icon={Clock}
        />
        <StatCard
          label="Llamadas Completadas"
          value={analytics.callsCompleted}
          sublabel="Últimos 30 días (Demo)"
          icon={PhoneCall}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Funnel */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Embudo de Conversión
              </h2>
              <p className="text-xs text-slate-400">
                Distribución por etapa comercial (Demo)
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-violet-400" />
          </div>

          <div className="space-y-3.5">
            {analytics.funnelStages.map((stage) => (
              <div key={stage.stage} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-white">{stage.label}</span>
                  <span className="text-slate-300">
                    {stage.count} leads · {formatCurrency(stage.value)}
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
        </Card>

        {/* Weekly Activity */}
        <Card className="flex flex-col justify-between space-y-4">
          <div className="border-b border-white/10 pb-3">
            <h2 className="text-base font-semibold text-white">
              Captación Semanal (Demo)
            </h2>
            <p className="text-xs text-slate-400">
              Comparativa de leads entrantes frente a calificados
            </p>
          </div>

          <div className="flex h-52 items-end justify-between gap-2 pt-4">
            {analytics.weeklySeries.map((point) => {
              const totalHeight = Math.round(
                (point.leads / maxWeeklyLeads) * 100
              );
              const qualHeight = Math.round(
                (point.qualified / maxWeeklyLeads) * 100
              );

              return (
                <div
                  key={point.day}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <div className="flex h-36 w-full max-w-[38px] items-end justify-center gap-1">
                    <div
                      title={`${point.leads} leads`}
                      className="w-3.5 rounded-t-md bg-violet-500/35"
                      style={{ height: `${totalHeight}%` }}
                    />
                    <div
                      title={`${point.qualified} calificados`}
                      className="w-3.5 rounded-t-md bg-gradient-to-t from-violet-600 to-purple-400"
                      style={{ height: `${qualHeight}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-slate-400">{point.day}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-6 border-t border-white/10 pt-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-violet-500/35" />
              Leads Totales
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-purple-400" />
              Calificados
            </span>
          </div>
        </Card>
      </div>

      {/* Channel Breakdown */}
      <Card>
        <h2 className="text-base font-semibold text-white">
          Desglose por Canal (Demostración)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {analytics.channelBreakdown.map((ch) => (
            <div
              key={ch.channel}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <p className="text-xs text-slate-400">{ch.channel}</p>
              <p className="mt-1 text-xl font-semibold text-white">
                {ch.leads} leads
              </p>
              <p className="mt-1 text-xs font-medium text-violet-300">
                {ch.conversionRate}% tasa de conversión
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
