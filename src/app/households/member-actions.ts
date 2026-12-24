"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  addHouseholdMember,
  removeHouseholdMember,
} from "@/lib/households-api";

const idSchema = z.string().regex(/^[a-f\d]{24}$/i);
const emailSchema = z.string().trim().toLowerCase().email();

export interface MemberActionResult {
  error?: string;
}

function toMessage(error: unknown, fallback: string): string {
  return error instanceof Error
    ? error.message.replace(/ \(HTTP \d+\)$/, "")
    : fallback;
}

export async function addMemberAction(
  householdId: string,
  email: string,
): Promise<MemberActionResult> {
  const parsedEmail = emailSchema.safeParse(email);

  if (!idSchema.safeParse(householdId).success) {
    return { error: "Please select a household first." };
  }

  if (!parsedEmail.success) {
    return { error: "Enter a valid email address." };
  }

  try {
    await addHouseholdMember(householdId, parsedEmail.data);
    revalidatePath("/households");
    return {};
  } catch (error: unknown) {
    return { error: toMessage(error, "Unable to add that person right now.") };
  }
}

export async function removeMemberAction(
  householdId: string,
  memberId: string,
): Promise<MemberActionResult> {
  if (
    !idSchema.safeParse(householdId).success ||
    !idSchema.safeParse(memberId).success
  ) {
    return { error: "Unable to remove that person." };
  }

  try {
    await removeHouseholdMember(householdId, memberId);
    revalidatePath("/households");
    return {};
  } catch (error: unknown) {
    return { error: toMessage(error, "Unable to remove that person.") };
  }
}
