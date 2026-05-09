import { Link } from "react-router-dom";
import { MapPinIcon, PhoneIcon, MailIcon, BikeIcon } from "lucide-react";

const sections = [
  {
    title: "Quick Links",
    links: [
      { label: "All Products", to: "/products" },
      { label: "Flash Deals", to: "/deals" },
      { label: "Track Order", to: "/orders" },
      { label: "Delivery Partner", to: "/delivery" },
    ],
  },
  {
    title: "Customer Service",
    links: [
      { label: "My Account", to: "/login" },
      { label: "Order History", to: "/orders" },
      { label: "Addresses", to: "/login" },
      { label: "Help Center", to: "/" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-app-green text-white mt-20">
      <div className="max-w-7xl mx-auto px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <BikeIcon className="size-6 text-white" strokeWidth={2.2} />
            <span className="text-xl font-semibold tracking-tight">Instacart</span>
          </div>
          <p className="text-sm text-white/70 leading-relaxed">
            Bringing fresh, organic groceries straight from local farms to your doorstep. Nourish your home with Earth's finest.
          </p>
          <div className="flex items-center gap-3 mt-5">
            {["f", "𝕏", "ig"].map((s, i) => (
              <a
                key={i}
                href="#"
                className="w-8 h-8 rounded bg-white/10 flex-center text-xs hover:bg-white/20 transition"
              >
                {s}
              </a>
            ))}
          </div>
        </div>

        {/* Sections */}
        {sections.map((sec) => (
          <div key={sec.title}>
            <h4 className="text-xs font-semibold tracking-widest uppercase mb-4 text-white/80">
              {sec.title}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              {sec.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="hover:text-app-orange hover:opacity-100 transition">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Contact */}
        <div>
          <h4 className="text-xs font-semibold tracking-widest uppercase mb-4 text-white/80">
            Contact Us
          </h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0" /> 123 Green Valley Rd, Portland
            </li>
            <li className="flex items-center gap-2">
              <PhoneIcon className="size-4" /> +1 (111) 123-4567
            </li>
            <li className="flex items-center gap-2">
              <MailIcon className="size-4" /> hello@example.com
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50">
          <p>© 2026 Greatstack. All rights reserved.</p>
          <div className="flex gap-6 mt-2 sm:mt-0">
            <a href="#" className="hover:text-white/80 transition">Privacy Policy</a>
            <a href="#" className="hover:text-white/80 transition">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
