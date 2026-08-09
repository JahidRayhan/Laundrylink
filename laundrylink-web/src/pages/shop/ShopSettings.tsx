import { useEffect, useState, FormEvent } from "react";
import { shopApi } from "../../api/resources";
import { Shop } from "../../types";
import { Card } from "../../components/Cards";
import Badge from "../../components/Badge";

export default function ShopSettings() {
  const [shop, setShop] = useState<Shop | null>(null);
  const [form, setForm] = useState({
    shopName: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    logo: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await shopApi.getMyShop();
      setShop(res.data.data);
      setForm({
        shopName: res.data.data.shopName,
        description: res.data.data.description || "",
        address: res.data.data.address,
        phone: res.data.data.phone,
        email: res.data.data.email,
        logo: res.data.data.logo || "",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await shopApi.updateMyShop(form);
      setShop(res.data.data);
      setMessage("Shop details updated.");
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not update shop details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-ink-soft">Loading...</div>;
  if (!shop) return null;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Shop settings</h1>
        <p className="text-sm text-ink-soft mt-1">
          Update your business details. Changes to name/address don't require re-verification.
        </p>
      </div>

      <Card>
        <div className="flex flex-wrap gap-2 mb-5">
          <Badge
            label={`Verification: ${shop.verificationStatus}`}
            tone={shop.verificationStatus === "Verified" ? "success" : "warning"}
          />
          <Badge
            label={`Listing: ${shop.listingStatus}`}
            tone={shop.listingStatus === "Active" ? "success" : "warning"}
          />
          <Badge label={`Commission: ${shop.commissionRate}%`} tone="denim" />
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Shop name</label>
            <input
              required
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Address</label>
            <input
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Phone</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Business email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-ink-soft mb-1.5">
              Logo URL (optional)
            </label>
            <input
              value={form.logo}
              onChange={(e) => setForm({ ...form, logo: e.target.value })}
              placeholder="https://..."
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-ink-soft mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>

          {message && <div className="col-span-2 text-sm text-success">{message}</div>}
          {error && <div className="col-span-2 text-sm text-danger">{error}</div>}

          <div className="col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium px-4 py-2 rounded-card transition-colors disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
