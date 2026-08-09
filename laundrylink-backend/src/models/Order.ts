import { Schema, model, Document, Types } from "mongoose";
import { ORDER_STATUS, PAYMENT_METHOD } from "../config/constants";

export interface IOrderItem {
  serviceId: Types.ObjectId;
  serviceName: string; // snapshot - shop could rename/delete the service later
  unitPrice: number; // snapshot
  quantity: number;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  customerId: Types.ObjectId;
  shopId: Types.ObjectId;
  deliveryPartnerId?: Types.ObjectId;
  items: IOrderItem[];
  orderStatus: string;

  totalPrice: number; // sum of item line totals (laundry cost only)
  deliveryCharge: number; // customer-facing, snapshot from DeliveryZone at order time
  grandTotal: number; // totalPrice + deliveryCharge

  // Money-layer snapshots (Addendum §2) - calculated once, never recalculated
  // retroactively even if zone rates or commission rates change later.
  zoneId?: Types.ObjectId;
  partnerPayout: number;
  commissionAmount: number; // filled in when order is marked Completed

  paymentMethod: string;
  paymentStatus: "Unpaid" | "Paid";

  pickupAddress: string;
  deliveryAddress: string;
  scheduledPickupTime?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    serviceId: { type: Schema.Types.ObjectId, ref: "Service", required: true },
    serviceName: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    shopId: { type: Schema.Types.ObjectId, ref: "LaundryShop", required: true },
    deliveryPartnerId: { type: Schema.Types.ObjectId, ref: "DeliveryPartner" },
    items: { type: [orderItemSchema], required: true },
    orderStatus: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
    },

    totalPrice: { type: Number, required: true, min: 0 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },

    zoneId: { type: Schema.Types.ObjectId, ref: "DeliveryZone" },
    partnerPayout: { type: Number, default: 0 },
    commissionAmount: { type: Number, default: 0 },

    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHOD),
      default: PAYMENT_METHOD.COD,
    },
    paymentStatus: { type: String, enum: ["Unpaid", "Paid"], default: "Unpaid" },

    pickupAddress: { type: String, required: true },
    deliveryAddress: { type: String, required: true },
    scheduledPickupTime: { type: Date },
  },
  { timestamps: true }
);

export const Order = model<IOrder>("Order", orderSchema);
