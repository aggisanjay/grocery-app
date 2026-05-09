import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MapPinIcon, PhoneIcon, LogOutIcon, NavigationIcon, CheckCircleIcon, TruckIcon } from "lucide-react";
import { io as socketIO } from "socket.io-client";
import api from "../../utils/api";
import type { Order, DeliveryPartner } from "../../types";
import Loading from "../../components/Loading";

const STATUS_COLORS: Record<string, string> = {
  Assigned: "bg-yellow-100 text-yellow-700",
  Packed: "bg-orange-100 text-orange-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
};

const NEXT_STATUS: Record<string, string> = {
  Assigned: "Packed",
  Packed: "Out for Delivery",
  "Out for Delivery": "Delivered",
};

export default function DeliveryDashboard() {
  const navigate = useNavigate();
  const [partner, setPartner] = useState<DeliveryPartner | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");
  const [updating, setUpdating] = useState<string | null>(null);
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const socketRef = useRef<any>(null);
  const watchIdRef = useRef<number | null>(null);

  // Use delivery-specific token
  const deliveryApi = {
    get: (url: string) => api.get(url, { headers: { Authorization: `Bearer ${localStorage.getItem("delivery_token")}` } }),
    put: (url: string, data: any) => api.put(url, data, { headers: { Authorization: `Bearer ${localStorage.getItem("delivery_token")}` } }),
  };

  useEffect(() => {
    const saved = localStorage.getItem("delivery_partner");
    if (!saved) { navigate("/delivery"); return; }
    setPartner(JSON.parse(saved));

    deliveryApi.get(`/delivery/orders?tab=${activeTab}`)
      .then((r) => setOrders(r.data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeTab]);

  // Start sharing location for an order
  const startTracking = (orderId: string) => {
    if (trackingOrderId === orderId) {
      // Stop tracking
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      socketRef.current?.disconnect();
      setTrackingOrderId(null);
      return;
    }

    setTrackingOrderId(orderId);

    // Socket connection
    const socket = socketIO(import.meta.env.VITE_SERVER_URL || window.location.origin, { path: "/socket.io" });
    socketRef.current = socket;
    socket.emit("join-order", orderId);

    // Watch GPS
    if (navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          socket.emit("location-update", { orderId, lat, lng });
          deliveryApi.put(`/delivery/orders/${orderId}/location`, { lat, lng }).catch(() => {});
        },
        () => {
          // Fallback: simulate location
          const lat = 40.7128 + (Math.random() - 0.5) * 0.01;
          const lng = -74.006 + (Math.random() - 0.5) * 0.01;
          socket.emit("location-update", { orderId, lat, lng });
          deliveryApi.put(`/delivery/orders/${orderId}/location`, { lat, lng }).catch(() => {});
        },
        { enableHighAccuracy: true, maximumAge: 5000 }
      );
    }
  };

  const handleUpdateStatus = async (orderId: string, status: string, otp?: string) => {
    setUpdating(orderId);
    try {
      await deliveryApi.put(`/delivery/orders/${orderId}/status`, { status, otp });
      setOrders((prev) => prev.map((o) =>
        (o.id || o._id) === orderId ? { ...o, status } : o
      ));
      if (status === "Delivered") {
        stopTracking();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status");
    } finally {
      setUpdating(null);
    }
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    socketRef.current?.disconnect();
    setTrackingOrderId(null);
  };

  useEffect(() => () => stopTracking(), []);

  const handleLogout = () => {
    stopTracking();
    localStorage.removeItem("delivery_token");
    localStorage.removeItem("delivery_partner");
    navigate("/delivery");
  };

  if (!partner) return null;

  const activeOrders = orders.filter((o) => ["Assigned", "Packed", "Out for Delivery"].includes(o.status));
  const completedOrders = orders.filter((o) => ["Delivered", "Cancelled"].includes(o.status));
  const displayOrders = activeTab === "active" ? activeOrders : completedOrders;

  return (
    <div className="min-h-screen bg-app-cream">
      {/* Header */}
      <header className="bg-app-green text-white px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex-center font-bold text-lg">
              {partner.name.charAt(0)}
            </div>
            <div>
              <p className="font-semibold">{partner.name}</p>
              <div className="flex items-center gap-1.5 text-xs text-white/70">
                <TruckIcon className="size-3.5" />
                {partner.vehicleType || "Delivery Partner"}
              </div>
            </div>
          </div>
          <button onClick={handleLogout} className="p-2 rounded-full hover:bg-white/10 transition-colors">
            <LogOutIcon className="size-5" />
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white rounded-2xl p-4 text-center border border-app-border">
            <p className="text-2xl font-bold text-app-green">{activeOrders.length}</p>
            <p className="text-xs text-app-text-light mt-0.5">Active</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center border border-app-border">
            <p className="text-2xl font-bold text-green-600">{completedOrders.length}</p>
            <p className="text-xs text-app-text-light mt-0.5">Delivered</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center border border-app-border">
            <p className="text-2xl font-bold text-app-orange">{orders.length}</p>
            <p className="text-xs text-app-text-light mt-0.5">Total</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {(["active", "completed"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-full text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? "bg-app-green text-white" : "bg-white border border-app-border text-app-text-light hover:text-app-green"
              }`}
            >
              {tab} ({tab === "active" ? activeOrders.length : completedOrders.length})
            </button>
          ))}
        </div>

        {loading ? (
          <Loading />
        ) : displayOrders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-app-border">
            <TruckIcon className="size-12 mx-auto text-app-border mb-3" />
            <p className="font-medium text-app-text-light">No {activeTab} orders</p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayOrders.map((order) => {
              const oid = order.id || order._id || "";
              const isTracking = trackingOrderId === oid;
              const nextStatus = NEXT_STATUS[order.status];
              const isUpdating = updating === oid;

              return (
                <div key={oid} className="bg-white rounded-2xl border border-app-border overflow-hidden">
                  {/* Card Header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b border-app-border">
                    <div>
                      <p className="font-semibold text-app-green text-sm">#{oid.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-app-text-light">
                        {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} items
                      </p>
                    </div>
                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-700"}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="p-5 space-y-4">
                    {/* Items */}
                    <div className="flex gap-2">
                      {order.items.slice(0, 3).map((item, i) => (
                        <div key={i} className="w-12 h-12 bg-app-cream rounded-xl flex-center border border-app-border overflow-hidden">
                          <img src={item.image} alt={item.name} className="w-full h-full object-contain p-1" />
                        </div>
                      ))}
                    </div>

                    {/* Delivery Address */}
                    <div className="flex items-start gap-2">
                      <MapPinIcon className="size-4 text-app-orange mt-0.5 shrink-0" />
                      <div className="text-sm">
                        <p className="font-medium text-app-green">{order.shippingAddress?.address}</p>
                        <p className="text-xs text-app-text-light">
                          {order.shippingAddress?.city}, {order.shippingAddress?.state}
                        </p>
                      </div>
                    </div>

                    {/* Customer */}
                    <div className="flex items-center justify-between bg-app-cream rounded-xl p-3">
                      <div>
                        <p className="text-sm font-medium text-app-green">{order.user?.name}</p>
                        <p className="text-xs text-app-text-light">{order.user?.phone || order.user?.email}</p>
                      </div>
                      {order.user?.phone && (
                        <a href={`tel:${order.user.phone}`} className="p-2 rounded-full bg-white border border-app-border hover:bg-app-cream">
                          <PhoneIcon className="size-4 text-app-green" />
                        </a>
                      )}
                    </div>

                    {/* OTP Entry for Delivered */}
                    {order.status === "Out for Delivery" && (
                      <div>
                        <label className="block text-xs font-medium text-app-green mb-1.5">Enter delivery OTP from customer</label>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="6-digit OTP"
                          value={otpInputs[oid] || ""}
                          onChange={(e) => setOtpInputs((prev) => ({ ...prev, [oid]: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-app-border rounded-xl text-sm text-center tracking-widest font-mono bg-app-cream focus:border-app-orange"
                        />
                      </div>
                    )}

                    {/* Total */}
                    <div className="flex justify-between text-sm font-semibold border-t border-app-border pt-3">
                      <span className="text-app-text-light">Order Total</span>
                      <span className="text-app-green">${order.total.toFixed(2)}</span>
                    </div>

                    {/* Action Buttons */}
                    {activeTab === "active" && (
                      <div className="flex gap-2 pt-1">
                        {/* Location tracking */}
                        {order.status === "Out for Delivery" && (
                          <button
                            onClick={() => startTracking(oid)}
                            className={`flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                              isTracking
                                ? "bg-red-500 text-white hover:bg-red-600"
                                : "bg-app-cream border border-app-border text-app-green hover:bg-app-cream-dark"
                            }`}
                          >
                            <NavigationIcon className={`size-4 ${isTracking ? "animate-pulse" : ""}`} />
                            {isTracking ? "Stop GPS" : "Share Location"}
                          </button>
                        )}

                        {/* Next status button */}
                        {nextStatus && (
                          <button
                            onClick={() => handleUpdateStatus(oid, nextStatus, nextStatus === "Delivered" ? otpInputs[oid] : undefined)}
                            disabled={isUpdating || (nextStatus === "Delivered" && (!otpInputs[oid] || otpInputs[oid].length !== 6))}
                            className="flex-1 py-2.5 bg-app-orange text-white rounded-xl text-sm font-medium hover:bg-app-orange-dark disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                          >
                            {isUpdating ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <CheckCircleIcon className="size-4" />
                            )}
                            {nextStatus === "Delivered" ? "Confirm Delivery" : `Mark as ${nextStatus}`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
