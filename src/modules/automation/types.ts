export type WorkflowTriggerType =
  | "nuevo_lead"
  | "sin_respuesta_24h"
  | "score_alto"
  | "cambio_etapa_crm"
  | "media_entrega_final";

export type WorkflowActionType =
  | "notificar_email_futuro"
  | "notificar_whatsapp_futuro"
  | "crear_seguimiento_interno"
  | "asignar_prioridad";

export interface WorkflowDefinition {
  id: string;
  organizationId: string;
  name: string;
  trigger: WorkflowTriggerType;
  action: WorkflowActionType;
  isActive: boolean;
  createdAt: string;
}
