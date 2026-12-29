"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Warehouse,
} from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

const navigationItems = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Orders", href: "/orders", icon: ShoppingCart },
  { title: "Catalogue", href: "/products-management", icon: Package },
  { title: "Stock", href: "/stock", icon: Warehouse },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-5 font-heading text-lg font-bold">
        Shop admin
      </SidebarHeader>
      <SidebarContent className="px-2">
        <nav aria-label="Admin">
          <SidebarMenu>
            {navigationItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  size="lg"
                  isActive={pathname === item.href}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpenMobile(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <LogoutButton className="h-11 justify-start hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
