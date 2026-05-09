import { XIcon, Trash2Icon, MinusIcon, PlusIcon, ShoppingBagIcon } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function CartSidebar() {
  const { cart, isOpen, setIsOpen, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const deliveryFee = cartTotal >= 20 ? 0 : 5;
  const tax = parseFloat((cartTotal * 0.08).toFixed(2));
  const grandTotal = cartTotal + deliveryFee + tax;

  const handleCheckout = () => {
    setIsOpen(false);
    if (!user) {
      navigate("/login");
    } else {
      navigate("/checkout");
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-app-border">
          <div>
            <h2 className="text-lg font-semibold text-app-green">Shopping Cart</h2>
            <p className="text-xs text-app-text-light">{cartCount} item{cartCount !== 1 ? "s" : ""}</p>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-app-cream rounded-full">
            <XIcon className="size-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingBagIcon className="size-16 text-app-border mb-4" />
              <p className="font-semibold text-app-text-light">Your cart is empty</p>
              <p className="text-sm text-app-text-light mt-1">Add items to get started</p>
              <button
                onClick={() => setIsOpen(false)}
                className="mt-4 px-6 py-2 bg-app-orange text-white rounded-full text-sm font-medium hover:bg-app-orange-dark"
              >
                Browse Products
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const id = item.product.id || item.product._id || "";
              return (
                <div key={id} className="flex gap-3 bg-app-cream rounded-xl p-3">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-14 h-14 object-contain rounded-lg bg-white"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-app-green truncate">{item.product.name}</p>
                    <p className="text-xs text-app-text-light">{item.product.unit}</p>
                    <p className="text-sm font-semibold text-app-orange mt-1">${item.product.price.toFixed(2)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button onClick={() => removeFromCart(id)} className="text-app-text-light hover:text-red-500">
                      <Trash2Icon className="size-3.5" />
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQuantity(id, item.quantity - 1)}
                        className="size-6 rounded-full bg-white border border-app-border flex-center hover:bg-app-cream"
                      >
                        <MinusIcon className="size-3" />
                      </button>
                      <span className="w-5 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(id, item.quantity + 1)}
                        className="size-6 rounded-full bg-app-orange text-white flex-center hover:bg-app-orange-dark"
                      >
                        <PlusIcon className="size-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary + Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-app-border p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-app-text-light">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-app-text-light">
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? <span className="text-green-600">Free</span> : `$${deliveryFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-app-text-light">
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-app-green border-t border-app-border pt-2">
                <span>Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>
            {deliveryFee > 0 && (
              <p className="text-xs text-center text-app-text-light">
                Add ${(20 - cartTotal).toFixed(2)} more for free delivery
              </p>
            )}
            <button
              onClick={handleCheckout}
              className="w-full py-3 bg-app-orange text-white font-semibold rounded-xl hover:bg-app-orange-dark transition-colors"
            >
              Checkout · ${grandTotal.toFixed(2)}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
