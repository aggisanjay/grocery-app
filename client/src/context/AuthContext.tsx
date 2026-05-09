import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { User } from "../types";
import api from "../utils/api";
import toast from "react-hot-toast";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    toast.success(`Welcome back, ${data.user.name}!`);
  };

  const adminLogin = async (email: string, password: string) => {
    const { data } = await api.post("/auth/admin/login", { email, password });
    setToken(data.token);
    setUser({ ...data.user, role: "admin" });
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify({ ...data.user, role: "admin" }));
    toast.success("Logged in as Administrator");
  };

  const register = async (name: string, email: string, password: string, phone?: string) => {
    const { data } = await api.post("/auth/register", { name, email, password, phone });
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    toast.success("Account created successfully!");
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Signed out successfully");
  };

  return (
    <AuthContext.Provider value={{
      user, token,
      login, adminLogin, register, logout,
      isAdmin: user?.role === "admin",
      isLoading,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};
