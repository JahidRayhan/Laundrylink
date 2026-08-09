import { useEffect, useState, FormEvent } from "react";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import { serviceApi } from "../../api/resources";
import { Service } from "../../types";
import { Card } from "../../components/Cards";
import Badge from "../../components/Badge";

export default function ShopServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await serviceApi.getMine();
    setServices(res.data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this service?")) return;
    await serviceApi.remove(id);
    load();
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Services</h1>
          <p className="text-sm text-ink-soft mt-1">Manage what you offer and set your own prices.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium px-4 py-2 rounded-card transition-colors"
        >
          <Plus size={16} /> Add service
        </button>
      </div>

      {showForm && (
        <ServiceForm
          initial={editing}
          onClose={closeForm}
          onSaved={() => {
            closeForm();
            load();
          }}
        />
      )}

      <Card>
        {loading ? (
          <div className="text-sm text-ink-soft">Loading...</div>
        ) : services.length === 0 ? (
          <div className="text-sm text-ink-soft text-center py-8">
            No services yet. Add your first one to start receiving orders.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-ink-soft uppercase tracking-wide border-b border-line">
                <th className="pb-3">Service</th>
                <th className="pb-3">Price</th>
                <th className="pb-3">Est. time</th>
                <th className="pb-3">Status</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s._id} className="border-b border-line last:border-0">
                  <td className="py-3 font-medium text-ink">{s.serviceName}</td>
                  <td className="py-3 font-mono text-ink">৳{s.price}</td>
                  <td className="py-3 text-ink-soft">
                    {s.estimatedTime ? `${s.estimatedTime}h` : "—"}
                  </td>
                  <td className="py-3">
                    <Badge
                      label={s.isActive ? "Active" : "Inactive"}
                      tone={s.isActive ? "success" : "neutral"}
                    />
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => {
                          setEditing(s);
                          setShowForm(true);
                        }}
                        className="p-1.5 text-ink-soft hover:text-denim-500 transition-colors"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(s._id)}
                        className="p-1.5 text-ink-soft hover:text-danger transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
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

function ServiceForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Service | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    serviceName: initial?.serviceName || "",
    description: initial?.description || "",
    price: initial?.price?.toString() || "",
    estimatedTime: initial?.estimatedTime?.toString() || "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        serviceName: form.serviceName,
        description: form.description,
        price: Number(form.price),
        estimatedTime: form.estimatedTime ? Number(form.estimatedTime) : undefined,
      };
      if (initial) {
        await serviceApi.update(initial._id, payload);
      } else {
        await serviceApi.create(payload);
      }
      onSaved();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not save service.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface border border-line rounded-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-ink">
          {initial ? "Edit service" : "New service"}
        </h3>
        <button onClick={onClose} className="text-ink-soft hover:text-ink">
          <X size={18} />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-medium text-ink-soft mb-1.5">
            Service name (e.g. Wash, Iron, Dry Clean)
          </label>
          <input
            required
            value={form.serviceName}
            onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink-soft mb-1.5">Price (৳)</label>
          <input
            type="number"
            min={0}
            required
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink-soft mb-1.5">Est. time (hours)</label>
          <input
            type="number"
            min={0}
            value={form.estimatedTime}
            onChange={(e) => setForm({ ...form, estimatedTime: e.target.value })}
            className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-ink-soft mb-1.5">
            Description (optional)
          </label>
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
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
            {submitting ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
