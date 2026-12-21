import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUp,
  CalendarClock,
  Check,
  ChevronDown,
  CircleAlert,
  Copy,
  Mic,
  MicOff,
  Smartphone,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogoMark } from "@/components/app/Logo";
import { reply, SUGGESTIONS, type AssistantContext } from "@/components/app/live/assistant";
import { usePersisted } from "@/components/app/live/ui";
import { useAuth } from "@/lib/auth";
import { copyText, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  feedback?: "up" | "down";
}

interface Conversation {
  id: string;
  title: string;
  updated: number;
  messages: Message[];
}

const MAX_CONVERSATIONS = 30;
const uid = () => Math.random().toString(36).slice(2, 10);

/* ------------------------------------------------------------ rich text */

/** Renders the assistant's Markdown subset: **bold**, `code`, [links](/v2/…). */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-dash-text">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={i}
              className="rounded-[4px] bg-black/[0.05] px-[4px] py-[1px] font-mono text-[13px]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (link) {
          const [, label, href = ""] = link;
          const [path = "", query] = href.split("?");
          return (
            <Link
              key={i}
              to={path}
              {...(query ? { search: Object.fromEntries(new URLSearchParams(query)) } : {})}
              className="font-medium text-dash-blue hover:underline"
            >
              {label}
            </Link>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    out.push(
      <ul key={`ul-${out.length}`} className="list-disc space-y-[6px] pl-[20px]">
        {bullets.map((b, i) => (
          <li key={i}>
            <Inline text={b} />
          </li>
        ))}
      </ul>,
    );
    bullets = [];
  };
  for (const line of text.split("\n")) {
    if (line.startsWith("- ")) {
      bullets.push(line.slice(2));
      continue;
    }
    flush();
    if (!line.trim()) continue;
    const heading = /^\*\*[^*]+\*\*$/.test(line.trim());
    out.push(
      <p key={`p-${out.length}`} className={cn(heading && "pt-[4px] font-semibold text-dash-text")}>
        {heading ? line.trim().slice(2, -2) : <Inline text={line} />}
      </p>,
    );
  }
  flush();
  return <div className="space-y-[12px] text-[15px] leading-[24px] text-dash-text">{out}</div>;
}

const plain = (text: string) =>
  text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

/* -------------------------------------------------------------- avatar */

const ASSISTANT_NAME = "ICOLINK Assistant";

/** The ICOLINK mark in a white disc: the assistant's face in the chat. */
function AssistantAvatar({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
      style={{ width: size, height: size }}
    >
      <LogoMark className="h-auto w-[72%]" />
    </span>
  );
}

/** One icon per starter question, in SUGGESTIONS order. */
const SUGGESTION_ICONS: LucideIcon[] = [TrendingUp, CircleAlert, Smartphone, CalendarClock];

/* ---------------------------------------------------------------- voice */

interface Recognition {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function speechRecognition(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/* ----------------------------------------------------------------- chat */

export function ChatPanel({ ctx, className }: { ctx: AssistantContext; className?: string }) {
  const { user } = useAuth();
  const [conversations, setConversations] = usePersisted<Conversation[]>("conversations", []);
  const [activeId, setActiveId] = usePersisted<string | null>("conversation", null);
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const active = conversations.find((c) => c.id === activeId) ?? null;
  const messages = active?.messages ?? [];

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, activeId]);

  // Grow the box with its text, up to a limit.
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [draft]);

  useEffect(() => () => recognition.current?.stop(), []);

  const send = (raw: string) => {
    const question = raw.trim();
    if (!question) return;
    const answer = reply(question, ctx);
    const userMsg: Message = { id: uid(), role: "user", text: question };
    const botMsg: Message = { id: uid(), role: "assistant", text: answer.text };

    if (active) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === active.id
            ? { ...c, updated: Date.now(), messages: [...c.messages, userMsg, botMsg] }
            : c,
        ),
      );
    } else {
      const id = uid();
      setConversations((prev) =>
        [
          { id, title: answer.title, updated: Date.now(), messages: [userMsg, botMsg] },
          ...prev,
        ].slice(0, MAX_CONVERSATIONS),
      );
      setActiveId(id);
    }
    setDraft("");
  };

  const rate = (messageId: string, feedback: "up" | "down") => {
    if (!active) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === active.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId
                  ? feedback === m.feedback
                    ? { id: m.id, role: m.role, text: m.text }
                    : { ...m, feedback }
                  : m,
              ),
            }
          : c,
      ),
    );
    toast.success("Thanks for the feedback");
  };

  const dictate = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const Ctor = speechRecognition();
    if (!Ctor) {
      toast.error("Voice input isn't supported in this browser. Try Chrome or Edge.");
      return;
    }
    const r = new Ctor();
    r.lang = "en-KE";
    r.interimResults = false;
    r.onresult = (e) => {
      const said = Array.from(e.results)
        .map((res) => res[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (said) setDraft((d) => (d ? `${d} ${said}` : said));
    };
    r.onend = () => setListening(false);
    r.onerror = () => {
      setListening(false);
      toast.error("Couldn't hear you. Check microphone access and try again.");
    };
    recognition.current = r;
    setListening(true);
    r.start();
  };

  const sorted = [...conversations].sort((a, b) => b.updated - a.updated);
  const firstName = user?.name?.split(" ")[0];
  // Starter questions this conversation hasn't asked yet, offered after the latest answer.
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.text));
  const followUps = SUGGESTIONS.filter((q) => !asked.has(q)).slice(0, 3);

  return (
    <section
      className={cn(
        "flex min-h-0 min-w-0 flex-col overflow-hidden border-dash-line bg-dash-rail xl:border-l",
        className,
      )}
    >
      <header className="flex min-h-[70px] shrink-0 items-center gap-[10px] border-b border-dash-line px-[12px] sm:px-[20px]">
        <AssistantAvatar size={34} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] leading-[20px] text-dash-text">{ASSISTANT_NAME}</p>
          <DropdownMenu>
            <DropdownMenuTrigger className="-ml-[4px] flex max-w-full items-center gap-[4px] rounded-[6px] px-[4px] text-left text-[14px] leading-[20px] text-dash-muted hover:bg-black/[0.04] hover:text-dash-text focus:outline-none">
              <span className="truncate">{active?.title ?? "New conversation"}</span>
              <ChevronDown size={13} className="shrink-0" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-[360px] w-[300px] overflow-y-auto">
              <DropdownMenuLabel className="text-[13px] font-normal text-lv-muted">
                Conversations
              </DropdownMenuLabel>
              {sorted.length === 0 ? (
                <p className="px-[8px] py-[6px] text-[14px] text-lv-muted">No conversations yet.</p>
              ) : (
                sorted.map((c) => (
                  <DropdownMenuItem
                    key={c.id}
                    onSelect={() => setActiveId(c.id)}
                    className="justify-between gap-[8px] text-[14px]"
                  >
                    <span className="truncate">{c.title}</span>
                    {c.id === activeId ? (
                      <Check size={14} className="shrink-0 text-lv-blue" />
                    ) : null}
                  </DropdownMenuItem>
                ))
              )}
              {sorted.length ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      setConversations([]);
                      setActiveId(null);
                      toast.success("Conversations cleared");
                    }}
                    className="gap-[8px] text-[14px] text-lv-red focus:text-lv-red"
                  >
                    <Trash2 size={14} /> Clear all conversations
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveId(null);
            input.current?.focus();
          }}
          title="Start a new conversation"
          className="flex h-[34px] shrink-0 items-center gap-[6px] rounded-full bg-fx-green px-[14px] text-[14px] font-medium text-white transition-colors hover:bg-fx-green-hover"
        >
          <SquarePen size={14} strokeWidth={1.7} aria-hidden />
          New chat
        </button>
      </header>

      <div
        ref={scroller}
        className="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-[16px] py-[24px] sm:px-[24px]"
      >
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center py-[16px] text-center">
            <span className="grid size-[76px] place-items-center rounded-full border border-dash-line bg-white shadow-[0_4px_14px_rgb(0_0_0/0.06)]">
              <LogoMark className="h-auto w-[48px]" />
            </span>
            <p className="mt-[16px] text-[20px] font-semibold text-dash-text">
              {firstName ? `Hi ${firstName}, how can I help?` : "How can I help?"}
            </p>
            <p className="mt-[6px] max-w-[340px] text-[14px] leading-[20px] text-dash-muted">
              I answer from {ctx.business}&apos;s live figures for {ctx.period} and ICOLINK&apos;s
              service guides.
            </p>
            <div className="mt-[22px] grid w-full max-w-[420px] grid-cols-1 gap-[8px] min-[420px]:grid-cols-2">
              {SUGGESTIONS.map((q, i) => {
                const Icon = SUGGESTION_ICONS[i] ?? TrendingUp;
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className="group flex items-start gap-[10px] rounded-[12px] border border-dash-line bg-white px-[12px] py-[11px] text-left text-[14px] leading-[20px] text-dash-text transition-[border-color,box-shadow] hover:border-[#d6d6d6] hover:shadow-[0_2px_8px_rgb(0_0_0/0.06)]"
                  >
                    <span className="grid size-[26px] shrink-0 place-items-center rounded-[8px] bg-dash-rail text-dash-muted transition-colors group-hover:text-dash-text">
                      <Icon size={14} strokeWidth={1.8} aria-hidden />
                    </span>
                    <span className="pt-[2px]">{q}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <ol className="space-y-[28px]">
            {messages.map((m, index) =>
              m.role === "user" ? (
                <li key={m.id} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap rounded-[18px] rounded-br-[6px] bg-ink px-[16px] py-[10px] text-[15px] leading-[22px] text-white">
                    {m.text}
                  </p>
                </li>
              ) : (
                <li key={m.id} className="flex gap-[12px]">
                  <AssistantAvatar />
                  <div className="min-w-0 flex-1 pt-[2px]">
                    <p className="sr-only">{ASSISTANT_NAME}</p>
                    <RichText text={m.text} />
                    <div className="-ml-[6px] mt-[8px] flex items-center gap-[2px] text-dash-muted">
                      {(
                        [
                          ["up", ThumbsUp, "Helpful"],
                          ["down", ThumbsDown, "Not helpful"],
                        ] as const
                      ).map(([value, Icon, label]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => rate(m.id, value)}
                          aria-label={label}
                          aria-pressed={m.feedback === value}
                          className={cn(
                            "grid size-[28px] place-items-center rounded-[6px] transition-colors hover:bg-black/[0.04] hover:text-dash-text",
                            m.feedback === value && "text-dash-text",
                          )}
                        >
                          <Icon size={15} strokeWidth={1.7} />
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => void copyText(plain(m.text), "Answer copied")}
                        aria-label="Copy answer"
                        className="grid size-[28px] place-items-center rounded-[6px] transition-colors hover:bg-black/[0.04] hover:text-dash-text"
                      >
                        <Copy size={15} strokeWidth={1.7} />
                      </button>
                    </div>
                    {index === messages.length - 1 && followUps.length ? (
                      <div className="mt-[12px] flex flex-wrap gap-[8px]">
                        {followUps.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => send(q)}
                            className="rounded-full border border-dash-line bg-white px-[14px] py-[6px] text-left text-[14px] text-dash-text transition-colors hover:border-[#d6d6d6] hover:bg-[#fafafa]"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </li>
              ),
            )}
          </ol>
        )}
      </div>

      <div className="shrink-0 px-[12px] pb-[10px] sm:px-[16px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="rounded-[14px] border border-dash-line bg-white px-[12px] pb-[10px] pt-[10px] shadow-[0_1px_3px_rgb(0_0_0/0.05)] transition-colors focus-within:border-[#cfcfcf]"
        >
          <textarea
            ref={input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            rows={2}
            placeholder="Ask about your business or ICOLINK services."
            aria-label="Ask about your business"
            className="block w-full resize-none bg-transparent text-[15px] leading-[22px] text-dash-text outline-none placeholder:text-dash-faint"
          />
          <div className="mt-[8px] flex items-center justify-between">
            <button
              type="button"
              onClick={dictate}
              aria-label={listening ? "Stop dictation" : "Dictate a question"}
              aria-pressed={listening}
              className={cn(
                "grid size-[30px] place-items-center rounded-full border transition-colors",
                listening
                  ? "border-lv-red bg-lv-red-soft text-lv-red"
                  : "border-dash-line text-dash-muted hover:bg-[#f5f5f5]",
              )}
            >
              {listening ? <MicOff size={15} /> : <Mic size={15} />}
            </button>
            <span className="hidden text-[12px] text-dash-faint sm:inline">
              Enter to send · Shift + Enter for a new line
            </span>
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Send"
              className="grid size-[30px] place-items-center rounded-full bg-fx-green text-white transition-colors hover:bg-fx-green-hover disabled:bg-[#ececec] disabled:text-dash-faint"
            >
              <ArrowUp size={16} />
            </button>
          </div>
        </form>
        <p className="mt-[8px] text-center text-[13px] text-dash-muted">
          Answers come from your account data and ICOLINK&apos;s service guides. Double-check
          important info.
        </p>
      </div>
    </section>
  );
}
