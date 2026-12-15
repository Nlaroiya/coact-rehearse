"use client";

import { useState, useSyncExternalStore } from "react";
import { CONTACT_URL, DEMO_SCRIPT } from "@/lib/demo";
import Rehearsal from "./rehearsal";

// Demo mode: the study-room scene, already parsed, with pre-generated voices. Nothing here
// calls the paid APIs; recordings stay in the guest's browser.
const noSubscribe = () => () => {};
export default function DemoWorkspace() {
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [rehearsing, setRehearsing] = useState(false);
  if (!inBrowser) return <div className="shimmer h-40" aria-label="Loading" />;

  return (
    <div className="flex flex-col gap-8">
      <div data-testid="demo-banner" className="card fade-in border-accent/30 bg-accent/5 p-5 text-sm leading-relaxed">
        <p className="font-semibold text-accent">Demo mode</p>
        <p className="mt-1 text-foreground/90">
          This short scene, &ldquo;Study Room&rdquo;, is already loaded with AI voices. Pick your role, press{" "}
          <strong>Start</strong>, and read your lines out loud: the AI reads the other part and moves on when you
          finish (or tap Next line / press Space). Recordings stay on your device.
        </p>
        <p className="mt-2 text-muted">
          Want to use Coact Rehearse with your own audition sides?{" "}
          <a
            href={CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="contact-link"
            className="font-medium text-accent underline underline-offset-4"
          >
            Get in touch on LinkedIn
          </a>
          .
        </p>
      </div>

      <Rehearsal script={DEMO_SCRIPT} pdfName={null} demo onRehearsingChange={setRehearsing} />

      {/* The scene, read-only (hidden while rehearsing, which shows its own copy). */}
      <section className={`flex flex-col gap-4 ${rehearsing ? "hidden" : ""}`}>
        <h2 className="text-lg font-semibold tracking-tight">The scene</h2>
        <ol className="card script-text flex flex-col gap-5 px-6 py-8 text-[15px] leading-relaxed sm:px-12" data-testid="demo-scene">
          {DEMO_SCRIPT.lines.map((line, i) =>
            line.type === "direction" ? (
              <li key={i} className="italic text-muted">
                {line.text}
              </li>
            ) : (
              <li key={i} className="flex flex-col items-center text-center">
                <span className="text-sm font-bold uppercase tracking-widest">{line.speaker}</span>
                {line.parenthetical && <span className="text-muted">({line.parenthetical})</span>}
                <span className="mt-1 max-w-md text-left">{line.text}</span>
              </li>
            ),
          )}
        </ol>
      </section>

      {/* A quiet way back to the full app for the owner (visitors land in the demo). */}
      <footer className={`pb-2 pt-4 text-center text-xs text-muted ${rehearsing ? "hidden" : ""}`}>
        <a href="/login" data-testid="owner-sign-in" className="underline-offset-2 hover:underline">
          Owner sign in
        </a>
      </footer>
    </div>
  );
}
