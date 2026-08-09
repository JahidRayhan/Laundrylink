import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Shirt,
  Package,
  ShieldCheck,
  MapPinned,
  Settings,
  LogOut,
  Star,
  Store,
  Users,
  Wallet,
  BarChart3,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/redux";
import { logout } from "../store/authSlice";
import NotificationBell from "./NotificationBell";

interface NavLinkDef {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const SHOP_LINKS: NavLinkDef[] = [
  { to: "/shop", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/shop/services", label: "Services", icon: Shirt },
  { to: "/shop/orders", label: "Orders", icon: Package },
  { to: "/shop/reviews", label: "Reviews", icon: Star },
  { to: "/shop/settings", label: "Shop Settings", icon: Store },
];

const ADMIN_LINKS: NavLinkDef[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/verification", label: "Verification", icon: ShieldCheck },
  { to: "/admin/zones", label: "Delivery Zones", icon: MapPinned },
  { to: "/admin/ledger", label: "Settlement Ledger", icon: Wallet },
  { to: "/admin/users", label: "Users", icon: Users },
];

const SUPER_ADMIN_LINKS: NavLinkDef[] = [
  { to: "/super-admin", label: "Platform Settings", icon: Settings, end: true },
  { to: "/super-admin/analytics", label: "Analytics", icon: BarChart3 },
];

const ROLE_LABELS: Record<string, string> = {
  shop_owner: "Shop dashboard",
  admin: "Admin dashboard",
  super_admin: "Super admin dashboard",
};

export default function Layout() {
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const links =
    user?.role === "shop_owner"
      ? SHOP_LINKS
      : user?.role === "admin"
      ? ADMIN_LINKS
      : user?.role === "super_admin"
      ? SUPER_ADMIN_LINKS
      : [];

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-paper">
      <aside className="w-60 shrink-0 border-r border-line bg-surface flex flex-col">
        <div className="px-5 py-5 border-b border-line">
          <div className="font-display font-bold text-lg text-denim-600 tracking-tight">
            LaundryLink
          </div>
          <div className="text-xs text-ink-soft mt-0.5">
            {user?.role ? ROLE_LABELS[user.role] : ""}
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-card text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-denim-50 text-denim-600"
                    : "text-ink-soft hover:bg-ink/5 hover:text-ink"
                }`
              }
            >
              <Icon size={16} strokeWidth={2} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-line">
          <div className="px-3 py-2 mb-1">
            <div className="text-sm font-medium text-ink truncate">{user?.fullName}</div>
            <div className="text-xs text-ink-soft truncate">{user?.email}</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-card text-sm font-medium text-ink-soft hover:bg-danger/10 hover:text-danger transition-colors"
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 shrink-0 border-b border-line bg-surface flex items-center justify-end px-6">
          <NotificationBell />
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-8 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
