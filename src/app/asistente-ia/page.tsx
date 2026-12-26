"use client";

import React, { useState } from "react";
import { Bot, Check, Copy, Send, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeader } from "@/components/ui/card";
import { useWorkspace } from "@/context/workspace-context";

export default function AsistenteIaPage() {
  const { leads, aiSuggestions } = useWorkspace();
  const [selectedLeadId, setSelectedLeadId] = useState(leads[0]?.id ?? "");
  const [promptInput, setPromptInput] = useState("");
  const [generatedOutput, setGeneratedOutput] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedLead = leads.find((l) => l.id === selectedLeadId) ?? leads[0];

  const handleGenerateDemo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    const objective =
      promptInput.trim() || "Seguimiento consultivo personalizado";
    setGeneratedOutput(
      `[Simulación local de demostración — sin llamada a API externa]\n\nObjetivo: ${objective}\nLead: ${selectedLead.fullName} (${selectedLead.company})\nScore IA actual: ${selectedLead.score}/100\n\nBorrador sugerido:\n"Hola ${selectedLead.fullName.split(" ")[0]}, te escribo para dar seguimiento a tu interés con ${selectedLead.company}. Basándonos en lo conversado, preparé un resumen breve para ayudarte a evaluar el siguiente paso. ¿Te viene bien que lo revisemos mañana en una llamada de 10 minutos?"`
    );
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard no disponible en entorno sin permisos
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Asistente de Inteligencia Artificial"
        description="Copiloto comercial en modo demostración local para redactar mensajes, priorizar leads y sugerir siguientes pasos."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Interactive Demo Generator */}
        <Card highlight className="space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Generador de Borradores (Demo)
              </h2>
              <p className="text-xs text-slate-400">
                Simulación local sin envío externo
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerateDemo} className="space-y-3 text-sm">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Seleccionar Lead
              </label>
              <select
                value={selectedLeadId}
                onChange={(e) => setSelectedLeadId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0d0d16] px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.fullName} — {lead.company}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Instrucción o enfoque
              </label>
              <textarea
                rows={3}
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ej. Redactar mensaje amable para agendar llamada esta semana..."
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="qiuex-gradient-btn inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition"
            >
              <Send className="h-4 w-4" />
              Generar Propuesta (Demo)
            </button>
          </form>

          {generatedOutput && (
            <div className="rounded-xl border border-violet-500/30 bg-black/40 p-3.5 text-xs leading-relaxed whitespace-pre-line text-slate-200">
              {generatedOutput}
            </div>
          )}
        </Card>

        {/* AI Recommendations */}
        <div className="space-y-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Recomendaciones Inteligentes Activas
            </h2>
            <Badge variant="violet">
              <Sparkles className="h-3 w-3" /> {aiSuggestions.length} sugerencias
            </Badge>
          </div>

          {aiSuggestions.map((item) => (
            <Card key={item.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="violet">{item.leadName ?? "General"}</Badge>
                  <span className="text-xs text-slate-400">
                    Confianza {item.confidence}%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.suggestedDraft)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copiar borrador
                    </>
                  )}
                </button>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{item.summary}</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/35 p-3 text-xs italic text-slate-200">
                “{item.suggestedDraft}”
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
