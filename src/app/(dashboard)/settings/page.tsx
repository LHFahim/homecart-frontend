import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { NotificationSettingsPanel } from "@/components/notification-settings-panel";
import { getSession } from "@/lib/session";

export default async function SettingsPage() {
  const session = await getSession();

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/households"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Carts
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Settings
      </h1>

      <section className="mt-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="font-semibold">Account</h2>
        <p className="mt-1 text-sm text-muted-foreground">Signed in as</p>
        <p className="mt-0.5 break-all">{session?.user?.email}</p>
      </section>

      <NotificationSettingsPanel />
    </div>
  );
}
