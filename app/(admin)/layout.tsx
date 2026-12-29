import type { Metadata } from "next";
import "../globals.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { fontVariables } from "@/lib/fonts";
import { isAdmin } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: "Admin | E-Commerce Store",
  description: "Manage your e-commerce products",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (!(await isAdmin())) redirect("/");

  return (
    <html lang="en" className={fontVariables}>
      <body className="antialiased font-sans bg-background">
        <SidebarProvider>
          <AdminSidebar />
          {/* min-w-0 lets wide content scroll inside the page instead of stretching it */}
          <SidebarInset className="min-w-0">
            <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background px-3 sm:px-5">
              <SidebarTrigger className="size-10" />
              <Link
                href="/"
                className="inline-flex h-10 items-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-accent"
              >
                View shop <ExternalLink className="size-4" />
              </Link>
            </header>
            {children}
          </SidebarInset>
        </SidebarProvider>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
