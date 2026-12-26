"use client";

import React from "react";
import { CreditCard, KeyRound, ShieldAlert, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader, StatCard } from "@/components/ui/card";
import { getAdminAccountsPreview } from "@/services/agent-repository";

export default function AdminPreviewPage() {
  const accounts = getAdminAccountsPreview();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Panel Administrativo QIUEX (Arquitectura Futura)"
        description="Módulo independiente reservado para superadministradores de QIUEX: gestión de agentes, cuentas, permisos y suscripciones."
      />

      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
        <strong>Vista estructural de demostración:</strong> En producción, este panel vivirá bajo un control de acceso estricto (`role = super_admin`) separado del espacio privado de cada agente.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Cuentas de Agentes (Demo)"
          value={accounts.length}
          sublabel="Datos ficticios multi-tenant"
          icon={Users}
          highlight
        />
        <StatCard
          label="Control de Permisos"
          value="RLS + Roles"
          sublabel="agent · team_lead · super_admin"
          icon={KeyRound}
        />
        <StatCard
          label="Suscripciones"
          value="3 Planes"
          sublabel="Starter · Pro · Enterprise"
          icon={CreditCard}
        />
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-violet-400" />
            <h2 className="text-sm font-semibold text-white">
              Directorio de Cuentas (Simulación)
            </h2>
          </div>
          <Badge variant="violet">Preview Admin</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02] text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Agente / Agencia</th>
                <th className="px-5 py-3">Plan</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Uso de Leads</th>
                <th className="px-5 py-3">Alta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {accounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-white">{acc.agentName}</p>
                    <p className="text-xs text-slate-400">
                      {acc.agencyName} · {acc.email}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant="violet">{acc.plan.toUpperCase()}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      variant={
                        acc.status === "activo"
                          ? "emerald"
                          : acc.status === "prueba"
                          ? "amber"
                          : "rose"
                      }
                    >
                      {acc.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-300">
                    {acc.leadsUsed} / {acc.leadsLimit}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">
                    {acc.createdAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
