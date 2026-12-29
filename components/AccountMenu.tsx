"use client";
import Link from "next/link";
import { HistoryIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { LogoutButton } from "./logout-button";

const AccountMenu = ({
  initial,
  avatarUrl,
}: {
  initial: string;
  avatarUrl?: string;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger aria-label="Your account" className="rounded-full">
      <Avatar>
        <AvatarImage src={avatarUrl} alt="" />
        <AvatarFallback>{initial}</AvatarFallback>
      </Avatar>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem asChild>
        <Link href="/history" className="px-3 py-2">
          <HistoryIcon /> Order history
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <LogoutButton />
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

export default AccountMenu;
