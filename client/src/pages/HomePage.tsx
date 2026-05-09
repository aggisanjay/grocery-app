import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TruckIcon, LeafIcon, ClockIcon, ShieldCheckIcon, ArrowRightIcon, MailIcon } from "lucide-react";
import api from "../utils/api";
import type { Product } from "../types";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";

const CATEGORIES = [
  { slug: "fruits-vegetables", name: "Fruits & Vegetables", image: "/grocery/fruits_vegetables.png" },
  { slug: "personal-care", name: "Personal Care", image: "/grocery/personal_care.png" },
  { slug: "pantry-staples", name: "Pantry Staples", image: "/grocery/pantry_staples.png" },
  { slug: "bakery", name: "Bakery", image: "/grocery/bakery.png" },
  { slug: "beverages", name: "Beverages", image: "/grocery/drinks.png" },
  { slug: "meat-seafood", name: "Meat & Seafood", image: "/grocery/meat_seafood.png" },
  { slug: "snacks", name: "Snacks", image: "/grocery/snacks.png" },
  { slug: "frozen-foods", name: "Frozen Foods", image: "/grocery/frozen_foods.png" },
  { slug: "baby-care", name: "Baby Care", image: "/grocery/baby_care.png" },
  { slug: "dairy-eggs", name: "Dairy & Eggs", image: "/grocery/dairy_eggs.png" },
];

const FEATURES = [
  { icon: TruckIcon, title: "Free Delivery", desc: "Orders over $20" },
  { icon: LeafIcon, title: "100% Organic", desc: "Certified products" },
  { icon: ClockIcon, title: "Same Day", desc: "Express delivery" },
  { icon: ShieldCheckIcon, title: "Secure Pay", desc: "Safe checkout" },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");

  useEffect(() => {
    api
      .get("/products?limit=10")
      .then((r) => setProducts(r.data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">

        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl min-h-[400px] flex items-center">
          <img
            src="/grocery/hero_bg.jpeg"
            alt="Fresh organic produce"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-app-green/85 via-app-green/55 to-transparent" />
          <div className="relative z-10 px-8 sm:px-12 py-16 sm:py-24 max-w-2xl text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF3E2] text-app-orange px-4 py-1.5 text-xs font-bold mb-6 shadow-sm">
              <LeafIcon className="size-3.5 fill-current" /> Farm-Fresh & Organic
            </span>
            <h1 className="text-4xl sm:text-5xl font-semibold leading-tight">
              Nourish your home<br />
              with <span className="text-app-orange">Earth's finest</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-white/85 max-w-md leading-relaxed">
              Fresh, organic groceries delivered from local farms to your doorstep. Quality you can taste, convenience you deserve.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-app-orange text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:opacity-90"
              >
                Shop Now <ArrowRightIcon className="size-4" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 border border-white/40 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-white/10"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </section>

        {/* Features bar */}
        <section className="bg-white mt-6 rounded-xl border border-app-border p-5 grid grid-cols-2 md:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-50 flex-center shrink-0">
                <Icon className="size-5 text-app-orange" />
              </div>
              <div>
                <p className="text-sm font-semibold text-app-green">{title}</p>
                <p className="text-xs text-app-text-light">{desc}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Browse Categories */}
        <section className="mt-12">
          <h2 className="text-2xl font-semibold text-app-green">Browse Categories</h2>
          <p className="text-sm text-app-text-light mt-1">Find exactly what you need using</p>
          <div className="mt-8 flex flex-wrap lg:flex-nowrap gap-4 overflow-x-auto pb-4 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${cat.slug}`}
                className="group flex flex-col items-center min-w-[100px] flex-1 transition-transform hover:-translate-y-1"
              >
                <div className="w-full aspect-square bg-[#FEF3E2] rounded-[24px] flex-center mb-3 group-hover:shadow-md transition-all duration-300">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="max-h-[65%] w-[65%] object-contain group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="text-[12px] font-medium text-app-green text-center leading-tight whitespace-nowrap">{cat.name}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular Products */}
        <section className="mt-14">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl font-semibold text-app-green">Popular Products</h2>
              <p className="text-sm text-app-text-light mt-1">Top-rated products this season</p>
            </div>
            <Link
              to="/products"
              className="text-sm text-app-orange font-semibold flex items-center gap-1 hover:underline"
            >
              View All <ArrowRightIcon className="size-4" />
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {products.slice(0, 10).map((p) => (
                <ProductCard key={p.id || p._id} product={p} />
              ))}
            </div>
          )}
        </section>

        {/* App Promo */}
        <section className="mt-16 bg-app-green text-white rounded-2xl px-8 sm:px-12 py-10 grid md:grid-cols-2 items-center gap-6">
          <div>
            <h3 className="text-2xl sm:text-3xl font-semibold">Get fresh groceries in minutes</h3>
            <p className="mt-3 text-sm text-white/80 max-w-md leading-relaxed">
              Download the Instacart app for exclusive deals, real-time tracking, and the freshest selection delivered right to your door.
            </p>
            <div className="mt-5 flex gap-3">
              <button className="bg-white text-app-green px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-white/90">
                App Store
              </button>
              <button className="border border-white/40 text-white px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-white/10">
                Google Play
              </button>
            </div>
          </div>
          <div className="flex-center">
            <img src="/grocery/delivery_truck.svg" alt="Delivery truck" className="max-h-44" />
          </div>
        </section>

        {/* Newsletter */}
        <section className="mt-10 bg-white rounded-2xl border border-app-border px-8 py-12 text-center">
          <MailIcon className="size-7 mx-auto text-app-text-light" />
          <h3 className="mt-3 text-2xl font-semibold text-app-green">Subscribe to our Newsletter</h3>
          <p className="mt-2 text-sm text-app-text-light max-w-md mx-auto">
            Get weekly updates on fresh produce, seasonal offers, and exclusive discounts right to your inbox.
          </p>
          <form
            className="mt-6 max-w-lg mx-auto flex gap-2"
            onSubmit={(e) => { e.preventDefault(); setEmail(""); alert("Subscribed!"); }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="flex-1 bg-app-cream rounded-md px-4 py-2.5 text-sm focus:ring-2 focus:ring-app-orange/40"
            />
            <button
              type="submit"
              className="bg-app-green text-white px-5 py-2.5 rounded-md text-sm font-semibold hover:opacity-90"
            >
              Subscribe
            </button>
          </form>
        </section>

      </div>
    </div>
  );
}
