import { Schema, model, Document } from "mongoose";

// Single-document collection holding platform-wide defaults that Super Admin
// can tune (FR-40/FR-41, replacing the old subscription-plan config with the
// listing-fee + commission model from the Addendum).
export interface IPlatformConfig extends Document {
  defaultCommissionRate: number;
  defaultListingFee: number;
  defaultDeliveryBaseCharge: number;
  defaultDeliveryPartnerPayout: number;
  updatedAt: Date;
}

const platformConfigSchema = new Schema<IPlatformConfig>(
  {
    defaultCommissionRate: { type: Number, default: 10 },
    defaultListingFee: { type: Number, default: 500 },
    defaultDeliveryBaseCharge: { type: Number, default: 100 },
    defaultDeliveryPartnerPayout: { type: Number, default: 60 },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

export const PlatformConfig = model<IPlatformConfig>(
  "PlatformConfig",
  platformConfigSchema
);
