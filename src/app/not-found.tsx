import Link from "next/link";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <Logo />
      <h1 className="mt-8 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">
        This page doesn&apos;t exist or has been moved.
      </p>
      <Button asChild className="mt-6">
        <Link href="/households">Go to your carts</Link>
      </Button>
    </main>
  );
}
