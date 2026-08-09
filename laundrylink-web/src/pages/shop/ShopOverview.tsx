import { useEffect, useState, FormEvent } from "react";
import { shopApi, orderApi } from "../../api/resources";
import { Shop, Order } from "../../types";
import Badge from "../../components/Badge";
import { Card, StatCard } from "../../components/Cards";

export default function ShopOverview() {
  const [shop, setShop] = useState<Shop | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [notRegistered, setNotRegistered] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await shopApi.getMyShop();
      setShop(res.data.data);
      const ordersRes = await orderApi.getShopOrders();
      setOrders(ordersRes.data.data);
      setNotRegistered(false);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setNotRegistered(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <div className="text-ink-soft text-sm">Loading...</div>;
  if (notRegistered) return <RegisterShopForm onRegistered={load} />;
  if (!shop) return null;

  const pendingCount = orders.filter((o) => o.orderStatus === "Pending").length;
  const activeCount = orders.filter(
    (o) => !["Completed", "Cancelled", "Rejected"].includes(o.orderStatus)
  ).length;
  const completedCount = orders.filter((o) => o.orderStatus === "Completed").length;

  const isOrderable = shop.verificationStatus === "Verified" && shop.listingStatus === "Active";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">{shop.shopName}</h1>
        <p className="text-sm text-ink-soft mt-1">{shop.address}</p>
      </div>

      {!isOrderable && (
        <div className="bg-marigold-100 border border-marigold-400/30 rounded-card px-5 py-4">
          <p className="text-sm font-medium text-ink">
            Your shop isn't visible to customers yet.
          </p>
          <p className="text-sm text-ink-soft mt-1">
            {shop.verificationStatus !== "Verified"
              ? "Waiting on admin verification of your business documents."
              : "Verified — waiting on your listing fee to be activated by an admin."}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="New orders" value={pendingCount} />
        <StatCard label="In progress" value={activeCount} />
        <StatCard label="Completed" value={completedCount} />
        <StatCard label="Commission rate" value={`${shop.commissionRate}%`} />
      </div>

      <Card title="Shop status">
        <div className="flex flex-wrap gap-3">
          <Badge
            label={`Verification: ${shop.verificationStatus}`}
            tone={shop.verificationStatus === "Verified" ? "success" : "warning"}
          />
          <Badge
            label={`Listing: ${shop.listingStatus}`}
            tone={shop.listingStatus === "Active" ? "success" : "warning"}
          />
          <Badge label={`Listing fee: ৳${shop.listingFee}`} tone="denim" />
        </div>
      </Card>
    </div>
  );
}

function RegisterShopForm({ onRegistered }: { onRegistered: () => void }) {
  const [form, setForm] = useState({
    shopName: "",
    address: "",
    phone: "",
    email: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await shopApi.registerShop(form);
      onRegistered();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not register shop.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-display font-bold text-ink mb-1">Register your shop</h1>
      <p className="text-sm text-ink-soft mb-6">
        Tell us about your laundry business. An admin will verify your details before your
        shop goes live.
      </p>

      <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-card p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-ink-soft mb-1.5">Shop name</label>
          <input
            required
            value={form.shopName}
            onChange={update("shopName")}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink-soft mb-1.5">Address</label>
          <input
            required
            value={form.address}
            onChange={update("address")}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Phone</label>
            <input
              required
              value={form.phone}
              onChange={update("phone")}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Business email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={update("email")}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-ink-soft mb-1.5">
            Description (optional)
          </label>
          <textarea
            value={form.description}
            onChange={update("description")}
            rows={3}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>

        {error && <div className="text-sm text-danger">{error}</div>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium py-2.5 rounded-card transition-colors disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit for verification"}
        </button>
      </form>
    </div>
  );
}
