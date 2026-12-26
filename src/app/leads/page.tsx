"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search, Sparkles } from "lucide-react";
import { LeadDetailModal } from "@/components/leads/lead-detail-modal";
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
import type { LeadPriority, LeadSource, LeadStatus } from "@/types/domain";

const STATUS_OPTIONS: { value: "todos" | LeadStatus; label: string }[] = [
  { value: "todos", label: "Todos los estados" },
  { value: "nuevo", label: "Nuevo" },
  { value: "contactado", label: "Contactado" },
  { value: "calificado", label: "Calificado" },
  { value: "propuesta", label: "Propuesta" },
  { value: "cerrado_ganado", label: "Cerrado Ganado" },
  { value: "cerrado_perdido", label: "Cerrado Perdido" },
];

const SOURCE_OPTIONS: { value: "todos" | LeadSource; label: string }[] = [
  { value: "todos", label: "Todos los orígenes" },
  { value: "formulario_web_demo", label: LEAD_SOURCE_LABELS.formulario_web_demo },
  { value: "campana_social_demo", label: LEAD_SOURCE_LABELS.campana_social_demo },
  { value: "mensajeria_demo", label: LEAD_SOURCE_LABELS.mensajeria_demo },
  { value: "referido_demo", label: LEAD_SOURCE_LABELS.referido_demo },
  { value: "llamada_entrante_demo", label: LEAD_SOURCE_LABELS.llamada_entrante_demo },
];

const STATUS_SORT_ORDER: Record<LeadStatus, number> = {
  nuevo: 1,
  contactado: 2,
  calificado: 3,
  propuesta: 4,
  cerrado_ganado: 5,
  cerrado_perdido: 6,
};

type SortOption = "recientes" | "antiguos" | "estado";

export default function LeadsPage() {
  const { leads, addDemoLead } = useWorkspace();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"todos" | LeadStatus>("todos");
  const [sourceFilter, setSourceFilter] = useState<"todos" | LeadSource>("todos");
  const [sortBy, setSortBy] = useState<SortOption>("recientes");

  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Form state for new demo lead
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState<LeadSource>("formulario_web_demo");
  const [priority, setPriority] = useState<LeadPriority>("media");
  const [estimatedValue, setEstimatedValue] = useState("15000");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = leads.filter((lead) => {
      const matchesStatus =
        statusFilter === "todos" || lead.status === statusFilter;
      const matchesSource =
        sourceFilter === "todos" || lead.source === sourceFilter;
      const matchesQuery =
        !q ||
        lead.fullName.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q);
      return matchesStatus && matchesSource && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "estado") {
        return STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
      }
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortBy === "antiguos" ? timeA - timeB : timeB - timeA;
    });
  }, [leads, query, statusFilter, sourceFilter, sortBy]);

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (fullName.trim().length < 2) {
      setFormError("Introduce un nombre completo válido (mínimo 2 caracteres).");
      return;
    }
    const emailTrimmed = email.trim();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setFormError("Introduce un correo electrónico válido.");
      return;
    }
    if (phone.trim().length < 6) {
      setFormError("Introduce un número de teléfono válido.");
      return;
    }
    const numericValue = Number(estimatedValue);
    if (Number.isNaN(numericValue) || numericValue < 0) {
      setFormError("El valor estimado debe ser un número mayor o igual a 0.");
      return;
    }

    const created = addDemoLead({
      fullName: fullName.trim(),
      company: company.trim(),
      email: emailTrimmed,
      phone: phone.trim(),
      source,
      priority,
      estimatedValue: numericValue,
      notes: notes.trim() || "Lead añadido manualmente en modo demostración.",
    });

    setFullName("");
    setCompany("");
    setEmail("");
    setPhone("");
    setNotes("");
    setFormError(null);
    setCreateOpen(false);
    setSuccessBanner(
      `Lead "${created.fullName}" registrado en la sesión de demostración.`
    );
  };

  const resetFilters = () => {
    setQuery("");
    setStatusFilter("todos");
    setSourceFilter("todos");
    setSortBy("recientes");
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Gestión de Leads"
        description="Base de contactos privada del agente. Busca, filtra, ordena y gestiona detalles e historial en tiempo real."
        actions={
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setCreateOpen(true);
            }}
            className="qiuex-gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition"
          >
            <Plus className="h-4 w-4" />
            Nuevo Lead (Demo)
          </button>
        }
      />

      {successBanner && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          <span>{successBanner}</span>
          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            className="font-medium text-emerald-200 hover:underline"
          >
            Ocultar
          </button>
        </div>
      )}

      {/* Search, Filters & Sort */}
      <Card className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar nombre, empresa, correo o teléfono..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filtrar por estado"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "todos" | LeadStatus)
          }
          className="rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por origen"
          value={sourceFilter}
          onChange={(e) =>
            setSourceFilter(e.target.value as "todos" | LeadSource)
          }
          className="rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
        >
          {SOURCE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Ordenar leads"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2.5 text-sm text-slate-200 focus:border-violet-500 focus:outline-none"
        >
          <option value="recientes">Orden: Más recientes</option>
          <option value="antiguos">Orden: Más antiguos</option>
          <option value="estado">Orden: Etapa del embudo</option>
        </select>
      </Card>

      {filteredLeads.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="text-sm font-medium text-white">
            No se encontraron leads con los filtros actuales.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-xl border border-violet-500/35 bg-violet-500/15 px-4 py-2 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
          >
            Limpiar filtros
          </button>
        </Card>
      ) : (
        <>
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
                    <th className="px-5 py-3.5">Creación</th>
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
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="cursor-pointer transition hover:bg-violet-500/[0.06]"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-white">
                            {lead.fullName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {lead.company} · {lead.phone}
                          </p>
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
                        <td className="px-5 py-4 text-xs text-slate-400">
                          {formatShortDate(lead.createdAt)}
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
                <Card key={lead.id} className="cursor-pointer">
                  <button
                    type="button"
                    onClick={() => setSelectedLeadId(lead.id)}
                    className="w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">
                          {lead.fullName}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {lead.company}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-white">
                        {formatCurrency(lead.estimatedValue)}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge variant={statusMeta.variant}>
                        {statusMeta.label}
                      </Badge>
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
        </>
      )}

      {/* Reusable Lead Detail & Activity Modal */}
      <LeadDetailModal
        leadId={selectedLeadId}
        onClose={() => setSelectedLeadId(null)}
      />

      {/* Create Demo Lead Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar Lead de Demostración"
        subtitle="Datos ficticios almacenados solo en memoria local de esta sesión."
      >
        <form onSubmit={handleCreateLead} noValidate className="space-y-3.5 text-sm">
          {formError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {formError}
            </div>
          )}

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
              <label className="mb-1 block text-xs text-slate-400">
                Correo electrónico *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@ejemplo.demo"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Teléfono *
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+34 600 000 000"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Empresa</label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Ej. Gómez Capital (Demo)"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Valor estimado (€)
              </label>
              <input
                type="number"
                min={0}
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Origen del lead
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              >
                {SOURCE_OPTIONS.filter((o) => o.value !== "todos").map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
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
