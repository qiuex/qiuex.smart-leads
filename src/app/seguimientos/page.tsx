"use client";

import React, { useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  PhoneCall,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";
import { formatShortDate, LEAD_PRIORITY_META } from "@/lib/formatters";
import type { FollowUpStatus } from "@/types/domain";

export default function SeguimientosPage() {
  const { followUps, toggleFollowUpComplete } = useWorkspace();
  const [filter, setFilter] = useState<"todos" | FollowUpStatus>("todos");

  const visibleTasks = followUps.filter(
    (t) => filter === "todos" || t.status === filter
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Seguimientos y Llamadas"
        description="Agenda operativa del agente para llamadas comerciales, reuniones y recordatorios."
        actions={
          <div className="flex rounded-xl border border-white/10 bg-[#0d0d16] p-1 text-xs">
            {(["todos", "pendiente", "completado"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1.5 font-medium capitalize transition ${
                  filter === tab
                    ? "bg-violet-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      />

      <div className="space-y-3">
        {visibleTasks.map((task) => {
          const isDone = task.status === "completado";
          const priorityMeta = LEAD_PRIORITY_META[task.priority];

          return (
            <Card
              key={task.id}
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleFollowUpComplete(task.id)}
                  aria-label={`Marcar ${task.title}`}
                  className="mt-0.5 text-violet-400 transition hover:scale-105"
                >
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5 text-violet-400" />
                  )}
                </button>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      className={`text-sm font-semibold ${
                        isDone ? "text-slate-500 line-through" : "text-white"
                      }`}
                    >
                      {task.title}
                    </h2>
                    <Badge variant={priorityMeta.variant}>
                      Prioridad {priorityMeta.label}
                    </Badge>
                    <Badge variant="violet">{task.type}</Badge>
                  </div>
                  <p className="text-xs text-slate-300">{task.notes}</p>
                  {task.callOutcome && (
                    <p className="text-xs text-emerald-400">
                      Resultado llamada: {task.callOutcome}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-violet-400" />
                      {task.leadName} ({task.company})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3.5 w-3.5 text-violet-400" />
                      {formatShortDate(task.scheduledAt)}
                    </span>
                    {task.durationMinutes && (
                      <span className="inline-flex items-center gap-1">
                        <PhoneCall className="h-3.5 w-3.5 text-violet-400" />
                        {task.durationMinutes} min
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleFollowUpComplete(task.id)}
                className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                  isDone
                    ? "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    : "border-violet-500/35 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25"
                }`}
              >
                {isDone ? "Reabrir tarea" : "Marcar completada"}
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
