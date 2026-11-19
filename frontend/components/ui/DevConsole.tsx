"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { X } from "lucide-react";

import { lockScroll, unlockScroll } from "@/lib/scrollLock";
import { getConsoleResponse } from "@/data/devConsoleResponses";

interface CommandEntry {
  id: string;
  command?: string;
  output: string;
  isLoading?: boolean;
}

export default function DevConsole() {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const [inputValue, setInputValue] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [logs, setLogs] = useState<CommandEntry[]>([]);
  const [isPending, setIsPending] = useState(false);

  const nextEntryId = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleClose = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsPending(false);
    setIsOpen(false);
  };

  // Handle open / close & shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement;
      const isTypingInInput =
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.tagName === "SELECT" ||
          (active as HTMLElement).isContentEditable);

      // Shortcut: Ctrl + Shift + ` (Backquote)
      if (
        e.ctrlKey &&
        e.shiftKey &&
        (e.key === "`" || e.key === "~" || e.code === "Backquote")
      ) {
        if (!isTypingInInput) {
          e.preventDefault();
          if (isOpen) {
            handleClose();
          } else {
            setIsOpen(true);
          }
        }
        return;
      }

      // Close on Escape if open
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        handleClose();
      }
    };

    // Mobile tap listener: 5 taps on logo text within 2s
    let tapCount = 0;
    let lastTapTime = 0;

    const handleGlobalClick = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const text = target.closest("a, button, span, div")?.textContent?.trim().toLowerCase();
      if (text && text.includes("hemandu")) {
        const now = Date.now();
        if (now - lastTapTime < 2000) {
          tapCount++;
          if (tapCount >= 5) {
            tapCount = 0;
            setIsOpen(true);
          }
        } else {
          tapCount = 1;
        }
        lastTapTime = now;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("click", handleGlobalClick);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", handleGlobalClick);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const launcher = launcherRef.current;
    const dialog = dialogRef.current;
    function keepFocus(event: KeyboardEvent) {
      if (event.key !== "Tab" || !dialog) return;
      const controls = dialog.querySelectorAll<HTMLElement>("button:enabled, input:enabled");
      const first = controls[0];
      const last = controls[controls.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active) || (event.shiftKey ? active === first : active === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
    lockScroll();
    inputRef.current?.focus();
    document.addEventListener("keydown", keepFocus);
    return () => {
      document.removeEventListener("keydown", keepFocus);
      unlockScroll();
      launcher?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  // Auto-scroll console to bottom when logs update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const executeCommand = async (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed || isPending) return;

    // Add to history
    setCommandHistory((prev) => [...prev, cmd]);
    setHistoryIndex(-1);

    const res = getConsoleResponse(trimmed);

    if (res.action === "exit") {
      handleClose();
      setInputValue("");
      return;
    }

    if (res.action === "clear") {
      setLogs([
        {
          id: String(++nextEntryId.current),
          command: cmd,
          output: res.output,
        },
      ]);
      setInputValue("");
      return;
    }

    if (!res.isUnknownFallback) {
      setLogs((prev) => [
        ...prev,
        { id: String(++nextEntryId.current), command: cmd, output: res.output },
      ]);
      setInputValue("");
      return;
    }

    // AI Request (Unknown / free-form input)
    const entryId = String(++nextEntryId.current);
    const loadingText = "Thinking…";

    setLogs((prev) => [
      ...prev,
      {
        id: entryId,
        command: cmd,
        output: loadingText,
        isLoading: true,
      },
    ]);
    setInputValue("");
    setIsPending(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    // 26s: the backend budgets up to 12s per Gemini model attempt and may
    // try two models in sequence before giving up, so an 8s client-side
    // timeout was aborting requests the backend would have completed.
    const timeoutId = setTimeout(() => controller.abort(), 26000);

    try {
      // Collect history (last 6 items)
      const recentHistory: Array<{ role: "user" | "assistant"; content: string }> = [];
      logs.slice(-6).forEach((log) => {
        if (log.command) {
          recentHistory.push({ role: "user", content: log.command });
        }
        if (log.output && !log.isLoading) {
          recentHistory.push({ role: "assistant", content: log.output });
        }
      });

      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
        (typeof window !== "undefined" && window.location.hostname === "localhost"
          ? "http://localhost:5000"
          : "https://portfolio.hemandu.com");
      const endpoint = `${baseUrl}/api/developer-console/chat`;

      const apiRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: recentHistory }),
        signal: controller.signal,
      });



      const data = await apiRes.json().catch(() => null);

      let finalReply = res.output; // fallback
      if (apiRes.ok && data && data.success && data.data?.reply) {
        finalReply = data.data.reply;
      } else if (apiRes.status === 429) {
        finalReply =
          "[HEMANDU_OS]\n\nYou are chatting too fast. The terminal needs a moment to catch its breath.";
      }

      setLogs((prev) =>
        prev.map((item) =>
          item.id === entryId ? { ...item, output: finalReply, isLoading: false } : item
        )
      );
    } catch (error) {
      let errorReply = res.output;
      if (error instanceof Error && error.name === "AbortError") {
        errorReply =
          "[HEMANDU_OS]\n\nThe intelligence module timed out.\nApparently even the AI needs a coffee break.";
      }

      setLogs((prev) =>
        prev.map((item) =>
          item.id === entryId ? { ...item, output: errorReply, isLoading: false } : item
        )
      );
    } finally {
      clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsPending(false);
      }
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isPending) {
      executeCommand(inputValue);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const nextIdx =
          historyIndex === -1
            ? commandHistory.length - 1
            : Math.max(0, historyIndex - 1);
        setHistoryIndex(nextIdx);
        setInputValue(commandHistory[nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex >= 0) {
        const nextIdx = historyIndex + 1;
        if (nextIdx < commandHistory.length) {
          setHistoryIndex(nextIdx);
          setInputValue(commandHistory[nextIdx]);
        } else {
          setHistoryIndex(-1);
          setInputValue("");
        }
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setLogs([]);
    }
  };

  return (
    <>
      <button ref={launcherRef} type="button" aria-label="Open portfolio chat with the debug duck" title="Consult the debug duck" aria-haspopup="dialog" aria-expanded={isOpen}
        onClick={() => setIsOpen(true)} data-cursor="QUACK" inert={isOpen}
        className="duck-launcher fixed bottom-5 right-5 z-50">
        <Image unoptimized src="/debug-duck.svg" alt="" width="54" height="54" />
      </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-[9000] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md sm:p-6 md:p-10"
        >
          {/* Main Modal Container */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Developer Console"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full max-h-[85dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-line-strong/80 bg-neutral-950 font-mono shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between border-b border-line-strong/60 px-5 py-3.5 bg-neutral-900/60">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                <span className="text-xs font-bold tracking-widest text-paper">
                  HEMANDU // DEVELOPER CONSOLE
                </span>

              </div>

              <button
                type="button"
                onClick={handleClose}
                data-cursor="CLOSE"
                className="flex items-center gap-1.5 rounded border border-line/40 px-2.5 py-1 text-[11px] uppercase tracking-wider text-mute transition-colors hover:border-lavender hover:text-paper"
              >
                <span className="hidden xs:inline">[ESC]</span> CLOSE
                <X size={13} />
              </button>
            </div>

            {/* Console Scroll Output */}
            <div
              ref={scrollRef}
              data-lenis-prevent
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 text-xs sm:text-sm leading-relaxed space-y-4"
            >
              <p className="font-display text-2xl text-paper">What would you like to know?</p>
              <p className="text-mute">Ask about my work or start with a topic below.</p>
              <div className="flex flex-wrap gap-2">
                {["projects", "skills", "about"].map(topic => (
                  <button key={topic} type="button" disabled={isPending} onClick={() => executeCommand(topic)}
                    className="rounded-full border border-line-strong px-4 py-2 capitalize text-paper hover:border-lavender">
                    {topic}
                  </button>
                ))}
              </div>

              {/* Command Logs */}
              {logs.map((entry) => (
                <div key={entry.id} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-paper">
                    <span className="text-lavender">&gt;</span>
                    <span className="min-w-0 wrap-anywhere font-semibold">{entry.command}</span>
                  </div>
                  <pre className="break-words whitespace-pre-wrap font-mono text-mute text-xs sm:text-sm pl-4">
                    {entry.output}
                  </pre>
                </div>
              ))}
            </div>

            {/* Command Prompt Input Area */}
            <div className="border-t border-line-strong/60 p-4 bg-neutral-900/40">
              <div className="flex items-center gap-3">
                <span className="text-lavender font-bold">&gt;</span>
                <input
                  ref={inputRef}
                  type="text"
                  aria-label="Developer console command input"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  disabled={isPending}
                  placeholder={
                    isPending
                      ? "Thinking…"
                      : 'Ask about a project or skill…'
                  }
                  className="min-w-0 flex-1 bg-transparent font-mono text-base sm:text-sm text-paper placeholder:text-mute-dim/60 focus:outline-none disabled:opacity-50"
                />
              </div>

              <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-mute-dim">
                <span>ESC — exit before this gets worse</span>
                <span className="hidden sm:inline">Use ↑↓ for history | Ctrl+L to clear</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
