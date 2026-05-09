import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  StarIcon, MinusIcon, PlusIcon, HomeIcon, ChevronRightIcon,
  ChevronLeftIcon, ShoppingCartIcon, CheckIcon, ThumbsUpIcon,
} from "lucide-react";
import api from "../utils/api";
import type { Product } from "../types";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";

const DUMMY_REVIEWS = [
  { initials: "ST", name: "Sneha T.", date: "4 Apr 2026", rating: 4, text: "Quality is decent but I expected it to be a bit fresher. Still a solid buy overall.", helpful: 11 },
  { initials: "RM", name: "Rahul M.", date: "31 Mar 2026", rating: 5, text: "Exceeded my expectations. The taste and freshness were top-notch. Five stars!", helpful: 15 },
  { initials: "KP", name: "Karan P.", date: "24 Mar 2026", rating: 5, text: "Good value for the price. Packaging was neat and delivery was on time.", helpful: 17 },
  { initials: "ST", name: "Sneha T.", date: "17 Mar 2026", rating: 4, text: "Good value for the price. Packaging was neat and delivery was on time.", helpful: 11 },
  { initials: "AS", name: "Ananya S.", date: "5 Mar 2026", rating: 5, text: "Absolutely love this product! Fresh and great quality. Will definitely order again.", helpful: 6 },
  { initials: "ST", name: "Sneha T.", date: "18 Feb 2026", rating: 4, text: "Exceeded my expectations. The taste and freshness were top-notch. Five stars!", helpful: 15 },
];

function Stars({ rating, size = 4 }: { rating: number; size?: number }) {
  return (
    <div className="flex">
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon
          key={i}
          className={`size-${size} ${i < Math.round(rating) ? "fill-app-orange text-app-orange" : "fill-gray-200 text-gray-200"}`}
        />
      ))}
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addToCart, isInCart, getQuantity, updateQuantity, setIsOpen } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get(`/products/${id}`)
      .then((r) => { setProduct(r.data.product); setRelated(r.data.related || []); })
      .catch(() => navigate("/products"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-12"><Loading /></div>;
  if (!product) return null;

  const pid = product.id || product._id || "";
  const inCart = isInCart(pid);
  const cartQty = getQuantity(pid);
  const discount = product.discount || (product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);

  const ratingCounts = [3, 3, 0, 0, 0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-app-text-light mb-3">
        <Link to="/" className="flex items-center gap-1 hover:text-app-green"><HomeIcon className="size-3.5" /></Link>
        <ChevronRightIcon className="size-3" />
        <Link to="/products" className="hover:text-app-orange">Products</Link>
        <ChevronRightIcon className="size-3" />
        <span className="capitalize">{product.category}</span>
        <ChevronRightIcon className="size-3" />
        <span className="text-app-green font-medium truncate max-w-[160px]">{product.name}</span>
      </nav>
      <Link
        to="/products"
        className="text-sm text-app-text-light hover:text-app-green inline-flex items-center gap-1 mb-5"
      >
        <ChevronLeftIcon className="size-4" /> Back
      </Link>

      {/* Main product card */}
      <div className="bg-white border border-app-border rounded-2xl p-8 grid md:grid-cols-2 gap-8 relative">
        {discount > 0 && (
          <span className="absolute top-4 left-4 bg-app-orange text-white text-xs font-bold px-2.5 py-1 rounded">
            {discount}% OFF
          </span>
        )}

        {/* Image */}
        <div className="flex-center">
          <img src={product.image} alt={product.name} className="max-h-80 object-contain" />
        </div>

        {/* Info */}
        <div>
          <div className="text-xs text-app-text-light capitalize">{product.category}</div>
          <h1 className="text-3xl font-semibold text-app-green mt-1">{product.name}</h1>

          <div className="flex items-center gap-2 mt-2 text-sm">
            <Stars rating={product.rating || 4.5} />
            <span className="font-medium">{product.rating || 4.5}</span>
            <span className="text-app-text-light">({product.reviewCount || 12} reviews)</span>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-app-green">${product.price.toFixed(2)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-base text-app-text-light line-through">${product.originalPrice.toFixed(2)}</span>
            )}
            <span className="text-sm text-app-text-light">/ {product.unit}</span>
          </div>

          <p className="mt-3 text-sm text-app-text-light leading-relaxed">{product.description}</p>

          <div className="mt-4 inline-flex items-center gap-1.5 text-sm text-emerald-700">
            <CheckIcon className="size-4" /> In Stock ({product.stock || 100} available)
          </div>

          {/* Qty + Add to cart */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center bg-app-cream rounded-md">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 hover:bg-app-cream-dark rounded-l-md">
                <MinusIcon className="size-4" />
              </button>
              <input
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-12 text-center bg-transparent outline-none font-semibold"
              />
              <button onClick={() => setQty(qty + 1)} className="px-3 py-2 hover:bg-app-cream-dark rounded-r-md">
                <PlusIcon className="size-4" />
              </button>
            </div>

            {!inCart ? (
              <button
                onClick={() => { addToCart(product, qty); setIsOpen(true); }}
                className="flex-1 bg-app-orange text-white rounded-md py-3 font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition"
              >
                <ShoppingCartIcon className="size-5" /> Add to Cart
              </button>
            ) : (
              <div className="flex-1 flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(pid, cartQty - 1)}
                  className="px-4 py-3 border border-app-border rounded-md hover:bg-app-cream"
                >
                  <MinusIcon className="size-4" />
                </button>
                <span className="flex-1 text-center font-semibold">{cartQty} in cart</span>
                <button
                  onClick={() => addToCart(product)}
                  className="px-4 py-3 bg-app-orange text-white rounded-md hover:opacity-90"
                >
                  <PlusIcon className="size-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-10 bg-white border border-app-border rounded-2xl p-8">
        <h2 className="text-xl font-semibold text-app-green">Customer Reviews</h2>

        <div className="mt-6 grid md:grid-cols-[200px_1fr] gap-8 border-b border-app-border pb-6">
          {/* Average score */}
          <div className="text-center">
            <div className="text-5xl font-bold text-app-green">{product.rating || 4.5}</div>
            <div className="flex justify-center mt-2">
              <Stars rating={product.rating || 4.5} size={5} />
            </div>
            <div className="text-xs text-app-text-light mt-1">{product.reviewCount || 12} reviews</div>
          </div>

          {/* Breakdown bars */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((s, i) => (
              <div key={s} className="flex items-center gap-3 text-xs">
                <span className="w-6 flex items-center gap-0.5 text-app-text-light">
                  {s} <StarIcon className="size-3 fill-app-orange text-app-orange" />
                </span>
                <div className="flex-1 h-2 bg-app-cream rounded-full overflow-hidden">
                  <div
                    className="h-full bg-app-orange rounded-full"
                    style={{ width: `${(ratingCounts[i] / DUMMY_REVIEWS.length) * 100}%` }}
                  />
                </div>
                <span className="w-4 text-right text-app-text-light">{ratingCounts[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Review list */}
        <div className="mt-6 divide-y divide-app-border">
          {DUMMY_REVIEWS.map((review, i) => (
            <div key={i} className="py-5 flex gap-4">
              <div className="w-9 h-9 rounded-full bg-app-cream flex-center text-xs font-semibold text-app-green shrink-0">
                {review.initials}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-app-green">{review.name}</span>
                  <span className="text-app-text-light">·</span>
                  <span className="text-xs text-app-text-light">{review.date}</span>
                </div>
                <Stars rating={review.rating} />
                <p className="text-sm mt-1.5 text-app-text-light">{review.text}</p>
                <button className="text-xs text-app-text-light mt-2 inline-flex items-center gap-1.5 hover:text-app-green">
                  <ThumbsUpIcon className="size-3.5" /> Helpful ({review.helpful})
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-12">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl font-semibold text-app-green">Related Products</h2>
              <p className="text-sm text-app-text-light mt-0.5 capitalize">More from {product.category}</p>
            </div>
            <Link
              to={`/products?category=${product.category}`}
              className="text-sm text-app-orange font-semibold hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {related.slice(0, 5).map((p) => (
              <ProductCard key={p.id || p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}