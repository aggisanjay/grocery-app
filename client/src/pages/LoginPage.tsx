import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailIcon, LockIcon, BikeIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] grid lg:grid-cols-2">
      {/* Left visual */}
      <div
        className="hidden lg:flex flex-col justify-center items-center text-white p-16 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #1b3022 0%, #2d4a35 100%)" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 80% 50%, rgba(249,115,22,0.3) 0%, transparent 70%)" }}
        />
        <div className="relative z-10 text-center">
          <div className="text-8xl mb-8 opacity-60 select-none">🥦🍊🥕</div>
          <h2 className="text-4xl font-semibold mb-4">Welcome back to Instacart</h2>
          <p className="text-white/60 text-lg max-w-sm">
            Fresh groceries and organic produce, delivered to your doorstep.
          </p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex flex-col justify-center items-center px-6 py-12 bg-app-cream">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-5">
              <BikeIcon className="size-7 text-app-green" strokeWidth={2.2} />
              <span className="text-xl font-semibold text-app-green tracking-tight">Instacart</span>
            </div>
            <h1 className="text-2xl font-semibold text-app-green">Sign in to your account</h1>
            <p className="text-app-text-light text-sm mt-1">
              Don't have an account?{" "}
              <Link to="/register" className="text-app-orange font-medium hover:text-app-orange-dark">
                Create one
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-app-green mb-1.5">Email Address</label>
              <div className="relative">
                <MailIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-app-text-light" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-app-border rounded-xl text-sm bg-white focus:border-app-orange focus:ring-2 focus:ring-app-orange/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-app-green mb-1.5">Password</label>
              <div className="relative">
                <LockIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-app-text-light" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-app-border rounded-xl text-sm bg-white focus:border-app-orange focus:ring-2 focus:ring-app-orange/20 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-app-green text-white font-semibold rounded-xl hover:bg-app-green-light transition-colors disabled:opacity-60 mt-2"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 p-4 bg-white border border-app-border rounded-xl text-xs text-app-text-light">
            <p className="font-medium text-app-green mb-1">Demo credentials:</p>
            <p>Admin: admin@example.com / admin123</p>
            <p>User: Register a new account</p>
          </div>
        </div>
      </div>
    </div>
  );
}
