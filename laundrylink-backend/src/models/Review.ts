import { Schema, model, Document, Types } from "mongoose";

export interface IReview extends Document {
  _id: Types.ObjectId;
  customerId: Types.ObjectId;
  orderId: Types.ObjectId;
  shopId: Types.ObjectId;
  deliveryPartnerId?: Types.ObjectId;
  shopRating?: number; // 1-5
  deliveryRating?: number; // 1-5
  comment?: string;
  createdAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true }, // BR-4: one review per completed order
    shopId: { type: Schema.Types.ObjectId, ref: "LaundryShop", required: true },
    deliveryPartnerId: { type: Schema.Types.ObjectId, ref: "DeliveryPartner" },
    shopRating: { type: Number, min: 1, max: 5 },
    deliveryRating: { type: Number, min: 1, max: 5 },
    comment: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Review = model<IReview>("Review", reviewSchema);
