/**
 * Contratos de arquitectura futura para QIUEX Media.
 * No implementa almacenamiento real ni integra herramientas externas de generación.
 */

export type MediaRequestStatus =
  | "enviada"
  | "en_produccion"
  | "preview_disponible"
  | "cambios_solicitados"
  | "aprobada"
  | "entregada";

export type MediaAssetRole =
  | "client_upload"
  | "internal_zip"
  | "watermarked_preview"
  | "final_deliverable";

export interface MediaRequest {
  id: string;
  organizationId: string;
  submittedByUserId: string;
  productName: string;
  productPriceLabel: string;
  description: string;
  specifications: string;
  objective: string;
  referencesText: string;
  status: MediaRequestStatus;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  requestId: string;
  organizationId: string;
  role: MediaAssetRole;
  fileName: string;
  mimeType: string;
  isViewOnly: boolean;
  isWatermarked: boolean;
  createdAt: string;
}
