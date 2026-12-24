"use client";

import { useActionState } from "react";

import {
  authenticate,
  type LoginFormState,
} from "@/app/(commonLayout)/login/actions";
import { AuthForm } from "@/components/auth-form";

const fields = [
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "current-password",
  },
];

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginFormState, FormData>(
    authenticate,
    undefined,
  );

  return (
    <AuthForm
      title="Sign in"
      description="Welcome back to your shared shopping carts."
      fields={fields}
      action={action}
      pending={pending}
      submitLabel="Sign in"
      pendingLabel="Signing in..."
      message={state?.message}
      errors={state?.errors}
      footer={{
        text: "New to HomeCart?",
        href: "/signup",
        link: "Create account",
      }}
    />
  );
}
