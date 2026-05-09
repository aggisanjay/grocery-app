import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { CartItem, Product } from "../types";
import toast from "react-hot-toast";

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  isInCart: (productId: string) => boolean;
  getQuantity: (productId: string) => number;
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("cart");
    if (saved) setCart(JSON.parse(saved));
  }, []);

  const saveCart = (items: CartItem[]) => {
    setCart(items);
    localStorage.setItem("cart", JSON.stringify(items));
  };

  const getId = (p: Product) => p.id || p._id || "";

  const addToCart = (product: Product, quantity = 1) => {
    const id = getId(product);
    const existing = cart.find((i) => getId(i.product) === id);
    if (existing) {
      saveCart(cart.map((i) => getId(i.product) === id ? { ...i, quantity: i.quantity + quantity } : i));
    } else {
      saveCart([...cart, { product, quantity }]);
    }
    toast.success(`${product.name} added to cart`);
  };

  const removeFromCart = (productId: string) => {
    const item = cart.find(i => getId(i.product) === productId);
    saveCart(cart.filter((i) => getId(i.product) !== productId));
    if (item) toast.error(`${item.product.name} removed from cart`);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) return removeFromCart(productId);
    saveCart(cart.map((i) => getId(i.product) === productId ? { ...i, quantity } : i));
  };

  const clearCart = () => {
    saveCart([]);
    toast.success("Cart cleared");
  };
  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const cartTotal = cart.reduce((acc, i) => acc + i.product.price * i.quantity, 0);
  const isInCart = (id: string) => cart.some((i) => getId(i.product) === id);
  const getQuantity = (id: string) => cart.find((i) => getId(i.product) === id)?.quantity || 0;

  return (
    <CartContext.Provider value={{
      cart, addToCart, removeFromCart, updateQuantity, clearCart,
      cartCount, cartTotal, isInCart, getQuantity, isOpen, setIsOpen,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
};
