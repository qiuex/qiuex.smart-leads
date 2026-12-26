"use client";

import React from "react";
import { Database, Lock, PlugZap, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";
import { getSupabaseStatus } from "@/lib/supabase/client";

const FUTURE_INTEGRATIONS = [
  {
    name: "Meta Lead Ads",
    description: "Recepción automática de formularios en fases posteriores.",
  },
  {
    name: "WhatsApp Business API",
    description: "Mensajería oficial conectada por agente cuando se habilite.",
  },
  {
    name: "Calendario Externo",
    description: "Sincronización bidireccional de citas y llamadas.",
  },
];

export default function ConfiguracionPage() {
  const { agent } = useWorkspace();
  const supabaseStatus = getSupabaseStatus();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Configuración de Cuenta"
        description="Preferencias privadas del agente y estado de la arquitectura preparada para Supabase."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Agent Profile */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
            <UserCheck className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              Perfil del Agente (Demo)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Nombre completo</p>
              <p className="mt-1 truncate font-medium text-white">
                {agent.fullName}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Correo electrónico</p>
              <p className="mt-1 break-all font-medium text-white">
                {agent.email}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Agencia / Espacio</p>
              <p className="mt-1 truncate font-medium text-white">
                {agent.agencyName}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Zona horaria</p>
              <p className="mt-1 font-medium text-white">{agent.timezone}</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">ID de aislamiento (agentId)</p>
              <p className="mt-1 break-all font-mono text-xs text-violet-300">
                {agent.id}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Suscripción</p>
              <div className="mt-1">
                <Badge variant="violet">
                  Plan {agent.subscriptionTier.toUpperCase()}
                </Badge>
              </div>
            </div>
          </div>
        </Card>

        {/* Supabase Readiness */}
        <Card highlight className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5 text-violet-400" />
              <h2 className="text-base font-semibold text-white">
                Arquitectura Supabase
              </h2>
            </div>
            <Badge variant="amber">Pendiente de conexión</Badge>
          </div>

          <p className="text-xs leading-relaxed text-slate-300">
            {supabaseStatus.notes}
          </p>

          <div className="space-y-2 rounded-xl border border-white/10 bg-black/35 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Aislamiento por agente (RLS)</span>
              <span className="font-medium text-emerald-400">
                Esquema SQL preparado
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Autenticación</span>
              <span className="text-slate-300">No implementada aún</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Claves secretas</span>
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <Lock className="h-3 w-3" /> Ninguna almacenada
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Future Integrations */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2.5">
          <PlugZap className="h-5 w-5 text-violet-400" />
          <div>
            <h2 className="text-base font-semibold text-white">
              Integraciones Externas Futuras
            </h2>
            <p className="text-xs text-slate-400">
              Todas las integraciones externas permanecen desconectadas en esta primera versión.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {FUTURE_INTEGRATIONS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{item.name}</p>
                  <Badge variant="neutral">No conectado</Badge>
                </div>
                <p className="mt-1.5 text-xs text-slate-400">
                  {item.description}
                </p>
              </div>
              <span className="text-[11px] font-medium text-violet-300">
                Disponible en próxima fase
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
