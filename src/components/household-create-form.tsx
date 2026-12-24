"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import {
  createHouseholdAction,
  type CreateHouseholdFormState,
} from "@/app/households/actions";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toDisplayError } from "@/lib/utils";

export function HouseholdCreateForm({ onCreated }: { onCreated?: () => void }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<
    CreateHouseholdFormState,
    FormData
  >(createHouseholdAction, undefined);

  useEffect(() => {
    if (state?.createdAt) {
      // The newest household comes first, so the plain page shows it.
      router.push("/households");
      router.refresh();
      onCreated?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per creation
  }, [state?.createdAt]);

  return (
    <form action={formAction}>
      <FormError
        message={
          state?.fieldErrors?.name?.[0] ??
          (state?.error && toDisplayError(state.error))
        }
      />
      <div className="space-y-2">
        <Label htmlFor="household-name">Household name</Label>
        <Input
          id="household-name"
          name="name"
          placeholder="Our home"
          maxLength={100}
          required
        />
      </div>
      <Button type="submit" disabled={pending} className="mt-4 w-full">
        {pending ? "Creating..." : "Create household"}
      </Button>
    </form>
  );
}
