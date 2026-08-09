import { Types } from "mongoose";
import { LedgerEntry } from "../models/Ledger";
import { LEDGER_OWNER_TYPE, LEDGER_ENTRY_TYPE, LEDGER_REASON } from "../config/constants";
import { IOrder } from "../models/Order";

// Called when an order transitions to Completed (FR-49). Writes three
// ledger entries reflecting the design decided in the SRS Addendum §3:
// Shop collects COD cash directly from the customer, so:
//   - Shop OWES the platform its commission (Debit)
//   - Platform OWES the delivery partner their payout (handled via a
//     Platform-side debit + a DeliveryPartner-side credit)
//   - Platform is credited the commission it's owed
interface LedgerEntryInput {
  ownerType: string;
  ownerId: Types.ObjectId;
  orderId: Types.ObjectId;
  type: string;
  amount: number;
  reason: string;
}

export const postOrderCompletionLedgerEntries = async (order: IOrder) => {
  const entries: LedgerEntryInput[] = [
    {
      ownerType: LEDGER_OWNER_TYPE.SHOP,
      ownerId: order.shopId,
      orderId: order._id,
      type: LEDGER_ENTRY_TYPE.DEBIT,
      amount: order.commissionAmount,
      reason: LEDGER_REASON.COMMISSION_OWED,
    },
    {
      ownerType: LEDGER_OWNER_TYPE.PLATFORM,
      ownerId: new Types.ObjectId(), // platform has no single "owner" doc; placeholder id
      orderId: order._id,
      type: LEDGER_ENTRY_TYPE.CREDIT,
      amount: order.commissionAmount,
      reason: LEDGER_REASON.COMMISSION_OWED,
    },
  ];

  if (order.deliveryPartnerId && order.partnerPayout > 0) {
    entries.push(
      {
        ownerType: LEDGER_OWNER_TYPE.DELIVERY_PARTNER,
        ownerId: order.deliveryPartnerId,
        orderId: order._id,
        type: LEDGER_ENTRY_TYPE.CREDIT,
        amount: order.partnerPayout,
        reason: LEDGER_REASON.DELIVERY_PAYOUT,
      },
      {
        ownerType: LEDGER_OWNER_TYPE.PLATFORM,
        ownerId: new Types.ObjectId(),
        orderId: order._id,
        type: LEDGER_ENTRY_TYPE.DEBIT,
        amount: order.partnerPayout,
        reason: LEDGER_REASON.DELIVERY_PAYOUT,
      }
    );
  }

  await LedgerEntry.insertMany(entries);
};

// Computes a running balance for a given owner (shop or delivery partner):
// positive = platform owes them money owed to them (credits - debits)
// For a Shop, a Debit means they owe the platform, so their "payable to platform"
// balance is: total debits - total credits (usually just debits, since shops
// aren't credited anything in this simplified model).
export const getBalanceSummary = async (ownerType: string, ownerId: string) => {
  const entries = await LedgerEntry.find({ ownerType, ownerId, isSettled: false });

  const totalCredit = entries
    .filter((e) => e.type === LEDGER_ENTRY_TYPE.CREDIT)
    .reduce((sum, e) => sum + e.amount, 0);
  const totalDebit = entries
    .filter((e) => e.type === LEDGER_ENTRY_TYPE.DEBIT)
    .reduce((sum, e) => sum + e.amount, 0);

  return {
    totalCredit,
    totalDebit,
    netBalance: totalCredit - totalDebit, // positive = owed TO this owner
    unsettledEntryIds: entries.map((e) => e._id),
  };
};
