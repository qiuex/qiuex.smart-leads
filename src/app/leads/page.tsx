"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { useWorkspace } from "@/context/workspace-context";
import {
  formatCurrency,
  formatShortDate,
  LEAD_PRIORITY_META,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_META,
} from "@/lib/formatters";
import type { Lead, LeadPriority, LeadStatus } from "@/types/domain";

const STATUS_OPTIONS: { value: "todos" | LeadStatus; label: string }[] = [
  { value: "todos", label: "Todos los estados" },
  { value: "nuevo", label: "Nuevo" },
  { value: "contactado", label: "Contactado" },
  { value: "calificado", label: "Calificado" },
  { value: "propuesta", label: "Propuesta" },
  { value: "cerrado_ganado", label: "Cerrado Ganado" },
  { value: "cerrado_perdido", label: "Cerrado Perdido" },
];

export default function LeadsPage() {
  const { leads, updateLeadStatus, addDemoLead } = useWorkspace();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"todos" | LeadStatus>("todos");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Form state for new demo lead
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [priority, setPriority] = useState<LeadPriority>("media");
  const [estimatedValue, setEstimatedValue] = useState("15000");
  const [notes, setNotes] = useState("");

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesStatus =
        statusFilter === "todos" || lead.status === statusFilter;
      const matchesQuery =
        !q ||
        lead.fullName.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [leads, query, statusFilter]);

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    addDemoLead({
      fullName: fullName.trim(),
      company: company.trim(),
      email: email.trim() || "contacto@ejemplo.demo",
      phone: phone.trim() || "+34 600 000 000",
      priority,
      estimatedValue: Number(estimatedValue) || 0,
      notes: notes.trim() || "Lead añadido manualmente en modo demostración.",
    });
    setFullName("");
    setCompany("");
    setEmail("");
    setPhone("");
    setNotes("");
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Gestión de Leads"
        description="Base de contactos privada del agente. Filtra, califica y actualiza estados en tiempo real."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="qiuex-gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition"
          >
            <Plus className="h-4 w-4" />
            Nuevo Lead (Demo)
          </button>
        }
      />

      {/* Filters */}
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, empresa o correo..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "todos" | LeadStatus)}
          className="rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </Card>

      {/* Desktop Table */}
      <Card className="hidden overflow-hidden p-0 md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02] text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Lead</th>
                <th className="px-5 py-3.5">Origen</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5">Prioridad</th>
                <th className="px-5 py-3.5">Score IA</th>
                <th className="px-5 py-3.5 text-right">Valor Est.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLeads.map((lead) => {
                const statusMeta = LEAD_STATUS_META[lead.status];
                const priorityMeta = LEAD_PRIORITY_META[lead.priority];
                return (
                  <tr
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className="cursor-pointer transition hover:bg-violet-500/[0.06]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{lead.fullName}</p>
                      <p className="text-xs text-slate-400">{lead.company}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300">
                      {LEAD_SOURCE_LABELS[lead.source]}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusMeta.variant}>
                        {statusMeta.label}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={priorityMeta.variant}>
                        {priorityMeta.label}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400"
                            style={{ width: `${lead.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-violet-300">
                          {lead.score}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-white">
                      {formatCurrency(lead.estimatedValue)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filteredLeads.map((lead) => {
          const statusMeta = LEAD_STATUS_META[lead.status];
          const priorityMeta = LEAD_PRIORITY_META[lead.priority];
          return (
            <Card
              key={lead.id}
              className="cursor-pointer"
            >
              <button
                type="button"
                onClick={() => setSelectedLead(lead)}
                className="w-full text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{lead.fullName}</p>
                    <p className="text-xs text-slate-400">{lead.company}</p>
                  </div>
                  <span className="text-sm font-semibold text-white">
                    {formatCurrency(lead.estimatedValue)}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                  <Badge variant={priorityMeta.variant}>
                    {priorityMeta.label}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-violet-300">
                    <Sparkles className="h-3 w-3" /> Score {lead.score}
                  </span>
                </div>
              </button>
            </Card>
          );
        })}
      </div>

      {/* Lead Detail Modal */}
      <Modal
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        title={selectedLead?.fullName ?? ""}
        subtitle={selectedLead?.company}
      >
        {selectedLead && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs">
              <div>
                <p className="text-slate-400">Correo</p>
                <p className="mt-0.5 font-medium text-white">
                  {selectedLead.email}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Teléfono</p>
                <p className="mt-0.5 font-medium text-white">
                  {selectedLead.phone}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Origen</p>
                <p className="mt-0.5 font-medium text-white">
                  {LEAD_SOURCE_LABELS[selectedLead.source]}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Último contacto</p>
                <p className="mt-0.5 font-medium text-white">
                  {formatShortDate(selectedLead.lastContactAt)}
                </p>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Cambiar etapa del lead (Demo)
              </label>
              <select
                value={selectedLead.status}
                onChange={(e) => {
                  const next = e.target.value as LeadStatus;
                  updateLeadStatus(selectedLead.id, next);
                  setSelectedLead({ ...selectedLead, status: next });
                }}
                className="w-full rounded-xl border border-white/15 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {STATUS_OPTIONS.filter((o) => o.value !== "todos").map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">Notas</p>
              <p className="mt-1 rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-slate-300">
                {selectedLead.notes}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Demo Lead Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar Lead de Demostración"
        subtitle="Se almacenará únicamente en la sesión local actual del agente."
      >
        <form onSubmit={handleCreateLead} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Nombre completo *
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ej. Laura Gómez"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Empresa</label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Ej. Gómez Capital"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Valor estimado (€)
              </label>
              <input
                type="number"
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Correo</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@ejemplo.demo"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Prioridad
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as LeadPriority)}
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Notas</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contexto inicial del cliente potencial..."
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="qiuex-gradient-btn rounded-xl px-4 py-2 text-xs font-semibold text-white"
            >
              Guardar Lead
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
