"use client";

import { Users } from "lucide-react";
import { useState } from "react";

import {
  addMemberAction,
  removeMemberAction,
} from "@/app/households/member-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Household } from "@/lib/households-api";

interface HouseholdMembersProps {
  household: Household;
  currentUserId: string;
}

export function HouseholdMembers({
  household,
  currentUserId,
}: HouseholdMembersProps) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwner = household.createdBy === currentUserId;
  const members = household.members ?? [];

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const result = await addMemberAction(household.id, email);

    if (result.error) {
      setError(result.error);
    } else {
      setEmail("");
    }

    setPending(false);
  }

  async function handleRemove(memberId: string, name: string) {
    if (!window.confirm(`Remove ${name} from ${household.name}?`)) {
      return;
    }

    setError(null);
    setPending(true);

    const result = await removeMemberAction(household.id, memberId);

    if (result.error) {
      setError(result.error);
    }

    setPending(false);
  }

  return (
    <div className="mt-5 space-y-3">
      <h4 className="inline-flex items-center gap-2 font-heading text-xl text-[#3a304d]">
        <Users className="size-5 text-[#4c9ab0]" />
        People
      </h4>

      <ul className="space-y-2">
        {members.map((member) => {
          const isMemberOwner = member.id === household.createdBy;
          const name =
            member.id === currentUserId
              ? "You"
              : member.name || (isMemberOwner ? "Owner" : "Member");

          return (
            <li
              key={member.id}
              className="flex min-h-10 items-center justify-between gap-3 text-sm text-[#4b4161]"
            >
              <span className="min-w-0 break-words">
                {name}
                {isMemberOwner && name !== "Owner" ? " (owner)" : ""}
              </span>
              {isOwner && !isMemberOwner && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleRemove(member.id, name)}
                  disabled={pending}
                  className="h-9 rounded-2xl border-[#efc6d5] bg-white px-4 text-xs font-semibold text-[#8a3e61]"
                >
                  Remove
                </Button>
              )}
            </li>
          );
        })}
      </ul>

      {isOwner && (
        <form className="space-y-2" onSubmit={handleAdd}>
          <Label htmlFor="member-email" className="text-[#4b4161]">
            Add someone by email
          </Label>
          <div className="flex gap-2">
            <Input
              id="member-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="They need an account first"
              required
              className="h-11 min-w-0 rounded-2xl border-[#e8cfe5] bg-white px-4 text-[#3d3550]"
            />
            <Button
              type="submit"
              disabled={pending}
              className="h-11 rounded-2xl border-0 bg-[linear-gradient(120deg,#d8f3ff,#e9f6ef)] px-5 font-semibold text-[#2f5466]"
            >
              {pending ? "Saving..." : "Add"}
            </Button>
          </div>
        </form>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-[#efb8c8] bg-[#fff2f7] px-3 py-2 text-sm text-[#953f63]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
