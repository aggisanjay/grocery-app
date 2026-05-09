import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { HomeIcon, ChevronRightIcon, SearchXIcon } from "lucide-react";
import api from "../utils/api";
import type { Product } from "../types";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";

const CATEGORIES = [
  { slug: "all", label: "All Categories" },
  { slug: "fruits-vegetables", label: "Fruits & Vegetables" },
  { slug: "personal-care", label: "Personal Care" },
  { slug: "pantry-staples", label: "Pantry Staples" },
  { slug: "bakery", label: "Bakery" },
  { slug: "beverages", label: "Beverages" },
  { slug: "meat-seafood", label: "Meat & Seafood" },
  { slug: "snacks", label: "Snacks" },
  { slug: "frozen-foods", label: "Frozen Foods" },
  { slug: "baby-care", label: "Baby Care" },
  { slug: "dairy-eggs", label: "Dairy & Eggs" },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const category = searchParams.get("category") || "all";
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "Newest";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { limit: "50" };
    if (category !== "all") params.category = category;
    if (search) params.search = search;
    if (sort !== "Newest") {
      if (sort === "Price: Low to High") params.sort = "price-asc";
      else if (sort === "Price: High to Low") params.sort = "price-desc";
      else if (sort === "Name A-Z") params.sort = "name";
    }
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    api
      .get("/products", { params })
      .then((r) => { setProducts(r.data.products || []); setTotal(r.data.total || 0); })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, search, sort, minPrice, maxPrice]);

  const setCategory = (slug: string) => {
    const sp = new URLSearchParams(searchParams);
    if (slug === "all") sp.delete("category");
    else sp.set("category", slug);
    setSearchParams(sp);
  };

  const activeLabel = category === "all"
    ? "All Products"
    : CATEGORIES.find((c) => c.slug === category)?.label || "Products";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-app-text-light mb-5">
        <Link to="/" className="flex items-center gap-1 hover:text-app-green">
          <HomeIcon className="size-3.5" />
        </Link>
        <ChevronRightIcon className="size-3" />
        <span className="text-app-orange font-medium">All Products</span>
      </nav>

      <div className="grid lg:grid-cols-[220px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="bg-white rounded-xl border border-app-border p-4 h-fit hidden md:block sticky top-24">
          <h3 className="text-sm font-semibold text-app-green mb-3">Categories</h3>
          <ul className="space-y-1">
            {CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <button
                  onClick={() => setCategory(cat.slug)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                    category === cat.slug || (cat.slug === "all" && category === "all")
                      ? "bg-app-green text-white font-medium"
                      : "text-app-text-light hover:bg-app-cream hover:text-app-green"
                  }`}
                >
                  {cat.label}
                </button>
              </li>
            ))}
          </ul>

          <h3 className="text-sm font-semibold text-app-green mt-5 mb-3">Price Range</h3>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => {
                const sp = new URLSearchParams(searchParams);
                e.target.value ? sp.set("minPrice", e.target.value) : sp.delete("minPrice");
                setSearchParams(sp);
              }}
              className="w-full px-3 py-2 text-sm bg-app-cream rounded-md"
            />
            <span className="text-app-text-light">—</span>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => {
                const sp = new URLSearchParams(searchParams);
                e.target.value ? sp.set("maxPrice", e.target.value) : sp.delete("maxPrice");
                setSearchParams(sp);
              }}
              className="w-full px-3 py-2 text-sm bg-app-cream rounded-md"
            />
          </div>
        </aside>

        {/* Main */}
        <div>
          <div className="flex items-end justify-between mb-5 flex-wrap gap-2">
            <div>
              <h1 className="text-2xl font-semibold text-app-green">{activeLabel}</h1>
              {!loading && (
                <p className="text-sm text-app-text-light mt-0.5">{total} products found</p>
              )}
            </div>
            <select
              value={sort}
              onChange={(e) => {
                const sp = new URLSearchParams(searchParams);
                sp.set("sort", e.target.value);
                setSearchParams(sp);
              }}
              className="bg-white border border-app-border rounded-lg px-3 py-2 text-sm text-app-green"
            >
              {["Newest", "Price: Low to High", "Price: High to Low", "Name A-Z"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <Loading />
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-app-border">
              <SearchXIcon className="size-16 mx-auto mb-4 text-app-text-light opacity-20" />
              <p className="font-semibold text-app-green text-lg">No products found</p>
              <p className="text-app-text-light text-sm mt-2">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((p) => (
                <ProductCard key={p.id || p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
