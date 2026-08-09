import { useEffect, useState, FormEvent } from "react";
import { superAdminApi } from "../../api/resources";
import { PlatformConfig } from "../../types";
import { Card } from "../../components/Cards";

export default function SuperAdminDashboard() {
  const [config, setConfig] = useState<PlatformConfig | null>(null);
  const [form, setForm] = useState<Partial<PlatformConfig>>({});
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState("");

  const [adminForm, setAdminForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [adminMsg, setAdminMsg] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  useEffect(() => {
    superAdminApi.getConfig().then((res) => {
      setConfig(res.data.data);
      setForm(res.data.data);
    });
  }, []);

  const handleConfigSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigMsg("");
    try {
      const res = await superAdminApi.updateConfig(form);
      setConfig(res.data.data);
      setConfigMsg("Platform defaults updated.");
    } catch (err: any) {
      setConfigMsg(err.response?.data?.message || "Could not update settings.");
    } finally {
      setSavingConfig(false);
    }
  };

  const handleCreateAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setCreatingAdmin(true);
    setAdminMsg("");
    try {
      await superAdminApi.createAdmin(adminForm);
      setAdminMsg(`Admin account created for ${adminForm.email}.`);
      setAdminForm({ fullName: "", email: "", phone: "", password: "" });
    } catch (err: any) {
      setAdminMsg(err.response?.data?.message || "Could not create admin.");
    } finally {
      setCreatingAdmin(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Platform settings</h1>
        <p className="text-sm text-ink-soft mt-1">
          Defaults applied to new shops and zones. Existing records keep their own values
          unless changed individually.
        </p>
      </div>

      <Card title="Money-layer defaults">
        {!config ? (
          <div className="text-sm text-ink-soft">Loading...</div>
        ) : (
          <form onSubmit={handleConfigSubmit} className="grid grid-cols-2 gap-4">
            <Field
              label="Default commission rate (%)"
              value={form.defaultCommissionRate}
              onChange={(v) => setForm({ ...form, defaultCommissionRate: v })}
            />
            <Field
              label="Default listing fee (৳)"
              value={form.defaultListingFee}
              onChange={(v) => setForm({ ...form, defaultListingFee: v })}
            />
            <Field
              label="Default delivery charge (৳)"
              value={form.defaultDeliveryBaseCharge}
              onChange={(v) => setForm({ ...form, defaultDeliveryBaseCharge: v })}
            />
            <Field
              label="Default partner payout (৳)"
              value={form.defaultDeliveryPartnerPayout}
              onChange={(v) => setForm({ ...form, defaultDeliveryPartnerPayout: v })}
            />

            {configMsg && <div className="col-span-2 text-sm text-denim-600">{configMsg}</div>}

            <div className="col-span-2">
              <button
                type="submit"
                disabled={savingConfig}
                className="bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium px-4 py-2 rounded-card transition-colors disabled:opacity-60"
              >
                {savingConfig ? "Saving..." : "Save defaults"}
              </button>
            </div>
          </form>
        )}
      </Card>

      <Card title="Create an admin account">
        <form onSubmit={handleCreateAdmin} className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Full name</label>
            <input
              required
              value={adminForm.fullName}
              onChange={(e) => setAdminForm({ ...adminForm, fullName: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Email</label>
            <input
              type="email"
              required
              value={adminForm.email}
              onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Phone</label>
            <input
              required
              value={adminForm.phone}
              onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Temporary password</label>
            <input
              type="password"
              required
              minLength={6}
              value={adminForm.password}
              onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>

          {adminMsg && <div className="col-span-2 text-sm text-denim-600">{adminMsg}</div>}

          <div className="col-span-2">
            <button
              type="submit"
              disabled={creatingAdmin}
              className="bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium px-4 py-2 rounded-card transition-colors disabled:opacity-60"
            >
              {creatingAdmin ? "Creating..." : "Create admin"}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-ink-soft mb-1.5">{label}</label>
      <input
        type="number"
        min={0}
        value={value ?? ""}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none font-mono"
      />
    </div>
  );
}
