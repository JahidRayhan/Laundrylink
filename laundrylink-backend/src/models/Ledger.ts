import { Schema, model, Document, Types } from "mongoose";
import { LEDGER_OWNER_TYPE, LEDGER_ENTRY_TYPE, LEDGER_REASON } from "../config/constants";

// Tracks who-owes-whom for the prototype's simulated settlement system.
// No real money movement - Admin manually reconciles balances via the
// "mark as paid out" action. See SRS Addendum §3.
export interface ILedgerEntry extends Document {
  _id: Types.ObjectId;
  ownerType: string; // Shop | DeliveryPartner | Platform
  ownerId: Types.ObjectId;
  orderId?: Types.ObjectId;
  type: string; // Credit | Debit
  amount: number;
  reason: string;
  isSettled: boolean; // flipped true when Admin marks it paid out
  settledAt?: Date;
  createdAt: Date;
}

const ledgerSchema = new Schema<ILedgerEntry>(
  {
    ownerType: { type: String, enum: Object.values(LEDGER_OWNER_TYPE), required: true },
    ownerId: { type: Schema.Types.ObjectId, required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    type: { type: String, enum: Object.values(LEDGER_ENTRY_TYPE), required: true },
    amount: { type: Number, required: true, min: 0 },
    reason: { type: String, enum: Object.values(LEDGER_REASON), required: true },
    isSettled: { type: Boolean, default: false },
    settledAt: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ledgerSchema.index({ ownerType: 1, ownerId: 1, isSettled: 1 });

export const LedgerEntry = model<ILedgerEntry>("LedgerEntry", ledgerSchema);
