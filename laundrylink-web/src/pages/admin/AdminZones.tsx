import { useEffect, useState, FormEvent } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { zoneApi } from "../../api/resources";
import { DeliveryZone } from "../../types";
import { Card } from "../../components/Cards";
import Badge from "../../components/Badge";

const tierTone = (tier: string): "success" | "warning" | "danger" =>
  tier === "Easy" ? "success" : tier === "Medium" ? "warning" : "danger";

export default function AdminZones() {
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await zoneApi.list();
    setZones(res.data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this zone? Existing orders keep their snapshot pricing.")) return;
    await zoneApi.remove(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Delivery zones</h1>
          <p className="text-sm text-ink-soft mt-1">
            Set delivery pricing by area difficulty. The gap between customer charge and
            partner payout is the platform's delivery margin.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium px-4 py-2 rounded-card transition-colors"
        >
          <Plus size={16} /> Add zone
        </button>
      </div>

      {showForm && (
        <ZoneForm
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}

      <Card>
        {loading ? (
          <div className="text-sm text-ink-soft">Loading...</div>
        ) : zones.length === 0 ? (
          <div className="text-sm text-ink-soft text-center py-8">No zones configured yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-ink-soft uppercase tracking-wide border-b border-line">
                <th className="pb-3">Zone</th>
                <th className="pb-3">Tier</th>
                <th className="pb-3">Customer charge</th>
                <th className="pb-3">Partner payout</th>
                <th className="pb-3">Platform margin</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {zones.map((z) => (
                <tr key={z._id} className="border-b border-line last:border-0">
                  <td className="py-3 font-medium text-ink">{z.zoneName}</td>
                  <td className="py-3">
                    <Badge label={z.difficultyTier} tone={tierTone(z.difficultyTier)} />
                  </td>
                  <td className="py-3 font-mono text-ink">৳{z.baseCharge}</td>
                  <td className="py-3 font-mono text-ink">৳{z.partnerPayout}</td>
                  <td className="py-3 font-mono text-denim-500">৳{z.baseCharge - z.partnerPayout}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleDelete(z._id)}
                      className="p-1.5 text-ink-soft hover:text-danger transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

function ZoneForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    zoneName: "",
    difficultyTier: "Easy" as "Easy" | "Medium" | "Hard",
    baseCharge: "",
    partnerPayout: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await zoneApi.create({
        zoneName: form.zoneName,
        difficultyTier: form.difficultyTier,
        baseCharge: Number(form.baseCharge),
        partnerPayout: Number(form.partnerPayout),
      });
      onSaved();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not save zone.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface border border-line rounded-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-ink">New zone</h3>
        <button onClick={onClose} className="text-ink-soft hover:text-ink">
          <X size={18} />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-medium text-ink-soft mb-1.5">Zone name</label>
          <input
            required
            value={form.zoneName}
            onChange={(e) => setForm({ ...form, zoneName: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink-soft mb-1.5">Difficulty tier</label>
          <select
            value={form.difficultyTier}
            onChange={(e) => setForm({ ...form, difficultyTier: e.target.value as any })}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none bg-surface"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
        <div />
        <div>
          <label className="block text-xs font-medium text-ink-soft mb-1.5">Customer charge (৳)</label>
          <input
            type="number"
            min={0}
            required
            value={form.baseCharge}
            onChange={(e) => setForm({ ...form, baseCharge: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink-soft mb-1.5">Partner payout (৳)</label>
          <input
            type="number"
            min={0}
            required
            value={form.partnerPayout}
            onChange={(e) => setForm({ ...form, partnerPayout: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>

        {error && <div className="col-span-2 text-sm text-danger">{error}</div>}

        <div className="col-span-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-ink-soft hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium px-4 py-2 rounded-card transition-colors disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Save zone"}
          </button>
        </div>
      </form>
    </div>
  );
}
