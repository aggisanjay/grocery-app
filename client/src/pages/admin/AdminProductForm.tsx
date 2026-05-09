import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, ImageIcon } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";

const CATEGORIES = [
  "fruits-vegetables", "personal-care", "pantry-staples", "bakery",
  "beverages", "meat-seafood", "snacks", "frozen-foods", "baby-care", "dairy-eggs",
];

interface ProductForm {
  name: string; description: string; price: string; originalPrice: string;
  image: string; category: string; unit: string; stock: string; isOrganic: boolean;
}

const EMPTY: ProductForm = {
  name: "", description: "", price: "", originalPrice: "",
  image: "", category: "fruits-vegetables", unit: "", stock: "100", isOrganic: false,
};

export default function AdminProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductForm>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/admin/products`).then((r) => {
      const p = (r.data.products || []).find((p: any) => (p.id || p._id) === id);
      if (p) {
        setForm({
          name: p.name, description: p.description || "",
          price: String(p.price), originalPrice: String(p.originalPrice || ""),
          image: p.image, category: p.category, unit: p.unit || "",
          stock: String(p.stock || 0), isOrganic: p.isOrganic || false,
        });
      }
    });
  }, [id]);

  const set = (k: keyof ProductForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = { ...form, price: parseFloat(form.price), originalPrice: parseFloat(form.originalPrice) || 0, stock: parseInt(form.stock) || 0 };
      if (isEdit) {
        await api.put(`/admin/products/${id}`, payload);
      } else {
        await api.post("/admin/products", payload);
      }
      toast.success(isEdit ? "Product updated successfully" : "Product added successfully");
      navigate("/admin/products");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-app-text-light hover:text-app-green mb-5">
        <ArrowLeftIcon className="size-4" /> Back
      </button>

      <div className="bg-white rounded-2xl border border-app-border p-6 max-w-2xl">
        <h1 className="text-xl font-bold text-app-green mb-6">{isEdit ? "Edit Product" : "Add New Product"}</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>
          )}

          {/* Product Image URL */}
          <div>
            <label className="block text-sm font-medium text-app-green mb-1.5">Product Image URL</label>
            <div className="flex gap-3">
              {form.image && (
                <div className="w-16 h-16 bg-app-cream rounded-xl border border-app-border flex-center overflow-hidden shrink-0">
                  <img src={form.image} alt="preview" className="w-full h-full object-contain p-1" />
                </div>
              )}
              <div className="flex-1 relative">
                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-app-text-light" />
                <input
                  type="url"
                  value={form.image}
                  onChange={set("image")}
                  placeholder="https://example.com/image.png"
                  required
                  className="w-full pl-9 pr-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-app-green mb-1.5">Product Name</label>
            <input
              value={form.name} onChange={set("name")}
              placeholder="e.g., Organic Apples 1kg"
              required
              className="w-full px-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-app-green mb-1.5">Description</label>
            <textarea
              value={form.description} onChange={set("description")}
              placeholder="Short product description..."
              rows={2}
              className="w-full px-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20 resize-none"
            />
          </div>

          {/* Category + Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-app-green mb-1.5">Category</label>
              <select value={form.category} onChange={set("category")} className="w-full px-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange capitalize">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-app-green mb-1.5">Unit (e.g., 1kg, 500g)</label>
              <input
                value={form.unit} onChange={set("unit")}
                placeholder="1kg"
                required
                className="w-full px-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20"
              />
            </div>
          </div>

          {/* Prices */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-app-green mb-1.5">Sale Price ($)</label>
              <input
                type="number" step="0.01" min="0"
                value={form.price} onChange={set("price")}
                placeholder="45.00"
                required
                className="w-full px-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-app-green mb-1.5">Original Price ($)</label>
              <input
                type="number" step="0.01" min="0"
                value={form.originalPrice} onChange={set("originalPrice")}
                placeholder="50.00"
                className="w-full px-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20"
              />
            </div>
          </div>

          {/* Stock + Organic */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-app-green mb-1.5">Stock Quantity</label>
              <input
                type="number" min="0"
                value={form.stock} onChange={set("stock")}
                className="w-full px-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20"
              />
            </div>
            <div className="flex items-center mt-6">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isOrganic}
                  onChange={set("isOrganic")}
                  className="w-4 h-4 accent-app-orange"
                />
                <span className="text-sm font-medium text-app-green">Organic product</span>
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-app-orange text-white font-semibold rounded-xl hover:bg-app-orange-dark transition-colors disabled:opacity-60"
            >
              {loading ? "Saving..." : (isEdit ? "Update Product" : "Add Product")}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="px-8 py-3 border border-app-border rounded-xl text-sm hover:bg-app-cream">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
