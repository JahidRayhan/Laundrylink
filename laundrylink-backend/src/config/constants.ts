// Central place for enums / fixed values referenced across models & controllers.
// Keeping these as const objects (not TS enums) so they serialize cleanly to JSON.

export const ROLES = {
  CUSTOMER: "customer",
  SHOP_OWNER: "shop_owner",
  DELIVERY_PARTNER: "delivery_partner",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ORDER_STATUS = {
  PENDING: "Pending",
  SHOP_ACCEPTED: "Shop Accepted",
  PICKUP_ASSIGNED: "Pickup Assigned",
  PICKED_UP: "Picked Up",
  PROCESSING: "Processing",
  READY_FOR_DELIVERY: "Ready for Delivery",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  DISPUTED: "Disputed",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const VERIFICATION_STATUS = {
  PENDING: "Pending",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
} as const;

export const LISTING_STATUS = {
  UNPAID: "Unpaid",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
} as const;

export const DIFFICULTY_TIER = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard",
} as const;

export const LEDGER_OWNER_TYPE = {
  SHOP: "Shop",
  DELIVERY_PARTNER: "DeliveryPartner",
  PLATFORM: "Platform",
} as const;

export const LEDGER_ENTRY_TYPE = {
  CREDIT: "Credit",
  DEBIT: "Debit",
} as const;

export const LEDGER_REASON = {
  ORDER_EARNING: "OrderEarning",
  COMMISSION_OWED: "CommissionOwed",
  DELIVERY_PAYOUT: "DeliveryPayout",
  LISTING_FEE: "ListingFee",
  PAYOUT: "Payout",
} as const;

export const PAYMENT_METHOD = {
  COD: "Cash on Delivery",
  ONLINE: "Online (future)",
} as const;
