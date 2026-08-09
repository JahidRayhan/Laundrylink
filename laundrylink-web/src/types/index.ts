export type Role = "customer" | "shop_owner" | "delivery_partner" | "admin" | "super_admin";

export interface User {
  id: string;
  _id?: string;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  isActive?: boolean;
  createdAt?: string;
}

export interface Shop {
  _id: string;
  ownerId: string;
  shopName: string;
  description?: string;
  address: string;
  phone: string;
  email: string;
  logo?: string;
  zoneId?: string;
  verificationStatus: "Pending" | "Verified" | "Rejected";
  listingStatus: "Unpaid" | "Active" | "Suspended";
  listingFee: number;
  commissionRate: number;
  isActive: boolean;
  createdAt: string;
}

export interface Service {
  _id: string;
  shopId: string;
  serviceName: string;
  description?: string;
  price: number;
  estimatedTime?: number;
  isActive: boolean;
}

export interface OrderItem {
  serviceId: string;
  serviceName: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus =
  | "Pending"
  | "Shop Accepted"
  | "Pickup Assigned"
  | "Picked Up"
  | "Processing"
  | "Ready for Delivery"
  | "Out for Delivery"
  | "Delivered"
  | "Completed"
  | "Cancelled"
  | "Rejected"
  | "Disputed";

export interface Order {
  _id: string;
  customerId: string;
  shopId: string;
  deliveryPartnerId?: string;
  items: OrderItem[];
  orderStatus: OrderStatus;
  totalPrice: number;
  deliveryCharge: number;
  grandTotal: number;
  partnerPayout: number;
  commissionAmount: number;
  paymentMethod: string;
  paymentStatus: "Unpaid" | "Paid";
  pickupAddress: string;
  deliveryAddress: string;
  createdAt: string;
}

export interface DeliveryZone {
  _id: string;
  zoneName: string;
  difficultyTier: "Easy" | "Medium" | "Hard";
  baseCharge: number;
  partnerPayout: number;
  isActive: boolean;
}

export interface DeliveryPartner {
  _id: string;
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  vehicleType?: string;
  verificationStatus: "Pending" | "Verified" | "Rejected";
  isAvailable: boolean;
  rating: number;
}

export interface LedgerBalance {
  totalCredit: number;
  totalDebit: number;
  netBalance: number;
  unsettledEntryIds: string[];
}

export interface Review {
  _id: string;
  customerId: string;
  orderId: string;
  shopId: string;
  deliveryPartnerId?: string;
  shopRating?: number;
  deliveryRating?: number;
  comment?: string;
  createdAt: string;
}

export interface AppNotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  relatedOrderId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformConfig {
  _id: string;
  defaultCommissionRate: number;
  defaultListingFee: number;
  defaultDeliveryBaseCharge: number;
  defaultDeliveryPartnerPayout: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
}
