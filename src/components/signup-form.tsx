"use client";

import { useActionState } from "react";

import {
  register,
  type SignupFormState,
} from "@/app/(commonLayout)/signup/actions";
import { AuthForm } from "@/components/auth-form";

const fields = [
  {
    name: "firstName",
    label: "First name",
    type: "text",
    autoComplete: "given-name",
  },
  {
    name: "lastName",
    label: "Last name",
    type: "text",
    autoComplete: "family-name",
  },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
  },
] as const;

export function SignupForm() {
  const [state, formAction, pending] = useActionState<
    SignupFormState,
    FormData
  >(register, undefined);

  return (
    <AuthForm
      title="Create your account"
      description="Everyone in your home signs up once, then shares the same carts."
      fields={fields}
      action={formAction}
      pending={pending}
      submitLabel="Create account"
      pendingLabel="Creating account..."
      message={state?.message}
      errors={state?.errors}
      values={state?.values}
      footer={{
        text: "Already have an account?",
        href: "/login",
        link: "Sign in",
      }}
    />
  );
}
