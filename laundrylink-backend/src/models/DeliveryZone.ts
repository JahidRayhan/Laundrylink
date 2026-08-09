import { Schema, model, Document, Types } from "mongoose";
import { DIFFICULTY_TIER } from "../config/constants";

// Admin-managed pricing zones. baseCharge is what the customer pays for
// delivery; partnerPayout is what the delivery partner earns for a job in
// this zone. The gap between the two is the platform's logistics margin.
// See SRS Addendum §2.
export interface IDeliveryZone extends Document {
  _id: Types.ObjectId;
  zoneName: string;
  difficultyTier: string;
  baseCharge: number;
  partnerPayout: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const deliveryZoneSchema = new Schema<IDeliveryZone>(
  {
    zoneName: { type: String, required: true, trim: true, unique: true },
    difficultyTier: {
      type: String,
      enum: Object.values(DIFFICULTY_TIER),
      required: true,
    },
    baseCharge: { type: Number, required: true, min: 0 },
    partnerPayout: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const DeliveryZone = model<IDeliveryZone>(
  "DeliveryZone",
  deliveryZoneSchema
);
