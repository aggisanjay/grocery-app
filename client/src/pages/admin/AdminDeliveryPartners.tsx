import { useEffect, useState } from "react";
import { PlusIcon, Trash2Icon, PencilIcon } from "lucide-react";
import api from "../../utils/api";
import type { DeliveryPartner } from "../../types";
import Loading from "../../components/Loading";

const EMPTY = { name: "", email: "", phone: "", password: "", vehicleType: "bike" };

export default function AdminDeliveryPartners() {
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    api.get("/admin/delivery-partners")
      .then((r) => setPartners(r.data.partners || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      if (editId) {
        await api.put(`/admin/delivery-partners/${editId}`, form);
      } else {
        await api.post("/admin/delivery-partners", form);
      }
      setShowForm(false);
      setForm(EMPTY);
      setEditId(null);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (p: DeliveryPartner) => {
    setForm({ name: p.name, email: p.email, phone: p.phone, password: "", vehicleType: p.vehicleType || "bike" });
    setEditId(p.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this delivery partner?")) return;
    try {
      await api.delete(`/admin/delivery-partners/${id}`);
      setPartners((prev) => prev.filter((p) => p.id !== id));
    } catch { alert("Failed to delete"); }
  };

  const handleToggleActive = async (p: DeliveryPartner) => {
    try {
      await api.put(`/admin/delivery-partners/${p.id}`, { ...p, isActive: !p.isActive });
      setPartners((prev) => prev.map((x) => x.id === p.id ? { ...x, isActive: !x.isActive } : x));
    } catch { alert("Failed to update"); }
  };

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-app-green">Delivery Partners</h1>
          <p className="text-sm text-app-text-light">{partners.length} partners total</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-app-orange text-white rounded-xl text-sm font-medium hover:bg-app-orange-dark"
        >
          <PlusIcon className="size-4" /> Add Partner
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-app-border p-6 max-w-lg">
          <h2 className="font-semibold text-app-green mb-4">{editId ? "Edit Partner" : "Add New Partner"}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <div className="text-red-600 text-sm bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</div>}
            {[
              { k: "name", label: "Name", type: "text", placeholder: "Rahul Kumar" },
              { k: "email", label: "Email", type: "email", placeholder: "rahul@example.com" },
              { k: "phone", label: "Phone", type: "tel", placeholder: "+91 98765 43210" },
              { k: "password", label: editId ? "New Password (leave blank to keep)" : "Password", type: "password", placeholder: "••••••••" },
            ].map(({ k, label, type, placeholder }) => (
              <div key={k}>
                <label className="block text-xs font-medium text-app-green mb-1">{label}</label>
                <input
                  type={type} value={form[k as keyof typeof form] as string} onChange={set(k)}
                  placeholder={placeholder} required={k !== "password" || !editId}
                  className="w-full px-3 py-2.5 text-sm border border-app-border rounded-xl bg-app-cream focus:border-app-orange"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-app-green mb-1">Vehicle Type</label>
              <select value={form.vehicleType} onChange={set("vehicleType")} className="w-full px-3 py-2.5 text-sm border border-app-border rounded-xl bg-app-cream">
                {["bike", "scooter", "car", "bicycle"].map((v) => <option key={v} className="capitalize">{v}</option>)}
              </select>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={submitting} className="px-5 py-2.5 bg-app-orange text-white text-sm rounded-xl hover:bg-app-orange-dark disabled:opacity-60">
                {submitting ? "Saving..." : (editId ? "Update" : "Add Partner")}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setError(""); }} className="px-5 py-2.5 border border-app-border text-sm rounded-xl hover:bg-app-cream">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? <Loading /> : (
        <div className="bg-white rounded-2xl border border-app-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-xs font-semibold text-app-text-light uppercase bg-app-cream">
                <th className="px-4 py-3 text-left">Partner</th>
                <th className="px-4 py-3 text-left">Phone</th>
                <th className="px-4 py-3 text-left">Vehicle</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border">
              {partners.map((p) => (
                <tr key={p.id} className="hover:bg-app-cream/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-app-green text-white flex-center text-sm font-semibold shrink-0">
                        {p.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{p.name}</p>
                        <p className="text-xs text-app-text-light">{p.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-app-text-light">{p.phone}</td>
                  <td className="px-4 py-3">
                    <span className="capitalize text-xs bg-app-cream px-2 py-1 rounded-full">{p.vehicleType || "bike"}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleActive(p)}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
                        p.isActive ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {p.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEdit(p)} className="p-1.5 text-app-text-light hover:text-app-green hover:bg-app-cream rounded-lg">
                        <PencilIcon className="size-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 text-app-text-light hover:text-red-500 hover:bg-red-50 rounded-lg">
                        <Trash2Icon className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {partners.length === 0 && (
            <div className="text-center py-12 text-sm text-app-text-light">No delivery partners yet</div>
          )}
        </div>
      )}
    </div>
  );
}
