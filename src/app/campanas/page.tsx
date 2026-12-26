"use client";

import React from "react";
import { Megaphone, PauseCircle, PlayCircle, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader, StatCard } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";
import { CAMPAIGN_STATUS_META, formatCurrency } from "@/lib/formatters";

export default function CampanasPage() {
  const { campaigns, toggleCampaignStatus } = useWorkspace();

  const totalBudget = campaigns.reduce((acc, c) => acc + c.budget, 0);
  const totalLeads = campaigns.reduce((acc, c) => acc + c.leadsCount, 0);
  const activeCount = campaigns.filter((c) => c.status === "activa").length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Gestión y Seguimiento de Campañas"
        description="Control de campañas de captación del agente. Datos de demostración sin conexión real con plataformas externas."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Campañas Activas"
          value={activeCount}
          sublabel={`De ${campaigns.length} configuradas (Demo)`}
          icon={Megaphone}
          highlight
        />
        <StatCard
          label="Presupuesto Asignado"
          value={formatCurrency(totalBudget)}
          sublabel="Simulación de inversión"
          icon={TrendingUp}
        />
        <StatCard
          label="Leads Atribuidos"
          value={totalLeads}
          sublabel="Total acumulado en demo"
          icon={Megaphone}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {campaigns.map((camp) => {
          const statusMeta = CAMPAIGN_STATUS_META[camp.status];
          const spentPct =
            camp.budget > 0
              ? Math.min(100, Math.round((camp.spent / camp.budget) * 100))
              : 0;
          const canToggle =
            camp.status === "activa" || camp.status === "pausada";

          return (
            <Card key={camp.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      {camp.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {camp.channelLabel} · Inicio {camp.startDate}
                    </p>
                  </div>
                  <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-center">
                  <div>
                    <p className="text-[11px] text-slate-400">Leads</p>
                    <p className="mt-0.5 text-base font-semibold text-white">
                      {camp.leadsCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Calificados</p>
                    <p className="mt-0.5 text-base font-semibold text-violet-300">
                      {camp.qualifiedCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">ROI Est.</p>
                    <p className="mt-0.5 text-base font-semibold text-emerald-400">
                      {camp.roiEstimate}%
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Consumido: {formatCurrency(camp.spent)}
                    </span>
                    <span className="text-slate-300">
                      Meta: {formatCurrency(camp.budget)} ({spentPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-purple-400"
                      style={{ width: `${spentPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-xs text-slate-400">
                  Conversión: <strong className="text-white">{camp.conversionRate}%</strong>
                </span>
                {canToggle && (
                  <button
                    type="button"
                    onClick={() => toggleCampaignStatus(camp.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20"
                  >
                    {camp.status === "activa" ? (
                      <>
                        <PauseCircle className="h-3.5 w-3.5" /> Pausar (Demo)
                      </>
                    ) : (
                      <>
                        <PlayCircle className="h-3.5 w-3.5" /> Activar (Demo)
                      </>
                    )}
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
