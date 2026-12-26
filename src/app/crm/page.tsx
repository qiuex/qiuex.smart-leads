"use client";

import React from "react";
import { Sparkles } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <SectionHeader
        title="CRM de Clientes Potenciales"
        description="Tablero visual del embudo comercial del agente. Mueve oportunidades entre etapas en modo demostración."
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
              className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#090910]/80 p-3.5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {col.title}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {formatCurrency(totalColumnValue)}
                  </p>
                </div>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-violet-500/20 px-2 text-xs font-semibold text-violet-300">
                  {columnLeads.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {columnLeads.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-slate-500">
                    Sin oportunidades
                  </p>
                ) : (
                  columnLeads.map((lead) => {
                    const priorityMeta = LEAD_PRIORITY_META[lead.priority];
                    return (
                      <Card key={lead.id} className="space-y-2.5 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                              {lead.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-400">
                              {lead.company}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <Badge variant={priorityMeta.variant}>
                            {priorityMeta.label}
                          </Badge>
                          <span className="inline-flex items-center gap-1 font-medium text-violet-300">
                            <Sparkles className="h-3 w-3" /> {lead.score}
                          </span>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/5 pt-2">
                          <span className="text-xs font-semibold text-white">
                            {formatCurrency(lead.estimatedValue)}
                          </span>
                          <select
                            aria-label={`Mover etapa de ${lead.fullName}`}
                            value={lead.status}
                            onChange={(e) =>
                              updateLeadStatus(
                                lead.id,
                                e.target.value as LeadStatus
                              )
                            }
                            className="rounded-lg border border-white/10 bg-[#0d0d16] px-2 py-1 text-[11px] text-slate-300 focus:border-violet-500 focus:outline-none"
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
    </div>
  );
}
