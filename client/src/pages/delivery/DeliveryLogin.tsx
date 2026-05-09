import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MailIcon, LockIcon, TruckIcon } from "lucide-react";
import api from "../../utils/api";

export default function DeliveryLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/delivery/login", { email, password });
      localStorage.setItem("delivery_token", data.token);
      localStorage.setItem("delivery_partner", JSON.stringify(data.partner));
      navigate("/delivery/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "linear-gradient(135deg, #1b3022 0%, #2d4a35 100%)" }}>
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-app-cream rounded-full flex-center mx-auto mb-4">
            <TruckIcon className="size-8 text-app-green" />
          </div>
          <h1 className="text-2xl font-bold text-app-green">Delivery Partner</h1>
          <p className="text-app-text-light text-sm mt-1">Sign in to your delivery dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-app-green mb-1.5">Email</label>
            <div className="relative">
              <MailIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-app-text-light" />
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="rahul@example.com" required
                className="w-full pl-10 pr-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-app-green mb-1.5">Password</label>
            <div className="relative">
              <LockIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-app-text-light" />
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required
                className="w-full pl-10 pr-4 py-3 border border-app-border rounded-xl text-sm bg-app-cream focus:border-app-orange focus:ring-2 focus:ring-app-orange/20"
              />
            </div>
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full py-3.5 bg-app-green text-white font-semibold rounded-xl hover:bg-app-green-light disabled:opacity-60 transition-colors"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-5 p-3 bg-app-cream rounded-xl text-xs text-app-text-light">
          <p className="font-medium text-app-green mb-0.5">Demo credentials:</p>
          <p>Email: rahul@example.com</p>
          <p>Password: partner123</p>
        </div>
      </div>
    </div>
  );
}
