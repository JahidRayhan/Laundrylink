import { Schema, model, Document, Types } from "mongoose";
import { VERIFICATION_STATUS } from "../config/constants";

export interface IDeliveryPartner extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId; // ref User (login credentials live on User)
  fullName: string;
  phone: string;
  email: string;
  nidNumber: string;
  selfieImage: string;
  nidFront: string;
  nidBack: string;
  vehicleType?: string;
  zoneId?: Types.ObjectId; // primary operating zone, used for job matching
  verificationStatus: string;
  isAvailable: boolean;
  rating: number; // average, denormalized from Reviews
  ratingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const deliveryPartnerSchema = new Schema<IDeliveryPartner>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    nidNumber: { type: String, required: true },
    selfieImage: { type: String, required: true },
    nidFront: { type: String, required: true },
    nidBack: { type: String, required: true },
    vehicleType: { type: String },
    zoneId: { type: Schema.Types.ObjectId, ref: "DeliveryZone" },
    verificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
    },
    isAvailable: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const DeliveryPartner = model<IDeliveryPartner>(
  "DeliveryPartner",
  deliveryPartnerSchema
);
