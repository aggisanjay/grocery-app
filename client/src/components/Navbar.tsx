import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingCartIcon, SearchIcon, ChevronDownIcon, UserIcon, PackageIcon, LogOutIcon, ShieldIcon, BikeIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import CartSidebar from "./CartSidebar";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, setIsOpen } = useCart();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      <nav className="bg-white border-b border-app-border sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 gap-6">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <BikeIcon className="size-6 text-app-green" strokeWidth={2.2} />
              <span
                className="text-xl font-semibold text-app-green tracking-tight"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                Instacart
              </span>
            </Link>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-8 ml-auto">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? "text-app-orange" : "text-app-text-light hover:text-app-green"}`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/products"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? "text-app-orange" : "text-app-text-light hover:text-app-green"}`
                }
              >
                Products
              </NavLink>
              <NavLink
                to="/deals"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? "text-app-orange" : "text-app-text-light hover:text-app-green"}`
                }
              >
                Deals
              </NavLink>
            </div>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-md hidden lg:flex ml-8 mr-4">
              <div className="relative w-full">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-app-text-light/80" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for groceries..."
                  className="w-full pl-11 pr-4 py-2.5 text-sm bg-[#FEF3E2] border border-transparent focus:bg-white focus:border-app-orange/20 rounded-full focus:ring-4 focus:ring-app-orange/5 placeholder:text-app-text-light/60 transition-all outline-none shadow-sm"
                />
              </div>
            </form>

            {/* Right actions */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Cart */}
              <button
                onClick={() => setIsOpen(true)}
                className="relative p-2 rounded-full hover:bg-app-cream transition-colors"
              >
                <ShoppingCartIcon className="size-6 text-app-green" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-app-orange text-white text-[10px] font-bold w-4 h-4 rounded-full flex-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* User */}
              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-1.5 group"
                  >
                    <div className="w-8 h-8 rounded-full bg-app-green text-white flex-center text-sm font-semibold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <ChevronDownIcon
                      className={`size-4 text-app-text-light transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-lg border border-app-border py-1 animate-fade-in z-50">
                      <div className="px-4 py-2.5 border-b border-app-border">
                        <p className="text-sm font-semibold text-app-green">{user.name}</p>
                        <p className="text-xs text-app-text-light">{user.email}</p>
                      </div>
                      {isAdmin && (
                        <Link to="/admin" className="dropdown-link" onClick={() => setDropdownOpen(false)}>
                          <ShieldIcon className="size-4" /> Admin Panel
                        </Link>
                      )}
                      <Link to="/orders" className="dropdown-link" onClick={() => setDropdownOpen(false)}>
                        <PackageIcon className="size-4" /> My Orders
                      </Link>
                      <button
                        onClick={() => { logout(); setDropdownOpen(false); }}
                        className="dropdown-link w-full text-left"
                      >
                        <LogOutIcon className="size-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-4 py-2 bg-app-green text-white text-sm font-medium rounded-full hover:bg-app-green-light transition-colors"
                >
                  <UserIcon className="size-4" /> Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <CartSidebar />
    </>
  );
}
