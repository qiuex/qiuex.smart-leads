"use client";

import React from "react";
import { ArrowRight, Workflow, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";

export default function AutomatizacionesPage() {
  const { automations, toggleAutomation } = useWorkspace();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Automatizaciones"
        description="Reglas inteligentes de demostración para priorizar leads y crear recordatorios internos sin conexiones externas."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {automations.map((rule) => (
          <Card
            key={rule.id}
            highlight={rule.isActive}
            className="flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
                  <Workflow className="h-5 w-5" />
                </div>
                <Badge variant={rule.isActive ? "emerald" : "neutral"}>
                  {rule.isActive ? "Activa (Demo)" : "Pausada"}
                </Badge>
              </div>

              <div>
                <h2 className="text-base font-semibold text-white">
                  {rule.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {rule.description}
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-white/10 bg-black/35 p-3 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Zap className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                  <span>{rule.conditionSummary}</span>
                </div>
                <div className="flex items-center gap-2 text-violet-200">
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                  <span>{rule.actionSummary}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-xs text-slate-400">
                {rule.executionsCount} ejecuciones demo
              </span>
              <button
                type="button"
                onClick={() => toggleAutomation(rule.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  rule.isActive
                    ? "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                    : "qiuex-gradient-btn text-white"
                }`}
              >
                {rule.isActive ? "Pausar regla" : "Activar regla"}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
