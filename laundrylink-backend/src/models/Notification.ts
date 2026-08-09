import { Schema, model, Document, Types } from "mongoose";

export interface INotification extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId; // recipient
  title: string;
  message: string;
  type:
    | "NewOrder"
    | "PickupAssigned"
    | "OrderAccepted"
    | "OrderCompleted"
    | "DeliveryArriving"
    | "Promotion"
    | "System";
  relatedOrderId?: Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "NewOrder",
        "PickupAssigned",
        "OrderAccepted",
        "OrderCompleted",
        "DeliveryArriving",
        "Promotion",
        "System",
      ],
      default: "System",
    },
    relatedOrderId: { type: Schema.Types.ObjectId, ref: "Order" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Notification = model<INotification>(
  "Notification",
  notificationSchema
);
