import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarIcon, ChevronRightIcon, PackageOpenIcon } from "lucide-react";
import api from "../utils/api";
import type { Order } from "../types";
import Loading from "../components/Loading";

const TABS = ["All Orders", "Placed", "Out for Delivery", "Delivered"];

const STATUS_COLORS: Record<string, string> = {
  Placed: "bg-blue-50 text-blue-600 border-blue-200",
  Confirmed: "bg-purple-50 text-purple-600 border-purple-200",
  Assigned: "bg-yellow-50 text-yellow-600 border-yellow-200",
  Packed: "bg-orange-50 text-orange-600 border-orange-200",
  "Out for Delivery": "bg-orange-50 text-orange-600 border-orange-200",
  Delivered: "bg-green-50 text-green-600 border-green-200",
  Cancelled: "bg-red-50 text-red-600 border-red-200",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All Orders");

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (activeTab !== "All Orders") params.status = activeTab;

    api.get("/orders/my", { params })
      .then((r) => setOrders(r.data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [activeTab]);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-app-green mb-6">My Orders</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab
                ? "bg-app-green text-white"
                : "bg-white border border-app-border text-app-text-light hover:text-app-green"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <Loading />
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-app-border p-16 text-center">
          <PackageOpenIcon className="size-16 mx-auto mb-4 text-app-text-light opacity-20" />
          <p className="font-semibold text-app-green text-lg">No orders yet</p>
          <p className="text-app-text-light text-sm mt-2">Start shopping to see your orders here</p>
          <Link
            to="/products"
            className="inline-block mt-4 px-6 py-2.5 bg-app-orange text-white rounded-full text-sm font-medium hover:bg-app-orange-dark"
          >
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const oid = order.id || order._id || "";
            const statusClass = STATUS_COLORS[order.status] || "bg-gray-50 text-gray-600 border-gray-200";

            return (
              <Link
                key={oid}
                to={`/orders/${oid}`}
                className="block bg-white rounded-xl border border-app-border p-5 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-app-green text-sm">
                      Order #{oid.slice(-8).toUpperCase()}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-app-text-light mt-0.5">
                      <CalendarIcon className="size-3" />
                      {formatDate(order.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusClass}`}>
                      {order.status}
                    </span>
                    <ChevronRightIcon className="size-4 text-app-text-light" />
                  </div>
                </div>

                {/* Item thumbnails */}
                <div className="flex gap-2 mb-3">
                  {order.items.slice(0, 4).map((item, i) => (
                    <div key={i} className="w-14 h-14 bg-app-cream rounded-xl overflow-hidden flex-center border border-app-border">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain p-1.5" />
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="w-14 h-14 bg-app-cream rounded-xl flex-center text-xs text-app-text-light border border-app-border">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center border-t border-app-border pt-3">
                  <span className="text-xs text-app-text-light">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</span>
                  <span className="font-semibold text-app-green">${order.total.toFixed(2)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
