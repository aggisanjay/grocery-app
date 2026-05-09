import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLinkIcon } from "lucide-react";
import api from "../../utils/api";
import type { Order, DeliveryPartner } from "../../types";
import Loading from "../../components/Loading";

const STATUSES = ["All", "Placed", "Confirmed", "Assigned", "Packed", "Out for Delivery", "Delivered", "Cancelled"];

const STATUS_COLORS: Record<string, string> = {
  Placed: "bg-blue-100 text-blue-700",
  Confirmed: "bg-purple-100 text-purple-700",
  Assigned: "bg-yellow-100 text-yellow-700",
  Packed: "bg-orange-100 text-orange-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState("All");
  const [updating, setUpdating] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    const params = activeStatus !== "All" ? { status: activeStatus } : {};
    Promise.all([
      api.get("/admin/orders", { params }),
      api.get("/admin/delivery-partners"),
    ])
      .then(([oRes, pRes]) => {
        setOrders(oRes.data.orders || []);
        setPartners(pRes.data.partners || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [activeStatus]);

  const handleStatusUpdate = async (orderId: string, status: string, deliveryPartnerId?: string) => {
    setUpdating(orderId);
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status, deliveryPartnerId });
      setOrders((prev) => prev.map((o) =>
        (o.id || o._id) === orderId ? { ...o, status } : o
      ));
    } catch {
      alert("Failed to update status");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-xl font-bold text-app-green">Orders</h1>
        <p className="text-sm text-app-text-light">{orders.length} orders found</p>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setActiveStatus(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeStatus === s ? "bg-app-green text-white" : "bg-white border border-app-border text-app-text-light hover:text-app-green"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="bg-white rounded-2xl border border-app-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs font-semibold text-app-text-light uppercase bg-app-cream">
                  <th className="px-4 py-3 text-left">Order</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Total</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Delivery Partner</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {orders.map((order) => {
                  const oid = order.id || order._id || "";
                  const isUpdating = updating === oid;
                  return (
                    <tr key={oid} className="hover:bg-app-cream/50 transition-colors align-top">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-mono font-medium text-app-green">
                            #{oid.slice(-6).toUpperCase()}
                          </span>
                          <Link to={`/orders/${oid}`} className="text-app-text-light hover:text-app-orange">
                            <ExternalLinkIcon className="size-3.5" />
                          </Link>
                        </div>
                        <p className="text-xs text-app-text-light mt-0.5">{order.items.length} items</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium">{order.user?.name}</p>
                        <p className="text-xs text-app-text-light">{order.user?.email}</p>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold">${order.total.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-700"}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {order.deliveryPartner ? (
                          <p className="text-xs font-medium">{order.deliveryPartner.name}</p>
                        ) : (
                          <span className="text-xs text-app-text-light">Not assigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-app-text-light">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          disabled={isUpdating}
                          onChange={(e) => handleStatusUpdate(oid, e.target.value)}
                          className="text-xs border border-app-border rounded-lg px-2 py-1.5 bg-white focus:border-app-orange disabled:opacity-50"
                        >
                          {STATUSES.filter(s => s !== "All").map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                        {/* Assign partner if not assigned */}
                        {!order.deliveryPartnerId && order.status !== "Delivered" && order.status !== "Cancelled" && (
                          <select
                            onChange={(e) => e.target.value && handleStatusUpdate(oid, "Assigned", e.target.value)}
                            className="mt-1 text-xs border border-app-border rounded-lg px-2 py-1.5 bg-white focus:border-app-orange w-full"
                            defaultValue=""
                          >
                            <option value="">Assign Partner</option>
                            {partners.filter(p => p.isActive).map((p) => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {orders.length === 0 && (
              <div className="text-center py-12 text-app-text-light text-sm">No orders found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
