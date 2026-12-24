"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";

import {
  addMemberAction,
  removeMemberAction,
} from "@/app/households/member-actions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog, FormError } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Household } from "@/lib/households-api";
import { toDisplayError } from "@/lib/utils";

interface HouseholdMembersProps {
  household: Household;
  currentUserId: string;
}

interface Person {
  id: string;
  name: string;
  isOwner: boolean;
}

function getPeople(household: Household, currentUserId: string): Person[] {
  const ownerId =
    typeof household.createdBy === "string" ? household.createdBy : "";
  const members = household.members ?? [];
  // The creator has access even when they are missing from the member list.
  const everyone = members.some((member) => member.id === ownerId)
    ? members
    : [{ id: ownerId, name: household.ownerName }, ...members];

  return everyone
    .map((member) => ({
      id: member.id,
      isOwner: member.id === ownerId,
      name:
        member.id === currentUserId
          ? "You"
          : member.name ||
            (member.id === ownerId ? "Household owner" : "Unnamed member"),
    }))
    .sort((a, b) => Number(b.isOwner) - Number(a.isOwner));
}

export function HouseholdMembers({
  household,
  currentUserId,
}: HouseholdMembersProps) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [removing, setRemoving] = useState<Person | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canManage = household.createdBy === currentUserId;
  const people = getPeople(household, currentUserId);

  async function run(
    action: () => Promise<{ error?: string }>,
    onDone: () => void,
  ) {
    setError(null);
    setPending(true);

    const result = await action().catch(() => ({
      error: "Something went wrong. Please try again.",
    }));

    setPending(false);

    if (result.error) {
      setError(toDisplayError(result.error));
    } else {
      onDone();
    }
  }

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));

    void run(
      () => addMemberAction(household.id, email),
      () => setInviteOpen(false),
    );
  }

  return (
    <section aria-labelledby="people-title">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 id="people-title" className="text-lg font-semibold">
          People
        </h2>
        {canManage && (
          <Button
            variant="outline"
            onClick={() => {
              setError(null);
              setInviteOpen(true);
            }}
          >
            <UserPlus />
            Add person
          </Button>
        )}
      </div>

      <ul className="mt-3 divide-y rounded-2xl border bg-card shadow-sm">
        {people.map((person) => (
          <li
            key={person.id}
            className="flex min-h-15 items-center gap-3 px-4 py-2"
          >
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold text-muted-foreground uppercase"
            >
              {person.name.charAt(0)}
            </span>
            <span className="min-w-0 flex-1 break-words">
              <span className="block font-medium">{person.name}</span>
              {person.isOwner && (
                <span className="block text-sm text-muted-foreground">
                  Owner
                </span>
              )}
            </span>
            {canManage && !person.isOwner && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Remove ${person.name}`}
                className="text-muted-foreground"
                onClick={() => {
                  setError(null);
                  setRemoving(person);
                }}
              >
                Remove
              </Button>
            )}
          </li>
        ))}
      </ul>

      <Dialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        title="Add a person"
        description="They need a HomeCart account first. They will see every cart in this household."
      >
        <form onSubmit={handleAdd}>
          <FormError message={error} />
          <div className="space-y-2">
            <Label htmlFor="member-email">Their email</Label>
            <Input
              id="member-email"
              name="email"
              type="email"
              autoComplete="off"
              required
            />
          </div>
          <Button type="submit" disabled={pending} className="mt-4 w-full">
            {pending ? "Adding..." : "Add to household"}
          </Button>
        </form>
      </Dialog>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={() => setRemoving(null)}
        title={`Remove ${removing?.name ?? "person"}?`}
        description={`They will lose access to ${household.name} and its carts.`}
        confirmLabel="Remove"
        pending={pending}
        error={error}
        onConfirm={() => {
          if (removing) {
            void run(
              () => removeMemberAction(household.id, removing.id),
              () => setRemoving(null),
            );
          }
        }}
      />
    </section>
  );
}
