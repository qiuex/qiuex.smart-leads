"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { LeadDetailModal } from "@/components/leads/lead-detail-modal";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";
import { formatCurrency, LEAD_PRIORITY_META } from "@/lib/formatters";
import type { LeadStatus } from "@/types/domain";

const PIPELINE_COLUMNS: { status: LeadStatus; title: string }[] = [
  { status: "nuevo", title: "Nuevo" },
  { status: "contactado", title: "Contactado" },
  { status: "calificado", title: "Calificado" },
  { status: "propuesta", title: "Propuesta" },
  { status: "cerrado_ganado", title: "Cerrado Ganado" },
];

export default function CrmPage() {
  const { leads, updateLeadStatus } = useWorkspace();
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="CRM de Clientes Potenciales"
        description="Tablero visual del embudo comercial del agente. Haz clic en un lead para ver su historial o cambia su etapa directamente."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {PIPELINE_COLUMNS.map((col) => {
          const columnLeads = leads.filter((l) => l.status === col.status);
          const totalColumnValue = columnLeads.reduce(
            (sum, l) => sum + l.estimatedValue,
            0
          );

          return (
            <div
              key={col.status}
              className="flex min-w-0 flex-col gap-3 rounded-2xl border border-white/10 bg-[#090910]/80 p-3"
            >
              <div className="flex min-w-0 items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-white">
                    {col.title}
                  </h2>
                  <p className="truncate text-[11px] text-slate-400">
                    {formatCurrency(totalColumnValue)}
                  </p>
                </div>
                <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/20 px-2 text-xs font-semibold text-violet-300">
                  {columnLeads.length}
                </span>
              </div>

              <div className="min-w-0 space-y-2.5">
                {columnLeads.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-slate-500">
                    Sin oportunidades
                  </p>
                ) : (
                  columnLeads.map((lead) => {
                    const priorityMeta = LEAD_PRIORITY_META[lead.priority];
                    return (
                      <Card
                        key={lead.id}
                        className="min-w-0 space-y-2.5 overflow-hidden p-3"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedLeadId(lead.id)}
                          className="block w-full min-w-0 text-left transition hover:opacity-85"
                        >
                          <p className="truncate text-sm font-medium text-white">
                            {lead.fullName}
                          </p>
                          <p className="truncate text-xs text-slate-400">
                            {lead.company}
                          </p>
                        </button>

                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                          <Badge variant={priorityMeta.variant}>
                            {priorityMeta.label}
                          </Badge>
                          <span className="inline-flex items-center gap-1 font-medium text-violet-300">
                            <Sparkles className="h-3 w-3" /> {lead.score}
                          </span>
                        </div>

                        <div className="space-y-2 border-t border-white/5 pt-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-slate-400">Valor est.</span>
                            <span className="truncate font-semibold text-white">
                              {formatCurrency(lead.estimatedValue)}
                            </span>
                          </div>
                          <select
                            aria-label={`Mover etapa de ${lead.fullName}`}
                            value={lead.status}
                            onChange={(e) =>
                              updateLeadStatus(
                                lead.id,
                                e.target.value as LeadStatus
                              )
                            }
                            className="w-full min-w-0 truncate rounded-lg border border-white/10 bg-[#0d0d16] px-2.5 py-1.5 text-xs text-slate-200 focus:border-violet-500 focus:outline-none"
                          >
                            {PIPELINE_COLUMNS.map((opt) => (
                              <option key={opt.status} value={opt.status}>
                                {opt.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <LeadDetailModal
        leadId={selectedLeadId}
        onClose={() => setSelectedLeadId(null)}
      />
    </div>
  );
}
