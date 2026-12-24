"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <div className="mx-auto max-w-sm py-16 text-center">
      <h1 className="text-xl font-semibold tracking-tight">
        Something went wrong
      </h1>
      <p className="mt-2 mb-6 text-muted-foreground">
        Your carts are safe. Check your connection and try again.
      </p>
      <Button onClick={() => unstable_retry()}>Try again</Button>
    </div>
  );
}
