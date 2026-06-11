import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "employee" | "manager" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  department: string;
}

interface AuthCtx {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: Role) => Promise<void>;
  logout: () => void;
  switchRole: (role: Role) => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "crm-user";

const NAMES: Record<Role, string> = {
  employee: "Alex Morgan",
  manager: "Jordan Lee",
  admin: "Taylor Quinn",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try { setUser(JSON.parse(raw)); } catch { /* noop */ }
    }
  }, []);

  const persist = (u: User | null) => {
    if (u) localStorage.setItem(KEY, JSON.stringify(u));
    else localStorage.removeItem(KEY);
    setUser(u);
  };

  const login = async (email: string, _password: string, role: Role) => {
    await new Promise((r) => setTimeout(r, 500));
    persist({
      id: crypto.randomUUID(),
      name: NAMES[role],
      email: email || `${role}@acme.io`,
      role,
      department: role === "admin" ? "Operations" : role === "manager" ? "Sales" : "Engineering",
    });
  };

  const logout = () => persist(null);
  const switchRole = (role: Role) => user && persist({ ...user, role, name: NAMES[role] });

  return (
    <Ctx.Provider value={{ user, isAuthenticated: !!user, login, logout, switchRole }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
