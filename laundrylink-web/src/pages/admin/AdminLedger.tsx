import { useEffect, useState } from "react";
import { Wallet, CheckCircle2 } from "lucide-react";
import { adminApi, shopApi } from "../../api/resources";
import { Shop, DeliveryPartner, LedgerBalance } from "../../types";
import { Card, StatCard } from "../../components/Cards";
import Badge from "../../components/Badge";

type OwnerKind = "Shop" | "DeliveryPartner";

export default function AdminLedger() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [ownerKind, setOwnerKind] = useState<OwnerKind>("Shop");
  const [selectedId, setSelectedId] = useState("");
  const [balance, setBalance] = useState<LedgerBalance | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [settling, setSettling] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      setLoadingList(true);
      const [shopsRes, partnersRes] = await Promise.all([
        shopApi.getAllForAdmin(),
        adminApi.listPartners(),
      ]);
      setShops(shopsRes.data.data);
      setPartners(partnersRes.data.data);
      setLoadingList(false);
    })();
  }, []);

  const options = ownerKind === "Shop" ? shops : partners;

  const handleSelect = async (id: string) => {
    setSelectedId(id);
    setBalance(null);
    setMessage("");
    if (!id) return;

    setLoadingBalance(true);
    try {
      const res =
        ownerKind === "Shop"
          ? await adminApi.getShopBalance(id)
          : await adminApi.getPartnerBalance(id);
      setBalance(res.data.data);
    } finally {
      setLoadingBalance(false);
    }
  };

  const handleOwnerKindChange = (kind: OwnerKind) => {
    setOwnerKind(kind);
    setSelectedId("");
    setBalance(null);
    setMessage("");
  };

  const handleSettle = async () => {
    if (!selectedId) return;
    if (!confirm("Mark this balance as settled? This simulates the payout/collection happening offline.")) {
      return;
    }
    setSettling(true);
    try {
      await adminApi.settleBalance(ownerKind, selectedId);
      setMessage("Balance settled.");
      const res =
        ownerKind === "Shop"
          ? await adminApi.getShopBalance(selectedId)
          : await adminApi.getPartnerBalance(selectedId);
      setBalance(res.data.data);
    } finally {
      setSettling(false);
    }
  };

  const selectedName =
    ownerKind === "Shop"
      ? shops.find((s) => s._id === selectedId)?.shopName
      : partners.find((p) => p._id === selectedId)?.fullName;

  // For a Shop: positive netBalance would be unusual (shops are only ever
  // debited in this model); for a DeliveryPartner: positive netBalance means
  // the platform owes them money for completed deliveries.
  const owesLabel =
    ownerKind === "Shop"
      ? "Owed to platform (commission)"
      : "Owed by platform (delivery payouts)";
  const owesAmount =
    ownerKind === "Shop" ? balance?.totalDebit ?? 0 : balance?.totalCredit ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Settlement ledger</h1>
        <p className="text-sm text-ink-soft mt-1">
          Look up what a shop owes the platform, or what the platform owes a delivery
          partner, and mark it settled once paid outside the app (COD prototype — see
          the SRS Money-Layer Addendum §3).
        </p>
      </div>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Look up</label>
            <div className="flex gap-1 bg-ink/5 p-1 rounded-card w-fit">
              <button
                onClick={() => handleOwnerKindChange("Shop")}
                className={`px-3 py-1.5 text-xs font-medium rounded-card transition-colors ${
                  ownerKind === "Shop" ? "bg-surface text-ink shadow-sm" : "text-ink-soft"
                }`}
              >
                Shops
              </button>
              <button
                onClick={() => handleOwnerKindChange("DeliveryPartner")}
                className={`px-3 py-1.5 text-xs font-medium rounded-card transition-colors ${
                  ownerKind === "DeliveryPartner" ? "bg-surface text-ink shadow-sm" : "text-ink-soft"
                }`}
              >
                Delivery Partners
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">
              {ownerKind === "Shop" ? "Select a shop" : "Select a partner"}
            </label>
            <select
              value={selectedId}
              onChange={(e) => handleSelect(e.target.value)}
              disabled={loadingList}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none bg-surface"
            >
              <option value="">— choose —</option>
              {options.map((o: any) => (
                <option key={o._id} value={o._id}>
                  {ownerKind === "Shop" ? o.shopName : o.fullName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {selectedId && (
        <Card title={selectedName ? `Balance — ${selectedName}` : "Balance"}>
          {loadingBalance ? (
            <div className="text-sm text-ink-soft">Loading...</div>
          ) : balance ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <StatCard label={owesLabel} value={`৳${owesAmount}`} />
                <StatCard
                  label="Unsettled entries"
                  value={balance.unsettledEntryIds.length}
                />
              </div>

              {owesAmount === 0 ? (
                <div className="flex items-center gap-2 text-sm text-success">
                  <CheckCircle2 size={16} />
                  Nothing outstanding — fully settled.
                </div>
              ) : (
                <button
                  onClick={handleSettle}
                  disabled={settling}
                  className="flex items-center gap-2 bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium px-4 py-2 rounded-card transition-colors disabled:opacity-60"
                >
                  <Wallet size={15} />
                  {settling ? "Settling..." : "Mark as settled"}
                </button>
              )}

              {message && <div className="text-sm text-success">{message}</div>}
            </div>
          ) : (
            <div className="text-sm text-ink-soft">Could not load balance.</div>
          )}
        </Card>
      )}

      <Card title="How this works">
        <p className="text-sm text-ink-soft leading-relaxed">
          When an order is completed, the system records what the shop owes in commission
          and what the platform owes the delivery partner as payout — both as ledger entries,
          not real money movement. "Settling" here is a manual admin action confirming the
          transfer happened outside the app (e.g. the shop paid its commission via bKash, or
          the platform paid the partner in cash). This mirrors how the prototype simulates
          settlement without a real payment gateway.
        </p>
      </Card>
    </div>
  );
}
