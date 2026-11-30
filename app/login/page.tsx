"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, {});

  return (
    <div className="flex flex-1 items-center justify-center px-4">
      <form action={formAction} className="card fade-in flex w-full max-w-sm flex-col gap-5 p-8">
        <div>
          <p className="text-sm font-semibold tracking-tight">
            Coact <span className="text-accent">Rehearse</span>
          </p>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">Enter passcode</h1>
        </div>
        <input
          type="password"
          name="passcode"
          required
          autoFocus
          autoComplete="current-password"
          aria-label="Passcode"
          className="input py-2.5"
        />
        {state.error && (
          <p role="alert" className="text-sm text-recording">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} className="btn btn-primary py-2.5">
          {pending ? "Checking…" : "Unlock"}
        </button>
      </form>
    </div>
  );
}
