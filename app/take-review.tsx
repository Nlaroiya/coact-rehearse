"use client";

import { CRITIQUE_WARN_BYTES, type RecordingFormat, type TimingLog } from "@/lib/take";

export type Take = {
  url: string; // the self-tape, as a temporary in-browser address
  tape: Blob;
  tapeFormat: RecordingFormat;
  filename: string;
  number: number;
  // Kept in memory (never uploaded yet) for the performance notes in Task 5.
  critique: { audio: Blob; format: RecordingFormat; timing: TimingLog };
};

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

type Props = { take: Take; onRetake: () => void; onDiscard: () => void };

export default function TakeReview({ take, onRetake, onDiscard }: Props) {
  const tooBig = take.critique.audio.size > CRITIQUE_WARN_BYTES;
  return (
    <div className="card fade-in flex flex-col gap-4 p-4" data-testid="take-review">
      <div className="flex items-baseline justify-between">
        <h3 className="text-lg font-semibold tracking-tight">Take {take.number}</h3>
        <span className="text-xs text-muted">
          {take.tapeFormat.label} · {formatSize(take.tape.size)}
        </span>
      </div>
      {/* Not mirrored: this is exactly what casting will see. */}
      <video src={take.url} controls playsInline className="w-full rounded-xl bg-black" data-testid="take-video" />
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <a
          href={take.url}
          download={take.filename}
          className="btn btn-primary"
        >
          Download
        </a>
        <button onClick={onRetake} className="btn btn-ghost">
          Retake
        </button>
        <button onClick={onDiscard} className="btn btn-ghost">
          Discard
        </button>
        <span className="text-xs text-muted" data-testid="take-filename">
          {take.filename}
        </span>
      </div>
      <p className={`text-xs ${tooBig ? "text-accent" : "text-muted"}`} data-testid="critique-info">
        Audio for performance notes: {formatSize(take.critique.audio.size)} ({take.critique.format.label}),{" "}
        {take.critique.timing.lines.length} lines timed. Kept on this device only.
        {tooBig && " It's over 4 MB, so notes may be slow or fail. Try recording one scene at a time."}
      </p>
      <details className="text-xs text-muted">
        <summary className="cursor-pointer">Line timing</summary>
        <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-background p-2" data-testid="timing-json">
          {JSON.stringify(take.critique.timing, null, 2)}
        </pre>
      </details>
    </div>
  );
}
