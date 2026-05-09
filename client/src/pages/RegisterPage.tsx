import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailIcon, LockIcon, UserIcon, PhoneIcon, BikeIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.phone);
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="min-h-[calc(100vh-64px)] grid lg:grid-cols-2">
      {/* Left visual */}
      <div
        className="hidden lg:flex flex-col justify-center items-center text-white p-16 relative overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: "linear-gradient(to bottom, rgba(27, 48, 34, 0.85), rgba(45, 74, 53, 0.85)), url('/grocery/hero_bg.jpeg')" }}
      >
        <div className="relative z-10 text-center">
          <h2 className="text-5xl font-bold mb-6 tracking-tight">Eat fresh, live healthy. Join us today.</h2>
          <p className="text-white/80 text-xl max-w-md mx-auto leading-relaxed">
            Get access to the widest range of organic products and exclusive deals delivered straight to your home.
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
            <h1 className="text-2xl font-semibold text-app-green">Create your account</h1>
            <p className="text-app-text-light text-sm mt-1">
              Already have an account?{" "}
              <Link to="/login" className="text-app-orange font-medium hover:text-app-orange-dark">
                Sign in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            {[
              { key: "name", label: "Full Name", icon: UserIcon, type: "text", placeholder: "John Doe" },
              { key: "email", label: "Email Address", icon: MailIcon, type: "email", placeholder: "you@example.com" },
              { key: "phone", label: "Phone (optional)", icon: PhoneIcon, type: "tel", placeholder: "+1 234 567 8900" },
              { key: "password", label: "Password", icon: LockIcon, type: "password", placeholder: "••••••••" },
            ].map(({ key, label, icon: Icon, type, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-app-green mb-1.5">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-app-text-light" />
                  <input
                    type={type}
                    value={form[key as keyof typeof form]}
                    onChange={set(key)}
                    placeholder={placeholder}
                    required={key !== "phone"}
                    className="w-full pl-10 pr-4 py-3 border border-app-border rounded-xl text-sm bg-white focus:border-app-orange focus:ring-2 focus:ring-app-orange/20 transition-all"
                  />
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-app-green text-white font-semibold rounded-xl hover:bg-app-green-light transition-colors disabled:opacity-60 mt-2"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
