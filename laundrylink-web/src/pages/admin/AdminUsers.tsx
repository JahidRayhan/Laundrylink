import { useEffect, useState } from "react";
import { adminApi } from "../../api/resources";
import { User, Role } from "../../types";
import { Card } from "../../components/Cards";
import Badge from "../../components/Badge";

const ROLE_FILTERS: { label: string; value: Role | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Customers", value: "customer" },
  { label: "Shop Owners", value: "shop_owner" },
  { label: "Delivery Partners", value: "delivery_partner" },
  { label: "Admins", value: "admin" },
];

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Role | "all">("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async (role?: Role | "all") => {
    setLoading(true);
    const res = await adminApi.listUsers(role && role !== "all" ? role : undefined);
    setUsers(res.data.data);
    setLoading(false);
  };

  useEffect(() => {
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleToggle = async (user: User) => {
    const id = user._id || user.id;
    const nextActive = !user.isActive;
    if (!nextActive && !confirm(`Suspend ${user.fullName}'s account?`)) return;

    setBusyId(id);
    try {
      await adminApi.setUserActive(id, nextActive);
      await load(filter);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Users</h1>
          <p className="text-sm text-ink-soft mt-1">
            Suspend accounts involved in fraud or disputes. Suspended users are blocked from
            logging in immediately.
          </p>
        </div>
      </div>

      <div className="flex gap-1 bg-ink/5 p-1 rounded-card w-fit">
        {ROLE_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded-card transition-colors ${
              filter === f.value ? "bg-surface text-ink shadow-sm" : "text-ink-soft"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Card>
        {loading ? (
          <div className="text-sm text-ink-soft">Loading...</div>
        ) : users.length === 0 ? (
          <div className="text-sm text-ink-soft text-center py-8">No users found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-ink-soft uppercase tracking-wide border-b border-line">
                <th className="pb-3">Name</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Status</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const id = u._id || u.id;
                return (
                  <tr key={id} className="border-b border-line last:border-0">
                    <td className="py-3 font-medium text-ink">{u.fullName}</td>
                    <td className="py-3 text-ink-soft">{u.email}</td>
                    <td className="py-3">
                      <Badge label={u.role.replace("_", " ")} tone="denim" />
                    </td>
                    <td className="py-3">
                      <Badge
                        label={u.isActive === false ? "Suspended" : "Active"}
                        tone={u.isActive === false ? "danger" : "success"}
                      />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleToggle(u)}
                        disabled={busyId === id}
                        className={`text-xs font-medium hover:underline disabled:opacity-50 ${
                          u.isActive === false ? "text-success" : "text-danger"
                        }`}
                      >
                        {busyId === id ? "..." : u.isActive === false ? "Reactivate" : "Suspend"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
