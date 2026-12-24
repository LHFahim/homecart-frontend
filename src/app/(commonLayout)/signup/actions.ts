"use server";

import { AuthError } from "next-auth";
import { z } from "zod";

import { signIn } from "@/auth";

const signupSchema = z.object({
  firstName: z.string().trim().min(1, { message: "Enter your first name." }),
  lastName: z.string().trim().min(1, { message: "Enter your last name." }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "Enter a valid email address." }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters." })
    .max(72, { message: "Password is too long." }),
});

type SignupField = keyof z.infer<typeof signupSchema>;

export type SignupFormState =
  | {
      errors?: Partial<Record<SignupField, string[]>>;
      message?: string;
      values?: Partial<Record<SignupField, string>>;
    }
  | undefined;

export async function register(
  _previousState: SignupFormState,
  formData: FormData,
): Promise<SignupFormState> {
  const raw = {
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  const parsed = signupSchema.safeParse({
    ...raw,
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Please correct the highlighted fields.",
      values: raw,
    };
  }

  const baseUrl = process.env.AUTH_API_BASE_URL;

  if (!baseUrl) {
    return { message: "Sign up is not available right now.", values: raw };
  }

  try {
    const response = await fetch(
      new URL(
        "auth/register/email",
        baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`,
      ),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as {
        message?: unknown;
      } | null;
      const message = Array.isArray(payload?.message)
        ? payload.message[0]
        : payload?.message;

      return {
        message:
          response.status < 500 && typeof message === "string"
            ? message
            : "Unable to create your account right now. Please try again.",
        values: raw,
      };
    }
  } catch {
    return {
      message: "Unable to create your account right now. Please try again.",
      values: raw,
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/households",
    });
  } catch (error: unknown) {
    if (error instanceof AuthError) {
      return {
        message: "Your account was created. Please sign in.",
        values: raw,
      };
    }

    throw error;
  }
}
