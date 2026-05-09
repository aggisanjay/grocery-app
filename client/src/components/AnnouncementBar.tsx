import { useState } from "react";
import { TruckIcon, ZapIcon, XIcon } from "lucide-react";

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div className="bg-app-green text-white text-sm">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-center gap-6 relative">
        <div className="flex items-center gap-2">
          <TruckIcon className="size-4" />
          <span>Free delivery on orders above $20</span>
        </div>
        <div className="hidden sm:block opacity-40">|</div>
        <div className="hidden sm:flex items-center gap-2">
          <ZapIcon className="size-4 text-app-orange" />
          <span>Farm-fresh produce delivered daily</span>
        </div>
        <button
          onClick={() => setVisible(false)}
          className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
        >
          <XIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
