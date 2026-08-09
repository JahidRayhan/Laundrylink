import { apiClient } from "./client";
import {
  ApiResponse,
  Shop,
  Service,
  Order,
  DeliveryZone,
  DeliveryPartner,
  LedgerBalance,
  PlatformConfig,
  User,
  Review,
  AppNotification,
} from "../types";

export const shopApi = {
  registerShop: (payload: Partial<Shop>) =>
    apiClient.post<ApiResponse<Shop>>("/shops", payload),
  getMyShop: () => apiClient.get<ApiResponse<Shop>>("/shops/mine"),
  updateMyShop: (payload: Partial<Shop>) =>
    apiClient.put<ApiResponse<Shop>>("/shops/mine", payload),
  // Admin/Super Admin tokens get the privileged view of /shops, which returns
  // every shop regardless of verification/listing status.
  getAllForAdmin: () => apiClient.get<ApiResponse<Shop[]>>("/shops"),
};

export const serviceApi = {
  getMine: () => apiClient.get<ApiResponse<Service[]>>("/services/mine"),
  create: (payload: Partial<Service>) =>
    apiClient.post<ApiResponse<Service>>("/services", payload),
  update: (id: string, payload: Partial<Service>) =>
    apiClient.put<ApiResponse<Service>>(`/services/${id}`, payload),
  remove: (id: string) => apiClient.delete<ApiResponse<null>>(`/services/${id}`),
};

export const orderApi = {
  getShopOrders: () => apiClient.get<ApiResponse<Order[]>>("/orders/shop"),
  getById: (id: string) => apiClient.get<ApiResponse<Order>>(`/orders/${id}`),
  updateStatus: (id: string, status: string) =>
    apiClient.put<ApiResponse<Order>>(`/orders/${id}/status`, { status }),
  complete: (id: string) => apiClient.put<ApiResponse<Order>>(`/orders/${id}/complete`),
};

export const zoneApi = {
  list: () => apiClient.get<ApiResponse<DeliveryZone[]>>("/zones"),
  create: (payload: Partial<DeliveryZone>) =>
    apiClient.post<ApiResponse<DeliveryZone>>("/zones", payload),
  update: (id: string, payload: Partial<DeliveryZone>) =>
    apiClient.put<ApiResponse<DeliveryZone>>(`/zones/${id}`, payload),
  remove: (id: string) => apiClient.delete<ApiResponse<null>>(`/zones/${id}`),
};

export const adminApi = {
  getPendingShops: () => apiClient.get<ApiResponse<Shop[]>>("/admin/shops/pending"),
  verifyShop: (id: string, decision: "Verified" | "Rejected") =>
    apiClient.put<ApiResponse<Shop>>(`/admin/shops/${id}/verify`, { decision }),
  activateShopListing: (id: string) =>
    apiClient.put<ApiResponse<Shop>>(`/admin/shops/${id}/activate-listing`),

  getPendingPartners: () =>
    apiClient.get<ApiResponse<DeliveryPartner[]>>("/admin/partners/pending"),
  listPartners: () => apiClient.get<ApiResponse<DeliveryPartner[]>>("/admin/partners"),
  verifyPartner: (id: string, decision: "Verified" | "Rejected") =>
    apiClient.put<ApiResponse<DeliveryPartner>>(`/admin/partners/${id}/verify`, { decision }),

  listUsers: (role?: string) =>
    apiClient.get<ApiResponse<User[]>>("/admin/users", { params: role ? { role } : {} }),
  setUserActive: (id: string, isActive: boolean) =>
    apiClient.put<ApiResponse<User>>(`/admin/users/${id}/status`, { isActive }),

  getShopBalance: (shopId: string) =>
    apiClient.get<ApiResponse<LedgerBalance>>(`/admin/ledger/shop/${shopId}`),
  getPartnerBalance: (partnerId: string) =>
    apiClient.get<ApiResponse<LedgerBalance>>(`/admin/ledger/partner/${partnerId}`),
  settleBalance: (ownerType: string, ownerId: string) =>
    apiClient.post<ApiResponse<null>>("/admin/ledger/settle", { ownerType, ownerId }),

  getReportsSummary: () =>
    apiClient.get<
      ApiResponse<{
        totalShops: number;
        verifiedShops: number;
        totalPartners: number;
        verifiedPartners: number;
        totalCustomers: number;
      }>
    >("/admin/reports/summary"),
};

export const reviewApi = {
  getForShop: (shopId: string) =>
    apiClient.get<ApiResponse<Review[]>>(`/reviews/shop/${shopId}`),
};

export const notificationApi = {
  getMine: () => apiClient.get<ApiResponse<AppNotification[]>>("/notifications"),
  markRead: (id: string) =>
    apiClient.put<ApiResponse<AppNotification>>(`/notifications/${id}/read`),
};
export const superAdminApi = {
  createAdmin: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => apiClient.post<ApiResponse<User>>("/superadmin/admins", payload),
  getConfig: () => apiClient.get<ApiResponse<PlatformConfig>>("/superadmin/config"),
  updateConfig: (payload: Partial<PlatformConfig>) =>
    apiClient.put<ApiResponse<PlatformConfig>>("/superadmin/config", payload),
  overrideCommission: (shopId: string, commissionRate: number) =>
    apiClient.put<ApiResponse<Shop>>(`/superadmin/shops/${shopId}/commission`, {
      commissionRate,
    }),
  getAnalytics: () =>
    apiClient.get<
      ApiResponse<{ totalUsers: number; totalShops: number; totalAdmins: number }>
    >("/superadmin/analytics"),
};
