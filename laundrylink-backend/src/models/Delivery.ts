import { Schema, model, Document, Types } from "mongoose";

// Separate from Order so a single order's logistics (assignment, GPS trail,
// timestamps) can be tracked/queried independently, e.g. for a delivery
// partner's job history or route analytics later.
export interface IDelivery extends Document {
  _id: Types.ObjectId;
  orderId: Types.ObjectId;
  deliveryPartnerId?: Types.ObjectId;
  status:
    | "Unassigned"
    | "Assigned"
    | "Rejected"
    | "PickedUp"
    | "Delivered"
    | "Failed";
  currentLocation?: {
    type: "Point";
    coordinates: [number, number];
  };
  assignedAt?: Date;
  pickedUpAt?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const deliverySchema = new Schema<IDelivery>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    deliveryPartnerId: { type: Schema.Types.ObjectId, ref: "DeliveryPartner" },
    status: {
      type: String,
      enum: ["Unassigned", "Assigned", "Rejected", "PickedUp", "Delivered", "Failed"],
      default: "Unassigned",
    },
    currentLocation: {
      type: { type: String, enum: ["Point"] },
      coordinates: { type: [Number], default: undefined },
    },
    assignedAt: { type: Date },
    pickedUpAt: { type: Date },
    deliveredAt: { type: Date },
  },
  { timestamps: true }
);

deliverySchema.index({ currentLocation: "2dsphere" });

export const Delivery = model<IDelivery>("Delivery", deliverySchema);
