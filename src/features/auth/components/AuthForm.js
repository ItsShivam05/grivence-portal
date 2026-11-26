"use client";

import { useActionState, useEffect, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";
import { useRefreshUser } from "../useCurrentUser";
import { useToast } from "@/context/ToastContext";

/**
 * Reusable, config-driven auth form.
 * - Uncontrolled inputs (values read from FormData on submit)
 * - Zod validation on the client for instant feedback
 * - Server Action via useActionState for the real submission
 */
export default function AuthForm({ fields, schema, action, submitLabel, successMessage }) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  const [clientErrors, setClientErrors] = useState({});
  const router = useRouter();
  const refreshUser = useRefreshUser();
  const { notify } = useToast();

  // Side effect after a successful action: refresh session state + navigate.
  useEffect(() => {
    if (state.ok && state.redirectTo) {
      refreshUser();
      notify(successMessage);
      router.push(state.redirectTo);
    }
  }, [state, router, refreshUser, notify, successMessage]);

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setClientErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setClientErrors({});
    startTransition(() => formAction(formData));
  }

  const errors = { ...state.errors, ...clientErrors };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {state.message && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {state.message}
        </p>
      )}
      {fields.map(({ name, ...rest }) => (
        <Field key={name} name={name} error={errors[name]} {...rest} />
      ))}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Please wait…" : submitLabel}
      </Button>
    </form>
  );
}
