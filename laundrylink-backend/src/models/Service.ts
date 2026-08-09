import { Schema, model, Document, Types } from "mongoose";

export interface IService extends Document {
  _id: Types.ObjectId;
  shopId: Types.ObjectId;
  serviceName: string; // e.g. Wash, Iron, Dry Clean, Fold
  description?: string;
  price: number;
  estimatedTime?: number; // in hours
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new Schema<IService>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "LaundryShop", required: true },
    serviceName: { type: String, required: true, trim: true },
    description: { type: String },
    price: { type: Number, required: true, min: 0 },
    estimatedTime: { type: Number },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Service = model<IService>("Service", serviceSchema);
