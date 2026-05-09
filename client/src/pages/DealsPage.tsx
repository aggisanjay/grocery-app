import { useEffect, useState } from "react";
import { ZapIcon } from "lucide-react";
import api from "../utils/api";
import type { Product } from "../types";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";

export default function DealsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/products?limit=50")
      .then((r) => {
        const all: Product[] = r.data.products || [];
        const withDiscount = all.filter((p) => p.originalPrice && p.originalPrice > p.price);
        setProducts(withDiscount.length > 0 ? withDiscount : all);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Hero Banner */}
      <div
        className="relative overflow-hidden py-14 px-4 text-center text-white"
        style={{ background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(0,0,0,0.2) 0%, transparent 70%)" }}
        />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <ZapIcon className="size-4" /> Today Only
          </span>
          <h1 className="text-4xl sm:text-5xl font-semibold">Flash Deals</h1>
          <p className="mt-3 text-white/80 text-sm max-w-md mx-auto">
            Limited-time offers on your favorite organic products. Grab them before they're gone!
          </p>
        </div>
      </div>

      {/* Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <Loading />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id || p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
