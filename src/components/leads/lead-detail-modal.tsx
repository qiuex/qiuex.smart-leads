"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Pencil,
  PhoneCall,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useWorkspace } from "@/context/workspace-context";
import {
  formatCurrency,
  formatShortDate,
  LEAD_PRIORITY_META,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_META,
} from "@/lib/formatters";
import type {
  LeadActivityType,
  LeadPriority,
  LeadSource,
  LeadStatus,
} from "@/types/domain";

const LEAD_STATUSES: LeadStatus[] = [
  "nuevo",
  "contactado",
  "calificado",
  "propuesta",
  "cerrado_ganado",
  "cerrado_perdido",
];

const LEAD_SOURCES: LeadSource[] = [
  "formulario_web_demo",
  "campana_social_demo",
  "mensajeria_demo",
  "referido_demo",
  "llamada_entrante_demo",
];

type ActivityTab = "nota" | "llamada" | "seguimiento";

function getActivityIcon(type: LeadActivityType) {
  switch (type) {
    case "llamada":
      return PhoneCall;
    case "seguimiento":
      return CalendarPlus;
    case "cambio_estado":
      return RefreshCw;
    case "creacion":
      return UserCheck;
    case "edicion":
      return Pencil;
    case "nota":
    default:
      return FileText;
  }
}

export function LeadDetailModal({
  leadId,
  onClose,
}: {
  leadId: string | null;
  onClose: () => void;
}) {
  const {
    leads,
    leadActivities,
    updateLeadStatus,
    updateLeadDetails,
    addLeadNote,
    registerLeadCall,
    addLeadFollowUp,
  } = useWorkspace();

  const lead = useMemo(
    () => leads.find((l) => l.id === leadId) ?? null,
    [leads, leadId]
  );

  const activities = useMemo(() => {
    if (!lead) return [];
    return leadActivities
      .filter((a) => a.leadId === lead.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [leadActivities, lead]);

  const [isEditing, setIsEditing] = useState(false);
  const [editFullName, setEditFullName] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editSource, setEditSource] = useState<LeadSource>("formulario_web_demo");
  const [editPriority, setEditPriority] = useState<LeadPriority>("media");
  const [editValue, setEditValue] = useState("0");

  const [activeTab, setActiveTab] = useState<ActivityTab>("nota");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Nota state
  const [noteText, setNoteText] = useState("");

  // Llamada state
  const [callTitle, setCallTitle] = useState("");
  const [callOutcome, setCallOutcome] = useState("Contacto realizado");
  const [callDuration, setCallDuration] = useState("15");
  const [callNotes, setCallNotes] = useState("");

  // Seguimiento state
  const [followUpTitle, setFollowUpTitle] = useState("");
  const [followUpDate, setFollowUpDate] = useState("2026-12-28T11:00");
  const [followUpPriority, setFollowUpPriority] =
    useState<LeadPriority>("media");
  const [followUpNotes, setFollowUpNotes] = useState("");

  if (!lead) return null;

  const statusMeta = LEAD_STATUS_META[lead.status];
  const priorityMeta = LEAD_PRIORITY_META[lead.priority];

  const startEditing = () => {
    setEditFullName(lead.fullName);
    setEditCompany(lead.company);
    setEditEmail(lead.email);
    setEditPhone(lead.phone);
    setEditSource(lead.source);
    setEditPriority(lead.priority);
    setEditValue(String(lead.estimatedValue));
    setFeedback(null);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editFullName.trim().length < 2) {
      setFeedback({
        type: "error",
        text: "El nombre completo debe tener al menos 2 caracteres.",
      });
      return;
    }
    const emailTrimmed = editEmail.trim();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setFeedback({
        type: "error",
        text: "Introduce un correo electrónico válido.",
      });
      return;
    }
    if (editPhone.trim().length < 6) {
      setFeedback({
        type: "error",
        text: "Introduce un número de teléfono válido.",
      });
      return;
    }
    const numericValue = Number(editValue);
    if (Number.isNaN(numericValue) || numericValue < 0) {
      setFeedback({
        type: "error",
        text: "El valor estimado debe ser un número mayor o igual a 0.",
      });
      return;
    }

    updateLeadDetails(lead.id, {
      fullName: editFullName.trim(),
      company: editCompany.trim(),
      email: emailTrimmed,
      phone: editPhone.trim(),
      source: editSource,
      priority: editPriority,
      estimatedValue: numericValue,
    });
    setIsEditing(false);
    setFeedback({
      type: "success",
      text: "Datos del lead actualizados en toda la plataforma (Demo).",
    });
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) {
      setFeedback({
        type: "error",
        text: "Escribe una nota antes de guardar.",
      });
      return;
    }
    addLeadNote(lead.id, noteText);
    setNoteText("");
    setFeedback({
      type: "success",
      text: "Nota interna añadida al historial (Demo).",
    });
  };

  const handleSaveCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callTitle.trim()) {
      setFeedback({
        type: "error",
        text: "Indica el motivo o título de la llamada.",
      });
      return;
    }
    registerLeadCall(lead.id, {
      title: callTitle,
      outcome: callOutcome,
      durationMinutes: Number(callDuration) || undefined,
      notes: callNotes,
    });
    setCallTitle("");
    setCallNotes("");
    setFeedback({
      type: "success",
      text: "Llamada registrada en el historial (Demo).",
    });
  };

  const handleSaveFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpTitle.trim() || !followUpDate) {
      setFeedback({
        type: "error",
        text: "Completa el título y la fecha del seguimiento.",
      });
      return;
    }
    addLeadFollowUp(lead.id, {
      title: followUpTitle,
      scheduledAt: new Date(followUpDate).toISOString(),
      priority: followUpPriority,
      notes: followUpNotes,
    });
    setFollowUpTitle("");
    setFollowUpNotes("");
    setFeedback({
      type: "success",
      text: "Seguimiento pendiente añadido a la agenda (Demo).",
    });
  };

  return (
    <Modal
      open={Boolean(lead)}
      onClose={() => {
        setFeedback(null);
        setIsEditing(false);
        onClose();
      }}
      title={lead.fullName}
      subtitle={`${lead.company} · Datos ficticios de demostración`}
      size="lg"
    >
      <div className="space-y-5 text-sm">
        {/* Badges + Edit Button + Status Selector */}
        <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
            <Badge variant={priorityMeta.variant}>
              Prioridad {priorityMeta.label}
            </Badge>
            <span className="text-xs font-semibold text-white">
              {formatCurrency(lead.estimatedValue)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isEditing && (
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/35 bg-violet-500/15 px-2.5 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-500/25"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar Lead
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="lead-detail-status"
                className="text-xs text-slate-400"
              >
                Estado:
              </label>
              <select
                id="lead-detail-status"
                value={lead.status}
                onChange={(e) => {
                  updateLeadStatus(lead.id, e.target.value as LeadStatus);
                  setFeedback({
                    type: "success",
                    text: "Estado actualizado en CRM, Leads y Dashboard (Demo).",
                  });
                }}
                className="rounded-lg border border-white/15 bg-[#0d0d16] px-2.5 py-1.5 text-xs text-white focus:border-violet-500 focus:outline-none"
              >
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {LEAD_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`rounded-xl border px-3 py-2 text-xs ${
              feedback.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/30 bg-rose-500/10 text-rose-300"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Edit Lead Form OR Read-only Core Lead Fields */}
        {isEditing ? (
          <form
            onSubmit={handleSaveEdit}
            noValidate
            className="space-y-3 rounded-xl border border-violet-500/30 bg-violet-950/15 p-4 text-xs"
          >
            <p className="font-semibold text-violet-200">
              Editar información del lead
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-slate-400">
                  Nombre completo *
                </label>
                <input
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Empresa</label>
                <input
                  value={editCompany}
                  onChange={(e) => setEditCompany(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">
                  Correo electrónico *
                </label>
                <input
                  required
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Teléfono *</label>
                <input
                  required
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Origen</label>
                <select
                  value={editSource}
                  onChange={(e) => setEditSource(e.target.value as LeadSource)}
                  className="w-full rounded-lg border border-white/15 bg-[#0d0d16] px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
                >
                  {LEAD_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {LEAD_SOURCE_LABELS[src]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Prioridad</label>
                <select
                  value={editPriority}
                  onChange={(e) =>
                    setEditPriority(e.target.value as LeadPriority)
                  }
                  className="w-full rounded-lg border border-white/15 bg-[#0d0d16] px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
                >
                  <option value="alta">Alta</option>
                  <option value="media">Media</option>
                  <option value="baja">Baja</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">
                  Valor estimado (€)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setFeedback(null);
                }}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="qiuex-gradient-btn rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                Guardar cambios
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div className="min-w-0">
              <p className="text-slate-400">Correo electrónico</p>
              <p className="mt-0.5 break-all font-medium text-white">
                {lead.email}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-slate-400">Teléfono</p>
              <p className="mt-0.5 font-medium text-white">{lead.phone}</p>
            </div>
            <div className="min-w-0">
              <p className="text-slate-400">Origen del lead</p>
              <p className="mt-0.5 font-medium text-white">
                {LEAD_SOURCE_LABELS[lead.source]}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-slate-400">Fecha de creación</p>
              <p className="mt-0.5 font-medium text-white">
                {formatShortDate(lead.createdAt)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-slate-400">Agente asignado</p>
              <p className="mt-0.5 font-medium text-violet-300">
                {lead.assignedAgentName}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-slate-400">Última interacción</p>
              <p className="mt-0.5 font-medium text-white">
                {formatShortDate(lead.lastContactAt)}
              </p>
            </div>
          </div>
        )}

        {/* Internal Notes Summary */}
        <div>
          <p className="text-xs font-medium text-slate-400">
            Nota interna actual
          </p>
          <p className="mt-1 rounded-xl border border-white/10 bg-black/35 p-3 text-xs leading-relaxed text-slate-200">
            {lead.notes || "Sin notas internas registradas."}
          </p>
        </div>

        {/* Activity Creation Tabs */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
          <div className="flex flex-wrap gap-1.5 border-b border-white/10 pb-3">
            {(
              [
                { id: "nota", label: "Añadir Nota" },
                { id: "llamada", label: "Registrar Llamada" },
                { id: "seguimiento", label: "Programar Seguimiento" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setFeedback(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === tab.id
                    ? "bg-violet-600 text-white"
                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "nota" && (
            <form onSubmit={handleSaveNote} className="mt-3 space-y-2.5">
              <textarea
                rows={2}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Escribe una nota interna sobre este cliente potencial..."
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="qiuex-gradient-btn rounded-lg px-3.5 py-1.5 text-xs font-medium text-white"
                >
                  Guardar Nota
                </button>
              </div>
            </form>
          )}

          {activeTab === "llamada" && (
            <form onSubmit={handleSaveCall} className="mt-3 space-y-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  value={callTitle}
                  onChange={(e) => setCallTitle(e.target.value)}
                  placeholder="Motivo de llamada *"
                  className="sm:col-span-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  value={callDuration}
                  onChange={(e) => setCallDuration(e.target.value)}
                  placeholder="Minutos"
                  className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <select
                  value={callOutcome}
                  onChange={(e) => setCallOutcome(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#0d0d16] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
                >
                  <option value="Contacto realizado">Contacto realizado</option>
                  <option value="Muy interesado">Muy interesado</option>
                  <option value="No contesta">No contesta</option>
                  <option value="Solicita propuesta">Solicita propuesta</option>
                </select>
                <input
                  value={callNotes}
                  onChange={(e) => setCallNotes(e.target.value)}
                  placeholder="Resumen breve de la llamada"
                  className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="qiuex-gradient-btn rounded-lg px-3.5 py-1.5 text-xs font-medium text-white"
                >
                  Registrar Llamada
                </button>
              </div>
            </form>
          )}

          {activeTab === "seguimiento" && (
            <form onSubmit={handleSaveFollowUp} className="mt-3 space-y-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  value={followUpTitle}
                  onChange={(e) => setFollowUpTitle(e.target.value)}
                  placeholder="Título del seguimiento *"
                  className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                />
                <input
                  type="datetime-local"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <select
                  value={followUpPriority}
                  onChange={(e) =>
                    setFollowUpPriority(e.target.value as LeadPriority)
                  }
                  className="rounded-xl border border-white/10 bg-[#0d0d16] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
                >
                  <option value="alta">Prioridad Alta</option>
                  <option value="media">Prioridad Media</option>
                  <option value="baja">Prioridad Baja</option>
                </select>
                <input
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  placeholder="Notas para el recordatorio"
                  className="sm:col-span-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="qiuex-gradient-btn rounded-lg px-3.5 py-1.5 text-xs font-medium text-white"
                >
                  Programar Seguimiento
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Chronological Activity History */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <History className="h-3.5 w-3.5 text-violet-400" />
              Historial de Actividad ({activities.length})
            </h3>
          </div>

          {activities.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/10 py-4 text-center text-xs text-slate-500">
              Sin actividad registrada todavía para este lead.
            </p>
          ) : (
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {activities.map((act) => {
                const Icon = getActivityIcon(act.type);
                const isPending = act.status === "pendiente";

                return (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/30 p-3"
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-white">
                          {act.title}
                        </p>
                        <Badge variant={isPending ? "amber" : "emerald"}>
                          {isPending ? (
                            <>
                              <Clock className="h-3 w-3" /> Pendiente
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Completado
                            </>
                          )}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-300">
                        {act.description}
                      </p>
                      {act.outcome && (
                        <p className="text-[11px] text-emerald-400">
                          Resultado: {act.outcome}
                          {act.durationMinutes
                            ? ` · ${act.durationMinutes} min`
                            : ""}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span>{formatShortDate(act.createdAt)}</span>
                        <span>Por {act.createdBy}</span>
                        {act.scheduledFor && (
                          <span className="text-amber-300">
                            Programado: {formatShortDate(act.scheduledFor)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
