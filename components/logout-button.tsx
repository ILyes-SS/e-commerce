"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { DoorOpen } from "lucide-react";

export function LogoutButton(props: React.ComponentProps<typeof Button>) {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <Button variant="ghost" {...props} onClick={logout}>
      <DoorOpen className="h-4 w-4" /> Logout
    </Button>
  );
}
