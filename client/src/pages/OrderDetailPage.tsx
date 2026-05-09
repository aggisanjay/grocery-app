import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeftIcon, MapPinIcon, PhoneIcon, KeyRoundIcon,
  ClockIcon, CheckIcon, TruckIcon, PackageIcon,
} from "lucide-react";
import { io as socketIO } from "socket.io-client";
import api from "../utils/api";
import type { Order } from "../types";
import Loading from "../components/Loading";

const ALL_STEPS = ["Placed", "Confirmed", "Assigned", "Packed", "Out for Delivery", "Delivered"] as const;
type StepKey = typeof ALL_STEPS[number];

const STEP_ICONS: Record<StepKey, React.ElementType> = {
  Placed: ClockIcon,
  Confirmed: CheckIcon,
  Assigned: TruckIcon,
  Packed: PackageIcon,
  "Out for Delivery": TruckIcon,
  Delivered: CheckIcon,
};

const STATUS_COLORS: Record<string, string> = {
  Placed: "bg-blue-50 text-blue-600 border-blue-200",
  Confirmed: "bg-purple-50 text-purple-600 border-purple-200",
  Assigned: "bg-yellow-50 text-yellow-600 border-yellow-200",
  Packed: "bg-orange-50 text-orange-600 border-orange-200",
  "Out for Delivery": "bg-orange-50 text-orange-600 border-orange-200",
  Delivered: "bg-green-50 text-green-600 border-green-200",
  Cancelled: "bg-red-50 text-red-600 border-red-200",
};

function LiveMap({ lat, lng, destLat, destLng, address }: { lat: number; lng: number; destLat?: number; destLng?: number; address?: string }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    import("leaflet").then((L) => {
      if (!mapRef.current || mapInstanceRef.current) return;
      
      const setupMap = (centerLat: number, centerLng: number) => {
        if (!mapRef.current || mapInstanceRef.current) return;
        const map = L.map(mapRef.current).setView([centerLat, centerLng], 14);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '© OpenStreetMap',
        }).addTo(map);

        const icon = L.divIcon({
          className: "",
          html: `<div style="width:32px;height:32px;background:#f97316;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        });
        
        if (lat && lng) {
          markerRef.current = L.marker([lat, lng], { icon }).addTo(map);
        }

        if (destLat && destLng) {
          const destIcon = L.divIcon({
            className: "",
            html: `<div style="width:24px;height:24px;background:#1b3022;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;background:white;border-radius:50%;"></div></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });
          L.marker([destLat, destLng], { icon: destIcon }).addTo(map).bindPopup("Delivery Address");
          if (!lat || !lng) map.setView([destLat, destLng], 15);
        }

        mapInstanceRef.current = map;
        setTimeout(() => map.invalidateSize(), 200);
      };

      if (!lat && !lng && !destLat && !destLng && address) {
        // Fallback: Try to find location from address text
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`)
          .then(res => res.json())
          .then(data => {
            if (data && data[0]) {
              setupMap(parseFloat(data[0].lat), parseFloat(data[0].lon));
            } else {
              setupMap(40.7128, -74.006);
            }
          })
          .catch(() => setupMap(40.7128, -74.006));
      } else {
        setupMap(lat || destLat || 40.7128, lng || destLng || -74.006);
      }
    });
    return () => {
      if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; }
    };
  }, []);

  useEffect(() => {
    if (mapInstanceRef.current) {
      if (lat && lng) {
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          // Create marker if it didn't exist
          import("leaflet").then((L) => {
            const icon = L.divIcon({
              className: "",
              html: `<div style="width:32px;height:32px;background:#f97316;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
              iconSize: [32, 32],
              iconAnchor: [16, 32],
            });
            markerRef.current = L.marker([lat, lng], { icon }).addTo(mapInstanceRef.current);
          });
        }
        mapInstanceRef.current.setView([lat, lng]);
      }
    }
  }, [lat, lng]);

  return <div ref={mapRef} className="w-full h-full z-0" />;
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [liveLocation, setLiveLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!id) return;
    api.get(`/orders/${id}`)
      .then((r) => {
        setOrder(r.data.order);
        if (r.data.order?.liveLocation) setLiveLocation(r.data.order.liveLocation);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const socket = socketIO(import.meta.env.VITE_SERVER_URL || window.location.origin, { path: "/socket.io" });
    socket.emit("join-order", id);
    socket.on("location-updated", (loc: { lat: number; lng: number }) => setLiveLocation(loc));
    socket.on("order-status-updated", ({ status }: { status: string }) => {
      setOrder((prev) => prev ? { ...prev, status } : prev);
    });
    return () => { socket.disconnect(); };
  }, [id]);

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-12"><Loading /></div>;
  if (!order) return <div className="text-center py-20 text-app-text-light">Order not found</div>;

  const oid = order.id || order._id || "";
  const currentStepIdx = ALL_STEPS.indexOf(order.status as StepKey);
  const statusClass = STATUS_COLORS[order.status] || "bg-gray-50 text-gray-600 border-gray-200";
  const completedSteps = new Set(
    Array.isArray(order.statusHistory)
      ? order.statusHistory.map((h: any) => h.status)
      : [order.status]
  );

  const defaultLat = 40.7128;
  const defaultLng = -74.006;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <Link to="/orders" className="text-sm text-app-text-light hover:text-app-green inline-flex items-center gap-1.5 mb-4">
        <ArrowLeftIcon className="size-4" /> Back to Orders
      </Link>

      {/* Header */}
      <div className="mt-4 flex items-start justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-app-green">Order #{oid.slice(-8).toUpperCase()}</h1>
          <p className="text-sm text-app-text-light mt-1">
            Placed on {new Date(order.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <span className={`text-sm font-medium px-3 py-1.5 rounded-full border ${statusClass}`}>
          {order.status}
        </span>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* Left column */}
        <div className="space-y-6">
          {/* OTP */}
          {(order.status === "Out for Delivery" || order.status === "Assigned") && order.deliveryOtp && (
            <div className="bg-app-green text-white rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/15 flex-center">
                  <KeyRoundIcon className="size-5" />
                </div>
                <div>
                  <div className="font-semibold">Delivery OTP</div>
                  <div className="text-xs text-white/70">Share this with your delivery partner</div>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                {order.deliveryOtp.split("").map((digit: string, i: number) => (
                  <div key={i} className="h-12 w-12 flex-center bg-white/10 rounded-md text-xl font-bold">
                    {digit}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Map */}
          <div className="bg-white border border-app-border rounded-2xl overflow-hidden">
            <div className="aspect-[2/1] relative">
              <LiveMap 
                lat={liveLocation?.lat || 0} 
                lng={liveLocation?.lng || 0} 
                destLat={order.shippingAddress?.lat}
                destLng={order.shippingAddress?.lng}
                address={`${order.shippingAddress?.address}, ${order.shippingAddress?.city}, ${order.shippingAddress?.state}`}
              />
              {liveLocation && (
                <p className="absolute bottom-2 right-3 text-[10px] text-app-text-light bg-white/80 px-1.5 py-0.5 rounded">
                  Live tracking • updated recently
                </p>
              )}
            </div>
          </div>

          {/* Delivery Progress */}
          <div className="bg-white border border-app-border rounded-2xl p-6">
            <h3 className="font-semibold text-app-green">Delivery Progress</h3>
            <ol className="mt-5 relative">
              {ALL_STEPS.map((step, idx) => {
                const Icon = STEP_ICONS[step];
                const done = completedSteps.has(step) || idx <= currentStepIdx;
                const event = Array.isArray(order.statusHistory)
                  ? order.statusHistory.find((h: any) => h.status === step)
                  : null;

                return (
                  <li key={step} className="flex gap-4 pb-6 relative last:pb-0">
                    {idx < ALL_STEPS.length - 1 && (
                      <span
                        className={`absolute left-[19px] top-10 bottom-0 w-px ${done && idx < currentStepIdx ? "bg-app-green" : "bg-app-border"}`}
                      />
                    )}
                    <div className={`w-10 h-10 rounded-full flex-center shrink-0 z-10 ${done ? "bg-app-green text-white" : "bg-app-cream text-app-text-light"}`}>
                      <Icon className="size-4" />
                    </div>
                    <div className={`pt-2 ${done ? "" : "opacity-50"}`}>
                      <div className="text-sm font-semibold text-app-green">{step}</div>
                      {event?.timestamp && (
                        <div className="text-xs text-app-text-light mt-0.5">
                          {new Date(event.timestamp).toLocaleDateString("en-US", {
                            month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
                          })}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Delivery Partner */}
          {order.deliveryPartner && (
            <div className="bg-white border border-app-border rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-app-green text-white flex-center font-semibold">
                  {order.deliveryPartner.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-sm text-app-green">{order.deliveryPartner.name}</div>
                  <div className="text-xs text-app-text-light">· Delivery Partner</div>
                </div>
              </div>
              {order.deliveryPartner.phone && (
                <a
                  href={`tel:${order.deliveryPartner.phone}`}
                  className="w-10 h-10 flex-center rounded-full bg-app-cream hover:bg-app-cream-dark transition"
                >
                  <PhoneIcon className="size-4 text-app-green" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Right aside */}
        <aside className="space-y-6">
          {/* Delivery Address */}
          <div className="bg-white border border-app-border rounded-2xl p-5">
            <h3 className="font-semibold text-app-green flex items-center gap-2">
              <MapPinIcon className="size-4 text-app-orange" /> Delivery Address
            </h3>
            <div className="mt-3 text-sm space-y-1">
              <div className="font-semibold text-app-green flex items-center justify-between">
                <span>{order.shippingAddress?.label || "Home"}</span>
                {order.shippingAddress?.phone && (
                  <span className="text-xs text-app-text-light font-normal">{order.shippingAddress.phone}</span>
                )}
              </div>
              <div className="text-app-text-light">{order.shippingAddress?.name || order.user?.name}</div>
              <div className="text-app-text-light">{order.shippingAddress?.address}</div>
              <div className="text-app-text-light">
                {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zip}
              </div>
            </div>
          </div>

          {/* Order Items + Summary */}
          <div className="bg-white border border-app-border rounded-2xl p-5">
            <h3 className="font-semibold text-app-green">Items ({order.items.length})</h3>
            <div className="mt-4 space-y-3">
              {order.items.map((item: any, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 flex-center bg-app-cream rounded-md shrink-0">
                    <img src={item.image} alt={item.name} className="max-h-9 object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-app-green truncate">{item.name}</div>
                    <div className="text-xs text-app-text-light">x{item.quantity}</div>
                  </div>
                  <span className="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-app-border space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-app-text-light">Subtotal</span>
                <span>${order.subtotal?.toFixed(2) || "0.00"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-app-text-light">Delivery</span>
                <span>
                  {(order.deliveryFee || 0) === 0
                    ? <span className="text-emerald-600">Free</span>
                    : `$${order.deliveryFee?.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-app-text-light">Tax</span>
                <span>${order.tax?.toFixed(2) || "0.00"}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-app-border text-app-green">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}