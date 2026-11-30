"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MAX_CHARS, MAX_PDF_BYTES, MAX_PDF_LABEL } from "@/lib/limits";
import { DEMO_SCRIPT } from "@/lib/demo";
import { ScriptSchema, type Line, type Script } from "@/lib/script-schema";
import Rehearsal from "./rehearsal";

// Old name kept on purpose for storage compatibility: renaming would lose saved data and cached audio.
const STORAGE_KEY = "scene-partner:editor";

const formatMB = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)}KB` : `${(bytes / 1024 / 1024).toFixed(1)}MB`;

type Saved = { source: string; script: Script | null; warnings: string[] };
const EMPTY: Saved = { source: "", script: null, warnings: [] };

// Reads the saved editor state, ignoring anything missing or corrupted.
function loadSaved(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    const script = ScriptSchema.safeParse(raw?.script);
    return {
      source: typeof raw?.source === "string" ? raw.source : "",
      script: script.success ? script.data : null,
      warnings: Array.isArray(raw?.warnings) ? raw.warnings : [],
    };
  } catch {
    return EMPTY;
  }
}

// localStorage only exists in the browser, not on the server that first renders the page.
// This wrapper waits until it's running in the browser before showing the editor.
const noSubscribe = () => () => {};
export default function ScriptEditor() {
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!inBrowser) return <div className="shimmer h-40" aria-label="Loading" />;
  return <Editor />;
}

function Editor() {
  const [state, setState] = useState<Saved>(loadSaved);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rehearsing, setRehearsing] = useState(false);
  const [editing, setEditing] = useState(false); // show the line editor instead of the screenplay view
  const [dragging, setDragging] = useState(false);
  // The chosen PDF lives only in memory; files can't be saved to localStorage.
  const [pdf, setPdf] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { source, script, warnings } = state;

  // Save after every change so a refresh keeps your work.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be full or blocked (e.g. private browsing); the editor still works.
    }
  }, [state]);

  async function handleParse() {
    setParsing(true);
    setError(null);
    try {
      let res: Response;
      if (pdf) {
        // FormData sends the file as raw bytes; the browser sets the Content-Type itself.
        const form = new FormData();
        form.append("file", pdf);
        res = await fetch("/api/parse", { method: "POST", body: form });
      } else {
        res = await fetch("/api/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: source }),
        });
      }
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        setError("Your login has expired. Refresh the page to log in again.");
      } else if (!res.ok || !data) {
        setError(data?.error ?? "Something went wrong. Please try again.");
      } else {
        const { warnings = [], ...rest } = data;
        setState({ source, script: rest, warnings });
      }
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setParsing(false);
    }
  }

  // Checks the file right away so the user doesn't wait for an upload that will be rejected.
  // The server checks again, since browser checks can be bypassed.
  function choosePdf(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError(`"${file.name}" isn't a PDF. Choose a .pdf file, or copy the text and paste it in.`);
    } else if (file.size > MAX_PDF_BYTES) {
      setError(`"${file.name}" is ${formatMB(file.size)}. The limit is ${MAX_PDF_LABEL}; try uploading just your sides.`);
    } else {
      setPdf(file);
      return;
    }
    clearPdf();
  }

  function clearPdf() {
    setPdf(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  function updateLine(index: number, changes: Partial<Line>) {
    if (!script) return;
    const lines = script.lines.map((line, i) => (i === index ? { ...line, ...changes } : line));
    setState({ ...state, script: { ...script, lines } });
  }

  function deleteLine(index: number) {
    if (!script) return;
    const lines = script.lines.filter((_, i) => i !== index);
    setState({ ...state, script: { ...script, lines } });
  }

  // Switching type keeps the data valid: dialogue needs a speaker, directions have none.
  function changeType(index: number, type: Line["type"]) {
    if (type === "direction") {
      updateLine(index, { type, speaker: null, parenthetical: null });
    } else {
      updateLine(index, { type, speaker: script?.characters[0] ?? null });
    }
  }

  function startOver() {
    if (!window.confirm("Clear the script and all your edits?")) return;
    setState(EMPTY);
    setError(null);
    clearPdf();
  }

  const tooLong = source.length > MAX_CHARS;

  return (
    <div className="flex flex-col gap-8">
      <section className="card fade-in flex flex-col gap-4 p-5">
        <div className="flex items-baseline justify-between">
          <label htmlFor="source" className="text-lg font-semibold tracking-tight">
            Your sides
          </label>
          {!script && !source && (
            <button
              onClick={() => setState({ source: "", script: DEMO_SCRIPT, warnings: [] })}
              className="text-sm text-accent underline-offset-4 hover:underline"
            >
              Try a sample scene
            </button>
          )}
        </div>
        <textarea
          id="source"
          value={source}
          onChange={(e) => setState({ ...state, source: e.target.value })}
          rows={10}
          disabled={pdf !== null}
          placeholder="INT. COFFEE SHOP - DAY..."
          className="input script-text p-4 text-sm leading-relaxed disabled:opacity-40"
        />
        {/* Drop a PDF here, or click to choose one. The visible box is the label of the real file input. */}
        <label
          htmlFor="pdf"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!parsing) choosePdf(e.dataTransfer.files?.[0]);
          }}
          className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed px-4 py-6 text-center text-sm transition-colors ${
            dragging ? "border-accent bg-accent/5" : "border-line hover:border-muted"
          }`}
        >
          <span className="text-foreground">
            {pdf ? `${pdf.name} (${formatMB(pdf.size)})` : "Drop a PDF here, or click to choose one"}
          </span>
          <span className="text-xs text-muted">Up to {MAX_PDF_LABEL}</span>
          <input
            id="pdf"
            ref={fileInput}
            type="file"
            accept=".pdf,application/pdf"
            disabled={parsing}
            onChange={(e) => choosePdf(e.target.files?.[0])}
            className="sr-only"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleParse}
            disabled={parsing || (pdf === null && (source.trim() === "" || tooLong))}
            className="btn btn-primary"
          >
            {parsing ? "Parsing..." : pdf ? "Parse PDF" : "Parse"}
          </button>
          {pdf && (
            <button onClick={clearPdf} disabled={parsing} className="btn btn-ghost">
              Remove PDF
            </button>
          )}
          <button onClick={startOver} disabled={parsing} className="btn btn-ghost">
            Start over
          </button>
          {!pdf && (
            <span className={`ml-auto text-xs tabular-nums ${tooLong ? "text-recording" : "text-muted"}`}>
              {source.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
            </span>
          )}
        </div>
        {parsing && (
          <div className="flex flex-col gap-2" aria-label="Reading your script">
            <div className="shimmer h-4 w-3/4" />
            <div className="shimmer h-4 w-1/2" />
            <div className="shimmer h-4 w-2/3" />
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-lg border border-recording/40 bg-recording/10 p-3 text-sm text-recording">
            {error}
          </p>
        )}
        {warnings.length > 0 && (
          <ul className="rounded-lg border border-accent/30 bg-accent/10 p-3 text-sm text-accent">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}
      </section>

      {script && (
        <>
          <Rehearsal script={script} pdfName={pdf?.name ?? null} onRehearsingChange={setRehearsing} />

          {/* Hidden while rehearsing, so lines can't change mid-scene. */}
          <section className={`flex flex-col gap-4 ${rehearsing ? "hidden" : ""}`}>
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-semibold tracking-tight">
                The scene <span className="text-sm font-normal text-muted">{script.lines.length} lines</span>
              </h2>
              <button onClick={() => setEditing(!editing)} className="btn btn-ghost px-4 py-1.5">
                {editing ? "Done editing" : "Edit lines"}
              </button>
            </div>

            {!editing && (
              <ol className="card script-text flex flex-col gap-5 px-6 py-8 text-[15px] leading-relaxed sm:px-12" data-testid="script-view">
                {script.lines.map((line, i) =>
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
            )}

            {editing &&
              script.lines.map((line, i) => (
                <div key={i} className="card flex flex-col gap-2 p-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="w-6 text-muted">{i + 1}</span>
                    <select
                      aria-label="Line type"
                      value={line.type}
                      onChange={(e) => changeType(i, e.target.value as Line["type"])}
                      className="input py-1"
                    >
                      <option value="dialogue">Dialogue</option>
                      <option value="direction">Direction</option>
                    </select>
                    {line.type === "dialogue" && (
                      <>
                        <select
                          aria-label="Speaker"
                          value={line.speaker ?? ""}
                          onChange={(e) => updateLine(i, { speaker: e.target.value })}
                          className="input py-1 font-semibold"
                        >
                          {script.characters.map((name) => (
                            <option key={name} value={name}>
                              {name}
                            </option>
                          ))}
                        </select>
                        <input
                          aria-label="Parenthetical"
                          value={line.parenthetical ?? ""}
                          onChange={(e) => updateLine(i, { parenthetical: e.target.value || null })}
                          placeholder="(parenthetical)"
                          className="input w-40 py-1 italic"
                        />
                      </>
                    )}
                    <button
                      onClick={() => deleteLine(i)}
                      className="ml-auto rounded-full px-3 py-1 text-recording hover:bg-recording/10"
                    >
                      Delete
                    </button>
                  </div>
                  <textarea
                    aria-label="Line text"
                    value={line.text}
                    onChange={(e) => updateLine(i, { text: e.target.value })}
                    rows={1}
                    className={`script-text field-sizing-content rounded-lg border border-transparent bg-transparent p-1 hover:border-line ${
                      line.type === "direction" ? "italic text-muted" : ""
                    }`}
                  />
                </div>
              ))}
          </section>
        </>
      )}
    </div>
  );
}
