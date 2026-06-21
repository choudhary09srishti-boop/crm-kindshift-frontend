import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Mail, Lock } from "lucide-react";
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
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password, role);
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } catch {
      toast.error("Login failed — check your credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) { toast.error("Enter your email"); return; }
    setForgotLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      if (!res.ok) { toast.error("Email not found"); return; }
      toast.success("Password reset link sent to your email!");
      setShowForgot(false);
      setForgotEmail("");
    } catch {
      toast.error("Server error. Try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  if (showForgot) {
    return (
      <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-primary/30 blur-3xl animate-aurora" />
          <div className="absolute -bottom-32 -right-24 h-[480px] w-[480px] rounded-full bg-accent/30 blur-3xl animate-aurora" />
        </div>
        <div className="absolute top-4 right-4 z-10"><ThemeToggle /></div>
        <form onSubmit={handleForgot} className="relative z-10 w-full max-w-md glass-strong rounded-3xl p-8 animate-fade-up space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-11 w-11 rounded-2xl bg-[var(--gradient-primary)] grid place-items-center shadow-[var(--glow-primary)]">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Pulse CRM</h1>
              <p className="text-xs text-muted-foreground">Password Reset</p>
            </div>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">Forgot password?</h2>
          <p className="text-sm text-muted-foreground">Enter your email and we'll send you a reset link.</p>
          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input id="forgot-email" type="email" placeholder="you@company.com"
                value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)}
                className="pl-9 bg-background/50" />
            </div>
          </div>
          <Button type="submit" disabled={forgotLoading} className="w-full btn-gradient border-0 h-11 text-sm font-medium">
            {forgotLoading ? "Sending…" : "Send reset link"}
          </Button>
          <button type="button" onClick={() => setShowForgot(false)} className="w-full text-xs text-primary hover:underline text-center">
            Back to login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-primary/30 blur-3xl animate-aurora" />
        <div className="absolute -bottom-32 -right-24 h-[480px] w-[480px] rounded-full bg-accent/30 blur-3xl animate-aurora" />
        <div className="absolute top-1/3 right-1/4 h-[260px] w-[260px] rounded-full bg-[oklch(0.7_0.2_320)]/25 blur-3xl animate-float-slow" />
      </div>
      <div className="absolute top-4 right-4 z-10"><ThemeToggle /></div>

      <form onSubmit={submit} className="relative z-10 w-full max-w-md glass-strong rounded-3xl p-8 animate-fade-up">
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
              <button type="button" onClick={() => setShowForgot(true)} className="text-xs text-primary hover:underline">Forgot?</button>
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
                <button key={r} type="button" onClick={() => setRole(r)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium capitalize transition ${role === r ? "border-transparent btn-gradient" : "border-border bg-background/40 hover:bg-accent/40"}`}>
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
        </div>
      </form>
    </div>
  );
}