import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlusIcon, PencilIcon, Trash2Icon, PackageIcon } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";
import type { Product } from "../../types";
import Loading from "../../components/Loading";

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.get("/admin/products")
      .then((r) => setProducts(r.data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    setDeleting(id);
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts((prev) => prev.filter((p) => (p.id || p._id) !== id));
      toast.success("Product deleted successfully");
    } catch {
      toast.error("Failed to delete product");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-app-green">Products</h1>
          <p className="text-sm text-app-text-light">{products.length} products total</p>
        </div>
        <Link
          to="/admin/products/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-app-orange text-white rounded-xl text-sm font-medium hover:bg-app-orange-dark transition-colors"
        >
          <PlusIcon className="size-4" /> Add Product
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-app-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs font-semibold text-app-text-light uppercase tracking-wider bg-app-cream">
                <th className="px-4 py-3 text-left">Product</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-left">Stock</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border">
              {products.map((p) => {
                const pid = p.id || p._id || "";
                const discount = p.originalPrice && p.originalPrice > p.price
                  ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
                return (
                  <tr key={pid} className="hover:bg-app-cream/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-app-cream rounded-xl overflow-hidden flex-center border border-app-border shrink-0">
                          <img src={p.image} alt={p.name} className="w-full h-full object-contain p-1" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-app-green">{p.name}</p>
                          <p className="text-xs text-app-text-light">{p.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs capitalize bg-app-cream px-2 py-1 rounded-full">{p.category}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold">${p.price.toFixed(2)}</p>
                      {discount > 0 && (
                        <p className="text-xs text-app-orange font-medium">{discount}% OFF</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${(p.stock || 0) === 0 ? "bg-red-100 text-red-600" : (p.stock || 0) <= 10 ? "bg-yellow-100 text-yellow-600" : "bg-green-100 text-green-600"}`}>
                        {p.stock || 0} left
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/admin/products/edit/${pid}`}
                          className="p-1.5 text-app-text-light hover:text-app-green hover:bg-app-cream rounded-lg transition-colors"
                        >
                          <PencilIcon className="size-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(pid)}
                          disabled={deleting === pid}
                          className="p-1.5 text-app-text-light hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Trash2Icon className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {products.length === 0 && (
            <div className="flex flex-col items-center py-16 text-app-text-light">
              <PackageIcon className="size-12 mb-3 text-app-border" />
              <p className="font-medium">No products yet</p>
              <Link to="/admin/products/new" className="mt-3 text-sm text-app-orange hover:text-app-orange-dark">
                + Add your first product
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
