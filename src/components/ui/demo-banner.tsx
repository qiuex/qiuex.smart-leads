import React from "react";
import { FlaskConical, ShieldCheck } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-violet-500/25 bg-violet-950/25 px-4 py-2.5 text-xs text-violet-200 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <FlaskConical className="h-4 w-4 shrink-0 text-violet-400" />
        <span>
          <strong className="font-semibold text-white">Modo Demostración:</strong>{" "}
          Datos ficticios de ejemplo. Sin conexiones reales con Meta, WhatsApp ni servicios externos.
        </span>
      </div>
      <div className="flex items-center gap-1.5 text-slate-300">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        <span>Espacio privado del agente · Preparado para Supabase</span>
      </div>
    </div>
  );
}
