import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Mail, Lock, Github, Chrome } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth, type Role } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Pulse CRM" },
      { name: "description", content: "Sign in to your Pulse CRM workspace." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("employee");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password, role);
      toast.success(`Welcome back!`);
      navigate({ to: "/dashboard" });
    } catch {
      toast.error("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4">
      {/* Animated aurora background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-primary/30 blur-3xl animate-aurora" />
        <div className="absolute -bottom-32 -right-24 h-[480px] w-[480px] rounded-full bg-accent/30 blur-3xl animate-aurora" />
        <div className="absolute top-1/3 right-1/4 h-[260px] w-[260px] rounded-full bg-[oklch(0.7_0.2_320)]/25 blur-3xl animate-float-slow" />
      </div>

      <div className="absolute top-4 right-4 z-10"><ThemeToggle /></div>

      {/* Floating analytics decoration */}
      <div aria-hidden className="hidden lg:block absolute left-12 top-1/2 -translate-y-1/2 w-72 animate-float-slow">
        <div className="glass rounded-2xl p-5 rotate-[-6deg]">
          <p className="text-xs text-muted-foreground">Weekly productivity</p>
          <p className="text-3xl font-semibold mt-1 gradient-text">+24%</p>
          <div className="mt-4 flex items-end gap-1.5 h-20">
            {[40, 65, 50, 80, 70, 95, 88].map((h, i) => (
              <div key={i} className="flex-1 rounded-md bg-[var(--gradient-primary)] opacity-80" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden className="hidden lg:block absolute right-12 top-1/4 w-64 animate-float-slow [animation-delay:-3s]">
        <div className="glass rounded-2xl p-5 rotate-[5deg]">
          <p className="text-xs text-muted-foreground">Reports submitted</p>
          <p className="text-3xl font-semibold mt-1">1,284</p>
          <p className="text-xs text-success mt-1">▲ 12% vs last month</p>
        </div>
      </div>

      <form
        onSubmit={submit}
        className="relative z-10 w-full max-w-md glass-strong rounded-3xl p-8 animate-fade-up"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-2xl bg-[var(--gradient-primary)] grid place-items-center shadow-[var(--glow-primary)]">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Pulse CRM</h1>
            <p className="text-xs text-muted-foreground">Daily Report Tracker</p>
          </div>
        </div>

        <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
        <p className="text-sm text-muted-foreground mt-1">Sign in to continue to your workspace.</p>

        <div className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input id="email" type="email" placeholder="you@company.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                className="pl-9 bg-background/50" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <button type="button" className="text-xs text-primary hover:underline">Forgot?</button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input id="password" type="password" placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)}
                className="pl-9 bg-background/50" />
            </div>
          </div>

          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Sign in as</Label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["employee", "manager", "admin"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium capitalize transition ${
                    role === r
                      ? "border-transparent btn-gradient"
                      : "border-border bg-background/40 hover:bg-accent/40"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox id="remember" defaultChecked />
            <Label htmlFor="remember" className="text-xs text-muted-foreground font-normal">
              Remember me for 30 days
            </Label>
          </div>

          <Button type="submit" disabled={loading} className="w-full btn-gradient border-0 h-11 text-sm font-medium">
            {loading ? "Signing in…" : "Sign in"}
          </Button>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border/70" /></div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-card/60 px-2 text-muted-foreground">or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" className="bg-background/40">
              <Chrome className="h-4 w-4 mr-2" /> Google
            </Button>
            <Button type="button" variant="outline" className="bg-background/40">
              <Github className="h-4 w-4 mr-2" /> GitHub
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
