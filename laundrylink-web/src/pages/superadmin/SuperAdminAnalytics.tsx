import { useEffect, useState } from "react";
import { superAdminApi } from "../../api/resources";
import { StatCard, Card } from "../../components/Cards";

export default function SuperAdminAnalytics() {
  const [data, setData] = useState<{
    totalUsers: number;
    totalShops: number;
    totalAdmins: number;
  } | null>(null);

  useEffect(() => {
    superAdminApi.getAnalytics().then((res) => setData(res.data.data));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Platform analytics</h1>
        <p className="text-sm text-ink-soft mt-1">
          High-level view across the entire marketplace, independent of any single shop or
          zone.
        </p>
      </div>

      {!data ? (
        <div className="text-sm text-ink-soft">Loading...</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard label="Total users" value={data.totalUsers} hint="All roles combined" />
          <StatCard label="Total shops" value={data.totalShops} hint="Registered, any status" />
          <StatCard label="Admin accounts" value={data.totalAdmins} />
        </div>
      )}

      <Card title="Scope note">
        <p className="text-sm text-ink-soft leading-relaxed">
          This prototype's analytics are intentionally minimal — counts, not trends or
          revenue charts. Per the SRS, richer reporting (growth over time, commission
          revenue totals, zone performance) is listed as a future enhancement once real
          order volume exists to make those numbers meaningful.
        </p>
      </Card>
    </div>
  );
}
