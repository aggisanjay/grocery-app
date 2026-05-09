import { Outlet } from "react-router-dom";

export default function DeliveryLayout() {
  return (
    <div className="min-h-screen bg-app-cream">
      <Outlet />
    </div>
  );
}
