import Link from "next/link";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface AuthField {
  name: string;
  label: string;
  type: string;
  autoComplete: string;
}

interface AuthFormProps {
  title: string;
  description: string;
  fields: readonly AuthField[];
  action: (formData: FormData) => void;
  pending: boolean;
  submitLabel: string;
  pendingLabel: string;
  message?: string;
  errors?: Partial<Record<string, string[]>>;
  values?: Partial<Record<string, string>>;
  footer: { text: string; href: string; link: string };
}

export function AuthForm(props: AuthFormProps) {
  return (
    <>
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-semibold tracking-tight">{props.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {props.description}
        </p>

        <form className="mt-6 space-y-4" action={props.action}>
          <FormError message={props.message} />
          {props.fields.map((field) => {
            const error = props.errors?.[field.name]?.[0];

            return (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  defaultValue={props.values?.[field.name] ?? ""}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${field.name}-error` : undefined}
                  required
                />
                {error && (
                  <p
                    id={`${field.name}-error`}
                    className="text-sm text-destructive"
                  >
                    {error}
                  </p>
                )}
              </div>
            );
          })}
          <Button type="submit" disabled={props.pending} className="w-full">
            {props.pending ? props.pendingLabel : props.submitLabel}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {props.footer.text}{" "}
        <Link
          href={props.footer.href}
          className="font-medium text-brand-strong underline-offset-4 hover:underline"
        >
          {props.footer.link}
        </Link>
      </p>
    </>
  );
}
