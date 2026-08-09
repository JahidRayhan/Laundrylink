import { useEffect, useState } from "react";
import { orderApi } from "../../api/resources";
import { Order, OrderStatus } from "../../types";
import { Card } from "../../components/Cards";
import Badge from "../../components/Badge";
import StatusStepper from "../../components/StatusStepper";

// Mirrors the backend's SHOP_ALLOWED_TRANSITIONS map so the UI only ever
// offers actions the API will actually accept.
const NEXT_ACTION: Partial<Record<OrderStatus, { label: string; to: OrderStatus }>> = {
  Pending: { label: "Accept order", to: "Shop Accepted" },
  "Picked Up": { label: "Start processing", to: "Processing" },
  Processing: { label: "Mark ready for delivery", to: "Ready for Delivery" },
};

const badgeTone = (status: OrderStatus) => {
  if (status === "Completed") return "success" as const;
  if (["Cancelled", "Rejected", "Disputed"].includes(status)) return "danger" as const;
  if (status === "Pending") return "warning" as const;
  return "denim" as const;
};

export default function ShopOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("active");

  const load = async () => {
    setLoading(true);
    const res = await orderApi.getShopOrders();
    setOrders(res.data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdvance = async (order: Order, to: OrderStatus) => {
    setBusyId(order._id);
    try {
      await orderApi.updateStatus(order._id, to);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (order: Order) => {
    if (!confirm("Reject this order?")) return;
    setBusyId(order._id);
    try {
      await orderApi.updateStatus(order._id, "Rejected");
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const filtered = orders.filter((o) => {
    if (filter === "all") return true;
    if (filter === "completed") return o.orderStatus === "Completed";
    return !["Completed", "Cancelled", "Rejected"].includes(o.orderStatus);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Orders</h1>
          <p className="text-sm text-ink-soft mt-1">Accept incoming orders and track them through to delivery.</p>
        </div>
        <div className="flex gap-1 bg-ink/5 p-1 rounded-card">
          {(["active", "completed", "all"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-card capitalize transition-colors ${
                filter === f ? "bg-surface text-ink shadow-sm" : "text-ink-soft"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-ink-soft">Loading...</div>
      ) : filtered.length === 0 ? (
        <Card>
          <div className="text-sm text-ink-soft text-center py-8">No orders in this view.</div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const action = NEXT_ACTION[order.orderStatus];
            const canReject = order.orderStatus === "Pending";

            return (
              <Card key={order._id}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-mono text-sm text-ink-soft">
                      #{order._id.slice(-6).toUpperCase()}
                    </div>
                    <div className="text-sm text-ink-soft mt-0.5">
                      {order.items.map((i) => `${i.serviceName} ×${i.quantity}`).join(", ")}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge label={order.orderStatus} tone={badgeTone(order.orderStatus)} />
                    <div className="font-mono text-sm text-ink mt-1.5">৳{order.grandTotal}</div>
                  </div>
                </div>

                <StatusStepper status={order.orderStatus} />

                <div className="flex items-center justify-between mt-2 pt-3 border-t border-line">
                  <div className="text-xs text-ink-soft">
                    Pickup: {order.pickupAddress} → Delivery: {order.deliveryAddress}
                  </div>
                  <div className="flex gap-2">
                    {canReject && (
                      <button
                        onClick={() => handleReject(order)}
                        disabled={busyId === order._id}
                        className="text-xs font-medium text-danger hover:underline disabled:opacity-50"
                      >
                        Reject
                      </button>
                    )}
                    {action && (
                      <button
                        onClick={() => handleAdvance(order, action.to)}
                        disabled={busyId === order._id}
                        className="bg-denim-500 hover:bg-denim-600 text-white text-xs font-medium px-3 py-1.5 rounded-card transition-colors disabled:opacity-60"
                      >
                        {busyId === order._id ? "Updating..." : action.label}
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
