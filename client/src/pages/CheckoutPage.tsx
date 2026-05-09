import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  PlusIcon, MapPinIcon, CreditCardIcon, CheckCircleIcon,
  ShoppingCartIcon, BanknoteIcon, SmartphoneIcon, ShieldCheckIcon,
  NavigationIcon, LocateIcon
} from "lucide-react";
import api from "../utils/api";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import type { Address } from "../types";

const TAX_RATE = 0.08;

function MapPicker({ lat, lng, onChange }: { lat?: number; lng?: number; onChange: (lat: number, lng: number) => void }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    import("leaflet").then((L) => {
      if (!mapRef.current || mapInstanceRef.current) return;
      const initialLat = lat || 40.7128;
      const initialLng = lng || -74.006;
      
      const map = L.map(mapRef.current).setView([initialLat, initialLng], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© OpenStreetMap',
      }).addTo(map);

      const icon = L.divIcon({
        className: "",
        html: `<div style="width:32px;height:32px;background:#f97316;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      markerRef.current = L.marker([initialLat, initialLng], { icon, draggable: true }).addTo(map);
      
      markerRef.current.on('dragend', () => {
        const position = markerRef.current.getLatLng();
        onChange(position.lat, position.lng);
      });

      map.on('click', (e: any) => {
        const { lat, lng } = e.latlng;
        markerRef.current.setLatLng([lat, lng]);
        onChange(lat, lng);
      });

      mapInstanceRef.current = map;
      
      // Try to get live location to center map if no lat/lng provided
      if (!lat || !lng) {
        navigator.geolocation.getCurrentPosition((pos) => {
          const { latitude, longitude } = pos.coords;
          map.setView([latitude, longitude], 15);
          markerRef.current.setLatLng([latitude, longitude]);
          onChange(latitude, longitude);
        }, () => {});
      }

      // Fix for hidden containers
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
    });
    return () => {
      if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; }
    };
  }, []);

  useEffect(() => {
    if (mapInstanceRef.current && lat !== undefined && lng !== undefined) {
      if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
      mapInstanceRef.current.setView([lat, lng], 15);
    }
  }, [lat, lng]);

  return <div ref={mapRef} className="w-full h-48 rounded-xl border border-app-border z-0" />;
}

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ 
    label: "Home", address: "", city: "", state: "", zip: "", 
    lat: undefined as number | undefined, lng: undefined as number | undefined 
  });
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useLiveLocation, setUseLiveLocation] = useState(false);
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number } | null>(null);

  const deliveryFee = cartTotal >= 20 ? 0 : 5;
  const tax = parseFloat((cartTotal * TAX_RATE).toFixed(2));
  const total = cartTotal + deliveryFee + tax;

  useEffect(() => {
    api.get("/addresses")
      .then((r) => {
        const addrs: Address[] = r.data.addresses || [];
        setAddresses(addrs);
        setSelectedAddress(addrs.find((a) => a.isDefault) || addrs[0] || null);
      })
      .catch(() => setShowAddAddress(true));
  }, []);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/addresses", { 
        ...newAddress, 
        lat: Number(newAddress.lat) || 0,
        lng: Number(newAddress.lng) || 0,
        isDefault: addresses.length === 0 
      });
      const updated = [...addresses, data.address];
      setAddresses(updated);
      setSelectedAddress(data.address);
      setShowAddAddress(false);
      setNewAddress({ label: "Home", address: "", city: "", state: "", zip: "", lat: undefined, lng: undefined });
      toast.success("Address saved!");
    } catch {
      setError("Failed to save address. Please make sure all fields are filled.");
    }
  };

  const geocodeAddress = async () => {
    if (!newAddress.address || newAddress.address.length < 5) return;
    try {
      const q = `${newAddress.address}, ${newAddress.city}, ${newAddress.state} ${newAddress.zip}`;
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`);
      const data = await res.json();
      if (data && data[0]) {
        setNewAddress(p => ({ ...p, lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }));
      }
    } catch (e) {
      console.error("Geocoding failed", e);
    }
  };

  const getLiveLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported");
      return;
    }
    setError("");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      setNewAddress(p => ({ ...p, lat: latitude, lng: longitude }));
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        if (data.address) {
          setNewAddress(p => ({
            ...p,
            address: data.display_name,
            city: data.address.city || data.address.town || data.address.village || "",
            state: data.address.state || "",
            zip: data.address.postcode || "",
          }));
        }
      } catch (e) {
        console.error("Geocoding error", e);
      }
    }, (err) => {
      setError("Location permission denied or unavailable. Please enter address manually.");
      console.error(err);
    }, { enableHighAccuracy: true });
  };

  const toggleLiveCheckout = () => {
    if (!useLiveLocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLiveCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setUseLiveLocation(true);
          setLoading(false);
        },
        (err) => {
          setLoading(false);
          setError("Could not get your live location. Please select an address manually.");
          console.error(err);
        },
        { enableHighAccuracy: true }
      );
    } else {
      setUseLiveLocation(false);
      setLiveCoords(null);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { setError("Please select a delivery address"); return; }
    if (cart.length === 0) { setError("Cart is empty"); return; }

    setLoading(true);
    setError("");
    try {
      const items = cart.map((i) => ({
        product: i.product.id || i.product._id,
        name: i.product.name,
        image: i.product.image,
        price: i.product.price,
        quantity: i.quantity,
        unit: i.product.unit || "piece",
      }));

      const { data } = await api.post("/orders", {
        items,
        shippingAddress: {
          ...selectedAddress,
          name: user?.name,
          phone: user?.phone,
          lat: useLiveLocation ? liveCoords?.lat : selectedAddress.lat,
          lng: useLiveLocation ? liveCoords?.lng : selectedAddress.lng,
        },
        paymentMethod,
        subtotal: cartTotal,
        deliveryFee,
        tax,
        total,
      });

      clearCart();
      toast.success("Order placed successfully!");
      navigate(`/orders/${data.order.id || data.order._id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShoppingCartIcon className="size-12 mx-auto mb-4 text-app-text-light opacity-20" />
        <p className="text-xl font-bold text-app-green">Your cart is empty</p>
        <button onClick={() => navigate("/products")} className="mt-4 px-6 py-2.5 bg-app-orange text-white rounded-full font-medium hover:bg-app-orange-dark">
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-app-green mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Left */}
        <div className="lg:col-span-3 space-y-6">
          {/* Delivery Address */}
          <div className="bg-white rounded-2xl border border-app-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPinIcon className="size-5 text-app-orange" />
                <h2 className="font-semibold text-app-green">Delivery Address</h2>
              </div>
              <button
                onClick={() => setShowAddAddress(!showAddAddress)}
                className="text-xs text-app-orange hover:text-app-orange-dark flex items-center gap-1"
              >
                <PlusIcon className="size-3.5" /> Add New
              </button>
            </div>

            {addresses.length === 0 && !showAddAddress && (
              <p className="text-sm text-app-text-light">No addresses saved. Add one below.</p>
            )}

            <div className="space-y-3">
              {addresses.map((addr) => {
                const aid = addr.id || addr._id || "";
                return (
                  <label key={aid} className={`flex gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    selectedAddress?.id === aid || selectedAddress?._id === aid
                      ? "border-app-orange bg-orange-50"
                      : "border-app-border hover:border-app-orange/50"
                  }`}>
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddress?.id === aid || selectedAddress?._id === aid}
                      onChange={() => setSelectedAddress(addr)}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="font-medium text-sm text-app-green">{addr.label}</p>
                      <p className="text-xs text-app-text-light">{addr.address}</p>
                      <p className="text-xs text-app-text-light">{addr.city}, {addr.state} {addr.zip}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            {showAddAddress && (
              <form onSubmit={handleAddAddress} className="mt-4 space-y-4 border-t border-app-border pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-app-green">Add New Address</h3>
                  <button
                    type="button"
                    onClick={getLiveLocation}
                    className="text-xs text-app-green bg-app-cream px-2 py-1 rounded-md flex items-center gap-1 hover:bg-app-cream-dark"
                  >
                    <LocateIcon className="size-3" /> Use Live Location
                  </button>
                </div>

                <MapPicker 
                  lat={newAddress.lat} 
                  lng={newAddress.lng} 
                  onChange={(lat, lng) => setNewAddress(p => ({ ...p, lat, lng }))} 
                />

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <select
                      value={newAddress.label}
                      onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-app-border rounded-lg bg-app-cream"
                    >
                      {["Home", "Work", "Other"].map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <input
                      placeholder="Street Address"
                      required
                      value={newAddress.address}
                      onChange={(e) => setNewAddress((p) => ({ ...p, address: e.target.value }))}
                      onBlur={geocodeAddress}
                      className="w-full px-3 py-2 text-sm border border-app-border rounded-lg"
                    />
                  </div>
                  <input
                    placeholder="City"
                    required
                    value={newAddress.city}
                    onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                    className="px-3 py-2 text-sm border border-app-border rounded-lg"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="State"
                      required
                      value={newAddress.state}
                      onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
                      className="px-3 py-2 text-sm border border-app-border rounded-lg"
                    />
                    <input
                      placeholder="ZIP"
                      required
                      value={newAddress.zip}
                      onChange={(e) => setNewAddress((p) => ({ ...p, zip: e.target.value }))}
                      className="px-3 py-2 text-sm border border-app-border rounded-lg"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 bg-app-green text-white text-sm rounded-lg hover:bg-app-green-light">
                    Save Address
                  </button>
                  <button type="button" onClick={() => setShowAddAddress(false)} className="px-4 py-2 border border-app-border text-sm rounded-lg hover:bg-app-cream">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-app-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCardIcon className="size-5 text-app-orange" />
              <h2 className="font-semibold text-app-green">Payment Method</h2>
            </div>
            <div className="space-y-2">
              {[
                { value: "card", label: "Credit / Debit Card", icon: <CreditCardIcon className="size-4" /> },
                { value: "cash", label: "Cash on Delivery", icon: <BanknoteIcon className="size-4" /> },
                { value: "upi", label: "UPI / Digital Wallet", icon: <SmartphoneIcon className="size-4" /> },
              ].map(({ value, label, icon }) => (
                <label key={value} className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === value ? "border-app-orange bg-orange-50" : "border-app-border hover:border-app-orange/50"
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={paymentMethod === value}
                    onChange={() => setPaymentMethod(value)}
                  />
                  <span className="text-app-orange">{icon}</span>
                  <span className="text-sm font-medium">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Items review */}
          <div className="bg-white rounded-2xl border border-app-border p-6">
            <h2 className="font-semibold text-app-green mb-4">Order Items ({cart.length})</h2>
            <div className="space-y-3">
              {cart.map((item) => {
                const id = item.product.id || item.product._id || "";
                return (
                  <div key={id} className="flex items-center gap-3">
                    <img src={item.product.image} alt={item.product.name} className="w-12 h-12 rounded-xl bg-app-cream object-contain p-1.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.product.name}</p>
                      <p className="text-xs text-app-text-light">{item.product.unit} × {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold">${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right - Order Summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-app-border p-6 sticky top-24">
            <h2 className="font-semibold text-app-green mb-5">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-app-text-light">
                <span>Subtotal ({cart.length} items)</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-app-text-light">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? <span className="text-green-600 font-medium">Free</span> : `$${deliveryFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-app-text-light">
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-app-green text-base border-t border-app-border pt-3 mt-1">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <label className="mt-6 flex items-start gap-3 p-3 bg-orange-50 border border-orange-100 rounded-xl cursor-pointer">
              <input 
                type="checkbox" 
                checked={useLiveLocation} 
                onChange={toggleLiveCheckout}
                className="mt-1"
              />
              <div>
                <p className="text-sm font-semibold text-app-orange">Use my current live location</p>
                <p className="text-[11px] text-app-text-light leading-tight">
                  Prefer your real-time GPS coordinates for even more accurate delivery.
                </p>
              </div>
            </label>

            {deliveryFee > 0 && (
              <p className="text-xs text-center text-app-text-light mt-3 bg-app-cream rounded-lg p-2">
                Add ${(20 - cartTotal).toFixed(2)} more for free delivery!
              </p>
            )}

            {error && (
              <div className="mt-3 bg-red-50 border border-red-200 text-red-600 text-xs px-3 py-2 rounded-lg">{error}</div>
            )}

            <button
              onClick={handlePlaceOrder}
              disabled={loading || !selectedAddress}
              className="w-full mt-5 py-3.5 bg-app-orange text-white font-semibold rounded-xl hover:bg-app-orange-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Placing order...</>
              ) : (
                <><CheckCircleIcon className="size-4" /> Place Order · ${total.toFixed(2)}</>
              )}
            </button>

            <p className="text-xs text-center text-app-text-light mt-4 flex items-center justify-center gap-1.5">
              <ShieldCheckIcon className="size-3.5" /> Secure checkout. Your data is protected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
