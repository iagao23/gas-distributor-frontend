"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Package,
  Truck,
  Flame,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { ROUTES } from "@/constants/routes";

const navItems = [
  { href: ROUTES.dashboard, label: "Dashboard", icon: LayoutDashboard },
  { href: ROUTES.pedidos, label: "Pedidos", icon: ShoppingCart },
  { href: ROUTES.clientes, label: "Clientes", icon: Users },
  { href: ROUTES.estoque, label: "Estoque", icon: Package },
  { href: ROUTES.entregadores, label: "Entregadores", icon: Truck },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-slate-900 text-white min-h-screen shrink-0">
      <div className="flex items-center gap-2 px-5 py-5 border-b border-slate-700">
        <Flame className="h-6 w-6 text-orange-400" />
        <span className="font-bold text-lg tracking-tight">GasDistributor</span>
      </div>
      <nav className="flex-1 py-4 px-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-1 transition-colors",
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
