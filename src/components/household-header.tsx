"use client";

import { Check, ChevronDown, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { HouseholdCreateForm } from "@/components/household-create-form";
import { Dialog } from "@/components/ui/dialog";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";

interface HouseholdHeaderProps {
  households: { id: string; name: string }[];
  selectedId: string;
}

export function HouseholdHeader({
  households,
  selectedId,
}: HouseholdHeaderProps) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const selected = households.find(({ id }) => id === selectedId);

  // Pick up changes made on another device when the app is opened again.
  useEffect(() => {
    function refresh() {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }

    document.addEventListener("visibilitychange", refresh);

    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);

  return (
    <>
      <h1 className="min-w-0">
        <Menu>
          <MenuTrigger className="-ml-2 inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-lg px-2 text-left text-2xl font-semibold tracking-tight outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-3xl">
            <span className="min-w-0 break-words">{selected?.name}</span>
            <ChevronDown className="size-5 shrink-0 text-muted-foreground" />
            <span className="sr-only">, switch household</span>
          </MenuTrigger>
          <MenuContent align="start" className="max-w-80 min-w-60">
            {households.map((household) => (
              <MenuItem
                key={household.id}
                onSelect={() =>
                  router.push(`/households?household=${household.id}`)
                }
              >
                <span className="min-w-0 flex-1 break-words">
                  {household.name}
                </span>
                {household.id === selectedId && (
                  <Check className="text-brand-strong" />
                )}
              </MenuItem>
            ))}
            <MenuSeparator />
            <MenuItem onSelect={() => setCreateOpen(true)}>
              <Plus />
              New household
            </MenuItem>
          </MenuContent>
        </Menu>
      </h1>

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="New household"
        description="A household has its own people and carts."
      >
        <HouseholdCreateForm onCreated={() => setCreateOpen(false)} />
      </Dialog>
    </>
  );
}
