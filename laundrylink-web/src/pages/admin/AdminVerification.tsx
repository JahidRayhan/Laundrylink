import { useEffect, useState } from "react";
import { adminApi } from "../../api/resources";
import { apiClient } from "../../api/client";
import { Shop, DeliveryPartner } from "../../types";
import { Card } from "../../components/Cards";
import Badge from "../../components/Badge";

export default function AdminVerification() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const [shopsRes, partnersRes] = await Promise.all([
      adminApi.getPendingShops(),
      adminApi.getPendingPartners(),
    ]);
    setShops(shopsRes.data.data);
    setPartners(partnersRes.data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleShopDecision = async (id: string, decision: "Verified" | "Rejected") => {
    setBusyId(id);
    try {
      await adminApi.verifyShop(id, decision);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const handlePartnerDecision = async (id: string, decision: "Verified" | "Rejected") => {
    setBusyId(id);
    try {
      await adminApi.verifyPartner(id, decision);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <div className="text-sm text-ink-soft">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Verification</h1>
        <p className="text-sm text-ink-soft mt-1">Review documents and approve or reject.</p>
      </div>

      <Card title="Pending shops">
        {shops.length === 0 ? (
          <div className="text-sm text-ink-soft text-center py-6">Nothing pending.</div>
        ) : (
          <div className="space-y-3">
            {shops.map((shop) => (
              <div
                key={shop._id}
                className="flex items-center justify-between border border-line rounded-card px-4 py-3"
              >
                <div>
                  <div className="font-medium text-ink">{shop.shopName}</div>
                  <div className="text-xs text-ink-soft mt-0.5">
                    {shop.address} · {shop.phone} · {shop.email}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleShopDecision(shop._id, "Rejected")}
                    disabled={busyId === shop._id}
                    className="text-xs font-medium text-danger hover:underline disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleShopDecision(shop._id, "Verified")}
                    disabled={busyId === shop._id}
                    className="bg-success hover:opacity-90 text-white text-xs font-medium px-3 py-1.5 rounded-card transition-opacity disabled:opacity-50"
                  >
                    {busyId === shop._id ? "..." : "Verify"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <VerifiedButUnlistedShops onChanged={load} />

      <Card title="Pending delivery partners">
        {partners.length === 0 ? (
          <div className="text-sm text-ink-soft text-center py-6">Nothing pending.</div>
        ) : (
          <div className="space-y-3">
            {partners.map((partner) => (
              <div
                key={partner._id}
                className="flex items-center justify-between border border-line rounded-card px-4 py-3"
              >
                <div>
                  <div className="font-medium text-ink">{partner.fullName}</div>
                  <div className="text-xs text-ink-soft mt-0.5">
                    {partner.phone} · {partner.email} · {partner.vehicleType || "No vehicle listed"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePartnerDecision(partner._id, "Rejected")}
                    disabled={busyId === partner._id}
                    className="text-xs font-medium text-danger hover:underline disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handlePartnerDecision(partner._id, "Verified")}
                    disabled={busyId === partner._id}
                    className="bg-success hover:opacity-90 text-white text-xs font-medium px-3 py-1.5 rounded-card transition-opacity disabled:opacity-50"
                  >
                    {busyId === partner._id ? "..." : "Verify"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// Shops that passed verification but haven't had their listing fee activated
// yet - the second gate from the money-layer addendum. Pulled from the
// "all users" style listing isn't available for shops, so this filters
// client-side from a broader fetch; acceptable at prototype scale.
function VerifiedButUnlistedShops({ onChanged }: { onChanged: () => void }) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    // No dedicated endpoint for this filter in the prototype API; verified
    // shops with an inactive listing surface here once you fetch full shop
    // list via /shops (privileged view returns all shops to admins).
    const res = await apiClient.get("/shops");
    const all: Shop[] = res.data.data;
    setShops(all.filter((s) => s.verificationStatus === "Verified" && s.listingStatus !== "Active"));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleActivate = async (id: string) => {
    setBusyId(id);
    try {
      await adminApi.activateShopListing(id);
      await load();
      onChanged();
    } finally {
      setBusyId(null);
    }
  };

  if (loading || shops.length === 0) return null;

  return (
    <Card title="Verified — awaiting listing fee">
      <div className="space-y-3">
        {shops.map((shop) => (
          <div
            key={shop._id}
            className="flex items-center justify-between border border-line rounded-card px-4 py-3"
          >
            <div>
              <div className="font-medium text-ink">{shop.shopName}</div>
              <Badge label={`Listing fee: ৳${shop.listingFee}`} tone="denim" />
            </div>
            <button
              onClick={() => handleActivate(shop._id)}
              disabled={busyId === shop._id}
              className="bg-denim-500 hover:bg-denim-600 text-white text-xs font-medium px-3 py-1.5 rounded-card transition-colors disabled:opacity-50"
            >
              {busyId === shop._id ? "..." : "Mark fee paid & activate"}
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}
