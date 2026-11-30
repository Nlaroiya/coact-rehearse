import { cookies } from "next/headers";
import { Suspense } from "react";
import { AUTH_COOKIE, sessionRole } from "@/lib/auth";
import DemoWorkspace from "./demo-workspace";
import ScriptEditor from "./script-editor";

// The slim header: wordmark on the left, the four steps of a rehearsal on the right.
const STEPS = ["Script", "Cast", "Rehearse", "Notes"];

export default function Home() {
  return (
    <>
      <header className="border-b border-line/70">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4">
          <span className="text-base font-semibold tracking-tight">
            Coact <span className="text-accent">Rehearse</span>
          </span>
          <ol aria-label="Steps" className="hidden items-center gap-2 text-xs text-muted sm:flex">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="h-px w-4 bg-line" />}
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        {/* Reading the login cookie happens at request time, so it streams in here. */}
        <Suspense fallback={<div className="shimmer h-40" aria-label="Loading" />}>
          <Workspace />
        </Suspense>
      </main>
    </>
  );
}

// Guests (the demo passcode) get the pre-loaded demo scene; the owner gets the full editor.
async function Workspace() {
  const role = await sessionRole((await cookies()).get(AUTH_COOKIE)?.value);
  return role === "guest" ? <DemoWorkspace /> : <ScriptEditor />;
}
