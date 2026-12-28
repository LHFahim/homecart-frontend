"use client";

import { LogOut, Settings, Spade } from "lucide-react";
import Link from "next/link";

import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";

interface UserMenuProps {
  email: string;
  signOutAction: () => Promise<void>;
}

export function UserMenu({ email, signOutAction }: UserMenuProps) {
  return (
    <Menu>
      <MenuTrigger
        aria-label="Account menu"
        className="grid size-11 place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand-strong uppercase">
          {email.charAt(0) || "?"}
        </span>
      </MenuTrigger>
      <MenuContent align="end" className="max-w-72">
        <p className="px-2.5 py-2 text-sm">
          <span className="block text-muted-foreground">Signed in as</span>
          <span className="block font-medium break-all">{email}</span>
        </p>
        <MenuSeparator />
        <MenuItem asChild>
          <Link href="/games/call-break">
            <Spade />
            Call Break
          </Link>
        </MenuItem>
        <MenuItem asChild>
          <Link href="/settings">
            <Settings />
            Settings
          </Link>
        </MenuItem>
        <MenuItem onSelect={() => void signOutAction()}>
          <LogOut />
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
