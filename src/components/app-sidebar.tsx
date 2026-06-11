import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  FileText,
  ListChecks,
  BarChart3,
  Users,
  Building2,
  Settings,
  LogOut,
  Sparkles,
  UserCircle,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth, type Role } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Item = { title: string; url: string; icon: typeof LayoutDashboard; roles: Role[] };

const NAV: Item[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, roles: ["employee", "manager", "admin"] },
  { title: "Reports", url: "/reports", icon: FileText, roles: ["employee", "manager", "admin"] },
  { title: "Tasks", url: "/tasks", icon: ListChecks, roles: ["employee", "manager", "admin"] },
  { title: "Analytics", url: "/analytics", icon: BarChart3, roles: ["manager", "admin"] },
  { title: "Employees", url: "/employees", icon: Users, roles: ["admin"] },
  { title: "Departments", url: "/departments", icon: Building2, roles: ["admin"] },
  { title: "Profile", url: "/profile", icon: UserCircle, roles: ["employee", "manager", "admin"] },
  { title: "Settings", url: "/settings", icon: Settings, roles: ["employee", "manager", "admin"] },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const { user, logout } = useAuth();

  if (!user) return null;
  const items = NAV.filter((i) => i.roles.includes(user.role));
  const initials = user.name.split(" ").map((n) => n[0]).slice(0, 2).join("");

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2">
          <div
            className="h-9 w-9 shrink-0 rounded-xl grid place-items-center"
            style={{
              background: "linear-gradient(135deg, #7c3aed, #2563eb)",
              boxShadow: "0 0 12px rgba(124,58,237,0.4)",
            }}
          >
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold gradient-text">Pulse CRM</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Daily Reports</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = pathname === item.url || pathname.startsWith(item.url + "/");
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                      <Link to={item.url} className="flex items-center gap-2">
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2 px-2 py-2">
          <Avatar className="h-9 w-9 ring-2 ring-[color-mix(in_oklab,var(--primary)_40%,transparent)]">
            <AvatarFallback
              className="text-white text-xs font-semibold"
              style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <Badge variant="secondary" className="mt-0.5 h-4 px-1.5 text-[10px] capitalize">
                {user.role}
              </Badge>
            </div>
          )}
          {!collapsed && <ThemeToggle />}
        </div>
        <Button
          variant="ghost"
          onClick={logout}
          className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && "Sign out"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}