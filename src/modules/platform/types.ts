export type PlatformModuleKey = "smart_leads" | "media" | "automation";

export type PlatformUserRole = "master_owner" | "admin" | "client_user";

export type SubscriptionTier = "starter" | "pro" | "enterprise";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  status: "activo" | "prueba" | "suspendido";
  subscriptionTier: SubscriptionTier;
  createdAt: string;
}

export interface OrganizationMembership {
  id: string;
  organizationId: string;
  userId: string;
  role: "owner" | "member";
  createdAt: string;
}

export interface ModuleEntitlement {
  organizationId: string;
  module: PlatformModuleKey;
  enabled: boolean;
  updatedAt: string;
}

/**
 * Permisos granulares para administradores delegados de QIUEX.
 * La cuenta MASTER OWNER única conserva autoridad total e inalterable
 * por administradores ordinarios (debe aplicarse en servidor y BD/RLS).
 */
export interface AdminPermissions {
  userId: string;
  canManageSmartLeads: boolean;
  canManageMedia: boolean;
  canManageAutomation: boolean;
  canManageClients: boolean;
  canManageAdmins: boolean;
  canManageBilling: boolean;
  /** Siempre false para administradores delegados; reservado solo al MASTER OWNER */
  canModifyMasterOwner: false;
}
