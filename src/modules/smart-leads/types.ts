export type CampaignManagementMode =
  | "qiuex_managed"
  | "meta_ads_manager_client";

export type LeadDeliveryMode = "direct_to_client" | "smart_leads_crm";

export type LeadNotificationChannel = "email" | "whatsapp" | "both" | "none";

export type CampaignStatus =
  | "borrador"
  | "pendiente_aprobacion"
  | "lista_publicar"
  | "activa"
  | "pausada"
  | "finalizada";

export interface CampaignConfiguration {
  managementMode: CampaignManagementMode;
  deliveryMode: LeadDeliveryMode;
  notificationPreference: LeadNotificationChannel;
  leadDestinationPlaceholder: string;
  leadRecipientPlaceholder: string;
  objective: string;
  targetAudience: string;
  geographicArea: string;
  /** Presupuesto publicitario pagado directamente por el cliente a Meta (separado de QIUEX) */
  metaBudgetPaidByClient: number;
  /** Honorario de servicio de QIUEX (independiente del gasto en Meta) */
  qiuexServiceFee: number;
}
