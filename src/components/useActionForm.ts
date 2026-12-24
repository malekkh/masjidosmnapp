"use client";

import { startTransition, useActionState, type FormEvent } from "react";

/** The state every dashboard form action returns. */
export type FormActionState = {
  error?: string;
  success?: boolean;
  /** Set on a successful create; key the fields on it to clear the form after each save. */
  savedAt?: number;
};

/**
 * Like useActionState, but the form keeps what the user typed when the action returns an error.
 * React 19 resets a form after its action completes, even when the action reports a validation
 * error; submitting through onSubmit avoids that. `action` stays on the form so it still works
 * before JavaScript loads.
 */
export function useActionForm(
  action: (state: FormActionState, formData: FormData) => Promise<FormActionState>,
  initialState: FormActionState = {},
) {
  const [state, formAction, pending] = useActionState(action, initialState);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, pending, formProps: { action: formAction, onSubmit } };
}
