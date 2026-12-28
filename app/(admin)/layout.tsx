import type { Metadata } from "next";
import "../globals.css";
import { redirect } from "next/navigation";
import { fontVariables } from "@/lib/fonts";
import { isAdmin } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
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
          <SidebarInset>
            <header className="flex h-14 items-center gap-4 border-b px-6">
              <SidebarTrigger className="-ml-2" />
            </header>
            <main className="flex-1">
              {children}
            </main>
          </SidebarInset>
        </SidebarProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
