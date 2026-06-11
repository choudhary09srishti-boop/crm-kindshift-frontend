import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { Section } from "@/components/dashboard/section";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/_authed/settings")({
  head: () => ({ meta: [{ title: "Settings — Pulse CRM" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [department, setDepartment] = useState(user?.department || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  if (!user) return null;

  const handleSaveProfile = () => {
    const updated = { ...user, name, email, department };
    localStorage.setItem("crm-user", JSON.stringify(updated));
    toast.success("Profile saved successfully!");
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword) {
      toast.error("Please fill both password fields.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    toast.success("Password changed successfully!");
    setCurrentPassword("");
    setNewPassword("");
  };

  return (
    <>
      <TopBar title="Settings" />
      <div className="p-4 sm:p-6 grid gap-6 lg:grid-cols-2">

        {/* Profile Section */}
        <Section title="Profile" description="Update your account details">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Department</Label>
              <Input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Input
                value={user.role}
                disabled
                className="bg-background/50 capitalize"
              />
            </div>
            <Button onClick={handleSaveProfile} className="btn-gradient border-0">
              Save changes
            </Button>
          </div>
        </Section>

        {/* Change Password Section */}
        <Section title="Change Password" description="Update your login password">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Current Password</Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bg-background/50"
                placeholder="Enter current password"
              />
            </div>
            <div className="space-y-1.5">
              <Label>New Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-background/50"
                placeholder="Enter new password"
              />
            </div>
            <Button onClick={handleChangePassword} className="btn-gradient border-0">
              Change Password
            </Button>
          </div>
        </Section>

        {/* Appearance Section */}
        <Section title="Appearance" description="Theme & display preferences">
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/40 p-3">
              <div>
                <p className="text-sm font-medium">Dark mode</p>
                <p className="text-xs text-muted-foreground">Glowing navy + violet glass panels</p>
              </div>
              <Switch
                checked={theme === "dark"}
                onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
              />
            </div>
          </div>
        </Section>

      </div>
    </>
  );
}