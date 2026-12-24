"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
  register,
  type SignupFormState,
} from "@/app/(commonLayout)/signup/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <Card className="overflow-hidden rounded-3xl border-white/15 bg-slate-900/70 py-0 text-slate-100 shadow-[0_20px_80px_rgba(2,132,199,0.25)] backdrop-blur-sm">
      <CardHeader className="gap-3 px-8 pt-8 pb-0">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-300">
          HomeCart
        </p>
        <CardTitle className="text-3xl font-bold text-white tracking-tight">
          Create your account
        </CardTitle>
        <CardDescription className="text-base text-slate-300">
          Each person in your home signs up once, then shares the same carts.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-8 py-6">
        <form className="space-y-4" action={formAction}>
          {fields.map((field) => {
            const error = state?.errors?.[field.name]?.[0];

            return (
              <div key={field.name} className="space-y-1.5">
                <Label
                  htmlFor={field.name}
                  className="text-base text-slate-100"
                >
                  {field.label}
                </Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  minLength={field.name === "password" ? 8 : undefined}
                  defaultValue={state?.values?.[field.name] ?? ""}
                  required
                  className="h-12 rounded-xl border-slate-700 bg-slate-950 px-4 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-cyan-400 focus-visible:ring-cyan-400/35"
                />
                {error && <p className="text-sm text-red-300">{error}</p>}
              </div>
            );
          })}

          {state?.message && (
            <p role="alert" className="text-sm font-medium text-red-300">
              {state.message}
            </p>
          )}

          <Button
            type="submit"
            disabled={pending}
            className="mt-2 h-12 w-full rounded-xl bg-cyan-400 text-base font-semibold text-slate-950 hover:bg-cyan-300"
          >
            {pending ? "Creating account..." : "Create Account"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-white/10 bg-transparent px-8 py-6">
        <p className="text-center text-base text-slate-300">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-cyan-300 transition hover:text-cyan-200"
          >
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
