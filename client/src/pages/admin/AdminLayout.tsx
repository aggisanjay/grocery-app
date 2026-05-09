import { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3Icon, PlusIcon, PackageIcon, ShoppingBagIcon,
  TruckIcon, LogOutIcon, ShieldIcon, MenuIcon, XIcon,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";

const NAV_ITEMS = [
  { icon: BarChart3Icon, label: "Dashboard", path: "/admin" },
  { icon: PlusIcon, label: "Add Product", path: "/admin/products/new" },
  { icon: PackageIcon, label: "Products", path: "/admin/products" },
  { icon: ShoppingBagIcon, label: "Orders", path: "/admin/orders" },
  { icon: TruckIcon, label: "Delivery Partners", path: "/admin/delivery-partners" },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/login"); };

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-app-border mb-2">
        <ShieldIcon className="size-5 text-app-green" />
        <span className="font-bold text-app-green">Admin Panel</span>
      </div>
      <nav className="flex-1 px-2 space-y-0.5">
        {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-app-green text-white"
                  : "text-app-text-light hover:bg-app-cream hover:text-app-green"
              }`}
            >
              <Icon className="size-4" /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="px-2 pb-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-app-text-light hover:bg-app-cream hover:text-app-green transition-colors"
        >
          <LogOutIcon className="size-4" /> Exit
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-app-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <aside className="w-56 shrink-0 hidden lg:flex flex-col bg-white rounded-2xl border border-app-border overflow-hidden min-h-[calc(100vh-160px)]">
            <SidebarContent />
          </aside>

          {/* Mobile sidebar */}
          {sidebarOpen && (
            <>
              <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
              <div className="fixed left-0 top-0 bottom-0 w-64 bg-white z-50 flex flex-col shadow-xl lg:hidden">
                <div className="flex justify-end p-3">
                  <button onClick={() => setSidebarOpen(false)}><XIcon className="size-5" /></button>
                </div>
                <SidebarContent />
              </div>
            </>
          )}

          {/* Main content */}
          <main className="flex-1 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden mb-4 p-2 bg-white rounded-xl border border-app-border"
            >
              <MenuIcon className="size-5" />
            </button>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
