import { Schema, model, Document, Types } from "mongoose";
import { VERIFICATION_STATUS, LISTING_STATUS } from "../config/constants";

export interface ILaundryShop extends Document {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId; // ref User
  shopName: string;
  description?: string;
  address: string;
  location?: {
    type: "Point";
    coordinates: [number, number]; // [lng, lat]
  };
  phone: string;
  email: string;
  logo?: string;
  zoneId?: Types.ObjectId; // ref DeliveryZone - determines delivery pricing for this shop's orders

  // Verification (identity/legitimacy check by Admin)
  verificationStatus: string;
  verificationDocs?: string[];

  // Listing (commercial gate - separate from verification, per addendum §1)
  listingFee: number;
  listingStatus: string;
  commissionRate: number; // percentage, e.g. 10 = 10%

  isActive: boolean; // Admin can suspend
  createdAt: Date;
  updatedAt: Date;
}

const laundryShopSchema = new Schema<ILaundryShop>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    shopName: { type: String, required: true, trim: true },
    description: { type: String },
    address: { type: String, required: true },
    location: {
      type: {
        type: String,
        enum: ["Point"],
      },
      coordinates: { type: [Number], default: undefined },
    },
    phone: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    logo: { type: String },
    zoneId: { type: Schema.Types.ObjectId, ref: "DeliveryZone" },

    verificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
    },
    verificationDocs: [{ type: String }],

    listingFee: {
      type: Number,
      default: Number(process.env.DEFAULT_LISTING_FEE) || 500,
    },
    listingStatus: {
      type: String,
      enum: Object.values(LISTING_STATUS),
      default: LISTING_STATUS.UNPAID,
    },
    commissionRate: {
      type: Number,
      default: Number(process.env.DEFAULT_COMMISSION_RATE) || 10,
    },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

laundryShopSchema.index({ location: "2dsphere" });

// A shop is eligible to receive orders only if verified AND listing is active
// AND not suspended. Exposed as a virtual so controllers don't repeat this logic.
laundryShopSchema.virtual("isOrderable").get(function (this: ILaundryShop) {
  return (
    this.verificationStatus === VERIFICATION_STATUS.VERIFIED &&
    this.listingStatus === LISTING_STATUS.ACTIVE &&
    this.isActive
  );
});

laundryShopSchema.set("toJSON", { virtuals: true });

export const LaundryShop = model<ILaundryShop>(
  "LaundryShop",
  laundryShopSchema
);
