import { PlusIcon, MinusIcon, StarIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import type { Product } from "../types";

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addToCart, updateQuantity, isInCart, getQuantity } = useCart();
  const id = product.id || product._id || "";
  const inCart = isInCart(id);
  const qty = getQuantity(id);

  const discount =
    product.discount ||
    (product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0);

  return (
    <div className="group relative bg-white rounded-xl border border-app-border/60 p-4 hover:shadow-md transition-all flex flex-col">
      {/* Discount badge */}
      {discount > 0 && (
        <span className="absolute top-2 left-2 z-10 bg-app-orange text-white text-[10px] font-bold px-2 py-1 rounded">
          {discount}% OFF
        </span>
      )}

      {/* Image */}
      <Link
        to={`/products/${id}`}
        className="block aspect-square flex-center mb-3 overflow-hidden"
      >
        <img
          src={product.image}
          alt={product.name}
          className="max-h-40 object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Name */}
      <Link to={`/products/${id}`} className="text-sm font-medium text-app-green line-clamp-1">
        {product.name}
      </Link>

      {/* Rating */}
      {product.rating && (
        <div className="flex items-center gap-1 mt-1.5 text-xs">
          <StarIcon className="size-3.5 fill-app-orange text-app-orange" />
          <span className="font-medium">{product.rating}</span>
          <span className="text-app-text-light">({product.reviewCount})</span>
        </div>
      )}

      {/* Price + Cart */}
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="font-bold text-base text-app-green">${product.price.toFixed(1)}</span>
          <span className="text-[11px] text-app-text-light">/{product.unit}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[11px] text-app-text-light line-through">
              ${product.originalPrice.toFixed(1)}
            </span>
          )}
        </div>

        {!inCart ? (
          <button
            onClick={() => addToCart(product)}
            className="w-7 h-7 rounded-full bg-app-orange text-white flex-center hover:opacity-90 transition"
            aria-label="Add to cart"
          >
            <PlusIcon className="size-4" />
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              onClick={() => updateQuantity(id, qty - 1)}
              className="w-7 h-7 rounded-full bg-app-cream border border-app-border flex-center hover:bg-app-cream-dark"
            >
              <MinusIcon className="size-3" />
            </button>
            <span className="w-5 text-center text-sm font-semibold">{qty}</span>
            <button
              onClick={() => addToCart(product)}
              className="w-7 h-7 rounded-full bg-app-orange text-white flex-center hover:opacity-90"
            >
              <PlusIcon className="size-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
