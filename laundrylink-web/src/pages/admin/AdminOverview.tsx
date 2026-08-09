import { useEffect, useState } from "react";
import { adminApi } from "../../api/resources";
import { StatCard, Card } from "../../components/Cards";
import { Link } from "react-router-dom";

export default function AdminOverview() {
  const [summary, setSummary] = useState<{
    totalShops: number;
    verifiedShops: number;
    totalPartners: number;
    verifiedPartners: number;
    totalCustomers: number;
  } | null>(null);

  useEffect(() => {
    adminApi.getReportsSummary().then((res) => setSummary(res.data.data));
  }, []);

  if (!summary) return <div className="text-sm text-ink-soft">Loading...</div>;

  const pendingShops = summary.totalShops - summary.verifiedShops;
  const pendingPartners = summary.totalPartners - summary.verifiedPartners;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Overview</h1>
        <p className="text-sm text-ink-soft mt-1">Platform health at a glance.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard label="Verified shops" value={summary.verifiedShops} hint={`of ${summary.totalShops} total`} />
        <StatCard label="Verified partners" value={summary.verifiedPartners} hint={`of ${summary.totalPartners} total`} />
        <StatCard label="Customers" value={summary.totalCustomers} />
      </div>

      {(pendingShops > 0 || pendingPartners > 0) && (
        <Card title="Needs your attention">
          <div className="space-y-2 text-sm">
            {pendingShops > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-ink">{pendingShops} shop(s) awaiting verification</span>
                <Link to="/admin/verification" className="text-denim-500 font-medium hover:underline">
                  Review
                </Link>
              </div>
            )}
            {pendingPartners > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-ink">{pendingPartners} delivery partner(s) awaiting verification</span>
                <Link to="/admin/verification" className="text-denim-500 font-medium hover:underline">
                  Review
                </Link>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
