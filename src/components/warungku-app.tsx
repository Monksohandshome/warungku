"use client";

import { Renderer } from "@openuidev/react-lang";
import { useCallback, useEffect, useRef, useState } from "react";
import { library } from "@/lib/warungku-library";

const STARTERS = [
  { label: "“How did today go?”", sub: "Sales dashboard, not a paragraph", prompt: "How did today go?" },
  { label: "“Price my fried rice”", sub: "Margin calculator you can drag", prompt: "Price my fried rice" },
  { label: "“What runs out first?”", sub: "Stock screen with reorder list", prompt: "What runs out first?" },
  { label: "“Make a promo for tonight”", sub: "Copyable promo card", prompt: "Make a promo for tonight" },
];

export default function WarungKuApp() {
  const [response, setResponse] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [mode, setMode] = useState<string>("");
  const [input, setInput] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const lastPromptRef = useRef<string>("How did today go?");

  const ask = useCallback(async (prompt: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    lastPromptRef.current = prompt;
    setStreaming(true);
    setMode("");
    setResponse("");
    setErrors([]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
        signal: controller.signal,
      });
      if (abortRef.current !== controller) return;
      setMode(res.headers.get("x-warungku-mode") ?? "");
      if (!res.ok || !res.body) {
        const detail = await res.text().catch(() => "");
        setResponse(null);
        setErrors([`Request failed (${res.status}): ${detail.slice(0, 300)}`]);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (abortRef.current !== controller) return;
        if (done) break;
        text += decoder.decode(value, { stream: true });
        setResponse(text);
      }
      text += decoder.decode();
      if (!text.trim()) throw new Error("No screen returned. Please retry.");
      setResponse(text);
    } catch (err) {
      if ((err as Error).name !== "AbortError" && abortRef.current === controller) {
        setResponse(null);
        setErrors([err instanceof Error ? err.message : String(err)]);
      }
    } finally {
      if (abortRef.current === controller) setStreaming(false);
    }
  }, []);

  useEffect(() => {
    void ask("How did today go?");
  }, [ask]);

  return (
    <div className="wk-shell">
      <header className="wk-header">
        <div className="wk-logo">Warung<span>Ku</span></div>
        <div className="wk-tag">
          Burn the chat. Keep the screen. · OpenUI Lang via @openuidev/react-lang
          {mode === "live"
            ? " · LIVE · AI-generated screen · Sample shop data (Warung Bu Sari)"
            : mode === "demo"
              ? " · DEMO · Prewritten OpenUI Lang · Sample shop data · No AI request"
              : ""}
        </div>
      </header>
      <main className="wk-main">
        <aside className="wk-aside">
          <h2>Ask like you talk</h2>
          {STARTERS.map((s) => (
            <button key={s.prompt} className="wk-prompt" onClick={() => void ask(s.prompt)}>
              <b>{s.label}</b>
              {s.sub}
            </button>
          ))}
          <h2 style={{ marginTop: 26 }}>Or type your own</h2>
          {mode === "demo" ? (
            <p className="wk-tag">
              Demo includes four preset examples above. Add a Gateway key to
              generate custom screens from your own questions.
            </p>
          ) : (
            <>
              <input
                className="wk-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && input.trim()) void ask(input.trim());
                }}
                placeholder="e.g. Price nasi goreng for 27 portions at 45% margin"
              />
              <button
                className="wk-go"
                onClick={() => input.trim() && void ask(input.trim())}
              >
                Generate screen →
              </button>
            </>
          )}
          <p className="wk-tag">
            {mode === "demo"
              ? "Demo screens are prewritten OpenUI Lang examples rendered by the same Renderer. With a key, the model generates the Lang live (system prompt from library.prompt())."
              : "Answers stream back as OpenUI Lang (system prompt from library.prompt()) and render into native components below — tap and drag, don’t just read. Shop data shown is an illustrative sample."}
          </p>
        </aside>
        <section className="wk-stage">
          {streaming && !response ? <p className="wk-tag">Generating screen…</p> : null}
          <Renderer
            response={response}
            library={library}
            isStreaming={streaming}
            onError={(errs) => setErrors(errs.map((e) => e.message ?? String(e)))}
          />
          {errors.length ? (
            <div className="wk-card wk-error">
              {errors.join("\n")}{" "}
              <button className="wk-go" onClick={() => void ask(lastPromptRef.current)}>
                Retry
              </button>
            </div>
          ) : null}
          {response ? (
            <details className="wk-lang">
              <summary>
                {mode === "live"
                  ? "OpenUI Lang generated by the model"
                  : "Prewritten OpenUI Lang example"}
              </summary>
              <pre>{response}</pre>
            </details>
          ) : null}
        </section>
      </main>
    </div>
  );
}
