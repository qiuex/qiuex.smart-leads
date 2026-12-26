import type {
  AdminPermissions,
  PlatformModuleKey,
  PlatformUserRole,
  SubscriptionTier,
} from "@/modules/platform/types";

export interface AdminManagedOrganization {
  id: string;
  name: string;
  plan: SubscriptionTier;
  status: "activo" | "prueba" | "suspendido";
  enabledModules: PlatformModuleKey[];
  createdAt: string;
}

export interface AdminOperatorAccount {
  id: string;
  fullName: string;
  email: string;
  role: Extract<PlatformUserRole, "master_owner" | "admin">;
  isMasterOwner: boolean;
  permissions?: AdminPermissions;
}
