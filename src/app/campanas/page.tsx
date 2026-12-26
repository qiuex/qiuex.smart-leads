"use client";

import React, { useMemo, useState } from "react";
import {
  Eye,
  Megaphone,
  PauseCircle,
  Pencil,
  PlayCircle,
  Plus,
  ShieldAlert,
  Users,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader, StatCard } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import {
  useWorkspace,
  type CampaignFormPayload,
} from "@/context/workspace-context";
import {
  CAMPAIGN_MANAGEMENT_MODE_LABELS,
  CAMPAIGN_STATUS_META,
  formatCurrency,
  LEAD_DELIVERY_MODE_LABELS,
  LEAD_STATUS_META,
  NOTIFICATION_CHANNEL_LABELS,
} from "@/lib/formatters";
import type {
  Campaign,
  CampaignManagementMode,
  CampaignStatus,
  LeadDeliveryMode,
  LeadNotificationChannel,
} from "@/types/domain";

const ALL_CAMPAIGN_STATUSES: CampaignStatus[] = [
  "borrador",
  "pendiente_aprobacion",
  "lista_publicar",
  "activa",
  "pausada",
  "finalizada",
];

const EMPTY_FORM: CampaignFormPayload = {
  name: "",
  channelLabel: "Meta Ads (Demo — No conectado)",
  status: "borrador",
  managementMode: "qiuex_managed",
  deliveryMode: "smart_leads_crm",
  notificationPreference: "email",
  leadDestinationPlaceholder: "CRM QIUEX Smart Leads",
  leadRecipientPlaceholder: "",
  objective: "",
  targetAudience: "",
  geographicArea: "",
  budget: 1000,
  qiuexServiceFee: 300,
  startDate: "2026-12-27",
  endDate: "",
  internalNotes: "",
};

export default function CampanasPage() {
  const {
    campaigns,
    leads,
    createCampaign,
    updateCampaign,
    updateCampaignStatus,
    toggleCampaignStatus,
  } = useWorkspace();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailCampaignId, setDetailCampaignId] = useState<string | null>(null);
  const [form, setForm] = useState<CampaignFormPayload>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const detailCampaign = useMemo(
    () => campaigns.find((c) => c.id === detailCampaignId) ?? null,
    [campaigns, detailCampaignId]
  );

  const totalMetaBudget = campaigns.reduce((acc, c) => acc + c.budget, 0);
  const activeCount = campaigns.filter((c) => c.status === "activa").length;
  const associatedLeadsTotal = useMemo(
    () => leads.filter((l) => Boolean(l.campaignId)).length,
    [leads]
  );

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (camp: Campaign) => {
    setEditingId(camp.id);
    setForm({
      name: camp.name,
      channelLabel: camp.channelLabel,
      status: camp.status,
      managementMode: camp.managementMode,
      deliveryMode: camp.deliveryMode,
      notificationPreference: camp.notificationPreference,
      leadDestinationPlaceholder: camp.leadDestinationPlaceholder,
      leadRecipientPlaceholder: camp.leadRecipientPlaceholder,
      objective: camp.objective,
      targetAudience: camp.targetAudience,
      geographicArea: camp.geographicArea,
      budget: camp.budget,
      qiuexServiceFee: camp.qiuexServiceFee,
      startDate: camp.startDate,
      endDate: camp.endDate ?? "",
      internalNotes: camp.internalNotes ?? "",
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.name.trim().length < 3) {
      setFormError("El nombre de la campaña debe tener al menos 3 caracteres.");
      return;
    }
    if (!form.objective.trim()) {
      setFormError("Indica el objetivo de la campaña.");
      return;
    }
    if (!form.startDate) {
      setFormError("Selecciona la fecha de inicio.");
      return;
    }
    if (form.endDate && form.endDate < form.startDate) {
      setFormError("La fecha de fin no puede ser anterior a la de inicio.");
      return;
    }
    if (Number.isNaN(form.budget) || form.budget < 0) {
      setFormError("El presupuesto Meta debe ser mayor o igual a 0.");
      return;
    }
    if (Number.isNaN(form.qiuexServiceFee) || form.qiuexServiceFee < 0) {
      setFormError("El honorario QIUEX debe ser mayor o igual a 0.");
      return;
    }

    if (editingId) {
      updateCampaign(editingId, {
        ...form,
        name: form.name.trim(),
        objective: form.objective.trim(),
      });
      setBanner(`Campaña "${form.name.trim()}" actualizada (Demo).`);
    } else {
      const created = createCampaign({
        ...form,
        name: form.name.trim(),
        objective: form.objective.trim(),
      });
      setBanner(`Campaña "${created.name}" creada en modo demostración.`);
    }

    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Gestión y Seguimiento de Campañas"
        description="Configuración interna de campañas y entrega de leads. Sin conexión real con Meta Ads Manager ni publicación automática."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="qiuex-gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition"
          >
            <Plus className="h-4 w-4" />
            Nueva Campaña (Demo)
          </button>
        }
      />

      {/* Business Rule Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <p>
          <strong>Separación de inversión:</strong> El presupuesto publicitario de Meta pertenece al cliente y se abona directamente a Meta. Los honorarios de servicio de QIUEX se gestionan por separado. Estado actual:{" "}
          <span className="font-semibold text-white">Meta no conectado (Modo Demostración)</span>.
        </p>
      </div>

      {banner && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          <span>{banner}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="font-medium text-emerald-200 hover:underline"
          >
            Ocultar
          </button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Campañas Activas"
          value={activeCount}
          sublabel={`De ${campaigns.length} registradas (Demo)`}
          icon={Megaphone}
          highlight
        />
        <StatCard
          label="Presupuesto Meta (Cliente)"
          value={formatCurrency(totalMetaBudget)}
          sublabel="Pagado directo a Meta · Sin incluir honorarios QIUEX"
          icon={Wallet}
        />
        <StatCard
          label="Leads Asociados"
          value={associatedLeadsTotal}
          sublabel="Calculado desde cartera actual"
          icon={Users}
        />
      </div>

      {/* Campaign Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {campaigns.map((camp) => {
          const statusMeta = CAMPAIGN_STATUS_META[camp.status];
          const associatedLeads = leads.filter((l) => l.campaignId === camp.id);
          const qualifiedLeads = associatedLeads.filter(
            (l) =>
              l.status === "calificado" ||
              l.status === "propuesta" ||
              l.status === "cerrado_ganado"
          );
          const conversionRate =
            associatedLeads.length > 0
              ? ((qualifiedLeads.length / associatedLeads.length) * 100).toFixed(1)
              : "0.0";
          const canToggle =
            camp.status === "activa" || camp.status === "pausada";

          return (
            <Card key={camp.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-white">
                      {camp.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {camp.channelLabel} · Inicio {camp.startDate}
                      {camp.endDate ? ` · Fin ${camp.endDate}` : ""}
                    </p>
                  </div>
                  <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                </div>

                {/* Two Independent Dimensions */}
                <div className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] text-slate-400">
                      A. Gestión publicitaria
                    </p>
                    <p className="mt-0.5 font-medium text-violet-200">
                      {CAMPAIGN_MANAGEMENT_MODE_LABELS[camp.managementMode]}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">
                      B. Entrega de leads
                    </p>
                    <p className="mt-0.5 font-medium text-slate-200">
                      {LEAD_DELIVERY_MODE_LABELS[camp.deliveryMode]}
                    </p>
                  </div>
                </div>

                {/* Associated Lead Performance + Budget Separation */}
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/30 p-3 text-center sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] text-slate-400">Leads Asoc.</p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      {associatedLeads.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Calificados+</p>
                    <p className="mt-0.5 text-sm font-semibold text-violet-300">
                      {qualifiedLeads.length} ({conversionRate}%)
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Presup. Meta</p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      {formatCurrency(camp.budget)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Servicio QIUEX</p>
                    <p className="mt-0.5 text-sm font-semibold text-emerald-400">
                      {formatCurrency(camp.qiuexServiceFee)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <select
                  aria-label={`Estado de ${camp.name}`}
                  value={camp.status}
                  onChange={(e) =>
                    updateCampaignStatus(
                      camp.id,
                      e.target.value as CampaignStatus
                    )
                  }
                  className="rounded-lg border border-white/10 bg-[#0d0d16] px-2.5 py-1.5 text-xs text-slate-200 focus:border-violet-500 focus:outline-none"
                >
                  {ALL_CAMPAIGN_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {CAMPAIGN_STATUS_META[st].label}
                    </option>
                  ))}
                </select>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailCampaignId(camp.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                  >
                    <Eye className="h-3.5 w-3.5" /> Detalles
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(camp)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                  {canToggle && (
                    <button
                      type="button"
                      onClick={() => toggleCampaignStatus(camp.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/20"
                    >
                      {camp.status === "activa" ? (
                        <>
                          <PauseCircle className="h-3.5 w-3.5" /> Pausar
                        </>
                      ) : (
                        <>
                          <PlayCircle className="h-3.5 w-3.5" /> Activar
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Campaign Detail Modal */}
      <Modal
        open={Boolean(detailCampaign)}
        onClose={() => setDetailCampaignId(null)}
        title={detailCampaign?.name ?? ""}
        subtitle="Configuración de campaña y leads asociados (Demo — Meta no conectado)"
        size="lg"
      >
        {detailCampaign && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 sm:grid-cols-2">
              <div>
                <p className="text-slate-400">A. Gestión publicitaria</p>
                <p className="mt-0.5 font-medium text-violet-200">
                  {CAMPAIGN_MANAGEMENT_MODE_LABELS[detailCampaign.managementMode]}
                </p>
              </div>
              <div>
                <p className="text-slate-400">B. Entrega de leads</p>
                <p className="mt-0.5 font-medium text-white">
                  {LEAD_DELIVERY_MODE_LABELS[detailCampaign.deliveryMode]}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Notificaciones</p>
                <p className="mt-0.5 font-medium text-white">
                  {
                    NOTIFICATION_CHANNEL_LABELS[
                      detailCampaign.notificationPreference
                    ]
                  }
                </p>
              </div>
              <div>
                <p className="text-slate-400">Destino / Destinatario</p>
                <p className="mt-0.5 font-medium text-white">
                  {detailCampaign.leadDestinationPlaceholder || "Sin definir"} (
                  {detailCampaign.leadRecipientPlaceholder || "Sin destinatario"})
                </p>
              </div>
              <div>
                <p className="text-slate-400">Objetivo</p>
                <p className="mt-0.5 font-medium text-white">
                  {detailCampaign.objective}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Público y zona geográfica</p>
                <p className="mt-0.5 font-medium text-white">
                  {detailCampaign.targetAudience || "General"} ·{" "}
                  {detailCampaign.geographicArea || "Sin definir"}
                </p>
              </div>
              <div>
                <p className="text-slate-400">
                  Presupuesto Meta (pagado por cliente a Meta)
                </p>
                <p className="mt-0.5 font-semibold text-white">
                  {formatCurrency(detailCampaign.budget)}
                </p>
              </div>
              <div>
                <p className="text-slate-400">
                  Honorario servicio QIUEX (separado)
                </p>
                <p className="mt-0.5 font-semibold text-emerald-400">
                  {formatCurrency(detailCampaign.qiuexServiceFee)}
                </p>
              </div>
            </div>

            {detailCampaign.internalNotes && (
              <div>
                <p className="font-medium text-slate-400">Notas internas</p>
                <p className="mt-1 rounded-xl border border-white/10 bg-black/30 p-3 text-slate-200">
                  {detailCampaign.internalNotes}
                </p>
              </div>
            )}

            <div>
              <p className="mb-2 font-medium text-slate-300">
                Leads asociados en cartera (
                {leads.filter((l) => l.campaignId === detailCampaign.id).length})
              </p>
              <div className="max-h-44 space-y-2 overflow-y-auto">
                {leads
                  .filter((l) => l.campaignId === detailCampaign.id)
                  .map((lead) => {
                    const meta = LEAD_STATUS_META[lead.status];
                    return (
                      <div
                        key={lead.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                      >
                        <div>
                          <p className="font-medium text-white">
                            {lead.fullName}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {lead.company}
                          </p>
                        </div>
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Campaign Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editingId ? "Editar Campaña (Demo)" : "Nueva Campaña (Demo)"
        }
        subtitle="Configuración interna de demostración. No publica anuncios ni conecta con Meta."
        size="lg"
      >
        <form onSubmit={handleSubmitForm} noValidate className="space-y-4 text-xs">
          {formError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-rose-300">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-slate-400">
                Nombre de campaña *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ej. Captación Primavera 2027 (Demo)"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Estado</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as CampaignStatus })
                }
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              >
                {ALL_CAMPAIGN_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {CAMPAIGN_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Two Independent Dimensions */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-violet-500/25 bg-violet-950/15 p-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-violet-200">
                A. Modo de gestión publicitaria
              </label>
              <select
                value={form.managementMode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    managementMode: e.target.value as CampaignManagementMode,
                  })
                }
                className="w-full rounded-lg border border-white/15 bg-[#0d0d16] px-2.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="qiuex_managed">Gestionada por QIUEX</option>
                <option value="meta_ads_manager_client">
                  Meta Ads Manager del cliente (Supervisión QIUEX)
                </option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-violet-200">
                B. Modo de entrega de leads
              </label>
              <select
                value={form.deliveryMode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryMode: e.target.value as LeadDeliveryMode,
                  })
                }
                className="w-full rounded-lg border border-white/15 bg-[#0d0d16] px-2.5 py-2 text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="smart_leads_crm">
                  QIUEX Smart Leads CRM (gestión centralizada)
                </option>
                <option value="direct_to_client">
                  Entrega directa al cliente (sin CRM/IA obligatorio)
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-slate-400">Notificaciones</label>
              <select
                value={form.notificationPreference}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notificationPreference:
                      e.target.value as LeadNotificationChannel,
                  })
                }
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="email">Correo electrónico</option>
                <option value="whatsapp">WhatsApp (futuro)</option>
                <option value="both">Correo y WhatsApp</option>
                <option value="none">Sin notificaciones</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-slate-400">
                Destino de leads (placeholder)
              </label>
              <input
                value={form.leadDestinationPlaceholder}
                onChange={(e) =>
                  setForm({
                    ...form,
                    leadDestinationPlaceholder: e.target.value,
                  })
                }
                placeholder="Ej. CRM o correo directo"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">
                Destinatario (placeholder)
              </label>
              <input
                value={form.leadRecipientPlaceholder}
                onChange={(e) =>
                  setForm({
                    ...form,
                    leadRecipientPlaceholder: e.target.value,
                  })
                }
                placeholder="asesor@ejemplo.demo"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-slate-400">
              Objetivo de campaña *
            </label>
            <input
              required
              value={form.objective}
              onChange={(e) => setForm({ ...form, objective: e.target.value })}
              placeholder="Ej. Captación de clientes potenciales cualificados"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-slate-400">
                Público objetivo
              </label>
              <input
                value={form.targetAudience}
                onChange={(e) =>
                  setForm({ ...form, targetAudience: e.target.value })
                }
                placeholder="Ej. Propietarios e inversores"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">
                Área geográfica
              </label>
              <input
                value={form.geographicArea}
                onChange={(e) =>
                  setForm({ ...form, geographicArea: e.target.value })
                }
                placeholder="Ej. Madrid y alrededores"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-slate-400">
                Presupuesto Meta (€ · pagado directo a Meta por el cliente)
              </label>
              <input
                type="number"
                min={0}
                value={form.budget}
                onChange={(e) =>
                  setForm({ ...form, budget: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">
                Honorarios de servicio QIUEX (€ · separado de Meta)
              </label>
              <input
                type="number"
                min={0}
                value={form.qiuexServiceFee}
                onChange={(e) =>
                  setForm({ ...form, qiuexServiceFee: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-slate-400">
                Fecha de inicio *
              </label>
              <input
                required
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">
                Fecha de fin (opcional)
              </label>
              <input
                type="date"
                value={form.endDate ?? ""}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-slate-400">Notas internas</label>
            <textarea
              rows={2}
              value={form.internalNotes ?? ""}
              onChange={(e) =>
                setForm({ ...form, internalNotes: e.target.value })
              }
              placeholder="Observaciones operativas o acuerdos con el cliente..."
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-white/10 px-4 py-2 text-slate-300 hover:bg-white/5"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="qiuex-gradient-btn rounded-xl px-4 py-2 font-semibold text-white"
            >
              {editingId ? "Guardar cambios" : "Crear campaña"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
