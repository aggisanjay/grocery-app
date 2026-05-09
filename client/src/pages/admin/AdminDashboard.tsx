import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBagIcon, UsersIcon, PackageIcon, AlertTriangleIcon, ArrowRightIcon } from "lucide-react";
import api from "../../utils/api";
import type { Order } from "../../types";
import Loading from "../../components/Loading";

const STATUS_COLORS: Record<string, string> = {
  Placed: "bg-blue-100 text-blue-700",
  Confirmed: "bg-purple-100 text-purple-700",
  Assigned: "bg-yellow-100 text-yellow-700",
  Packed: "bg-orange-100 text-orange-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

interface DashboardStats {
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  outOfStock: number;
  totalPartners: number;
  recentOrders: Order[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/dashboard")
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const STAT_CARDS = [
    {
      value: stats?.totalOrders || 0,
      label: "Total Orders",
      icon: ShoppingBagIcon,
      iconBg: "bg-orange-100",
      iconColor: "text-app-orange",
    },
    {
      value: stats?.totalUsers || 0,
      label: "Total Users",
      icon: UsersIcon,
      iconBg: "bg-orange-100",
      iconColor: "text-app-orange",
    },
    {
      value: stats?.totalProducts || 0,
      label: "Total Products",
      icon: PackageIcon,
      iconBg: "bg-orange-100",
      iconColor: "text-app-orange",
    },
    {
      value: stats?.outOfStock || 0,
      label: "Out of Stock",
      icon: AlertTriangleIcon,
      iconBg: "bg-orange-100",
      iconColor: "text-app-orange",
    },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ value, label, icon: Icon, iconBg, iconColor }) => (
          <div key={label} className="bg-white rounded-2xl border border-app-border p-5 flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-app-green">{value}</p>
              <p className="text-sm text-app-text-light mt-0.5">{label}</p>
            </div>
            <div className={`w-12 h-12 rounded-full ${iconBg} flex-center shrink-0`}>
              <Icon className={`size-5 ${iconColor}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-app-border overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-app-border">
          <h2 className="font-semibold text-app-green">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm text-app-orange hover:text-app-orange-dark flex items-center gap-1">
            View All <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs font-semibold text-app-text-light uppercase tracking-wider bg-app-cream">
                <th className="px-6 py-3 text-left">Order ID</th>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Items</th>
                <th className="px-6 py-3 text-left">Total</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border">
              {(stats?.recentOrders || []).map((order) => {
                const oid = order.id || order._id || "";
                const statusClass = STATUS_COLORS[order.status] || "bg-gray-100 text-gray-700";
                return (
                  <tr key={oid} className="hover:bg-app-cream/50 transition-colors">
                    <td className="px-6 py-4">
                      <Link to={`/orders/${oid}`} className="text-sm font-mono font-medium text-app-green hover:text-app-orange">
                        #{oid.slice(-6).toUpperCase()}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium">{order.user?.name}</p>
                      <p className="text-xs text-app-text-light">{order.user?.email}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-app-text-light">{order.items.length} items</td>
                    <td className="px-6 py-4 text-sm font-semibold">${order.total.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusClass}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-app-text-light">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {(stats?.recentOrders?.length || 0) === 0 && (
            <div className="text-center py-10 text-app-text-light text-sm">No orders yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
