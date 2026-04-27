"use client";

import { Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "../../lib/store";
import { cn } from "../../lib/utils";
import { Button } from "../ui/Button";
import { Card, CardBody, CardHeader, CardTitle } from "../ui/Card";
import { ProgressBar } from "../ui/ProgressBar";

const QUICK_PROMPTS = [
  "Weekly review",
  "Goal check-in",
  "Get me motivated",
  "Plan tomorrow",
];

export function AICoach() {
  const { coachMessages, personality, sendCoachMessage } = useApp();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [coachMessages.length]);

  const send = () => {
    if (!draft.trim()) return;
    sendCoachMessage(draft);
    setDraft("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    send();
  };

  const traits = [
    { label: "Supportive", value: personality.traits.supportiveness },
    { label: "Direct", value: personality.traits.directness },
    { label: "Humorous", value: personality.traits.humor },
    { label: "Challenging", value: personality.traits.challenge },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      {/* Chat */}
      <Card className="flex flex-col overflow-hidden lg:h-[calc(100vh-9rem)]">
        <CardHeader className="border-b border-border">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <CardTitle>{personality.name}</CardTitle>
              <p className="text-xs text-muted-foreground">
                {personality.style} · {personality.motivation}
              </p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-medium text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Online
          </span>
        </CardHeader>

        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto p-5 lg:max-h-none"
        >
          {coachMessages.map((m) => (
            <MessageBubble key={m.id} role={m.role} content={m.content} />
          ))}
        </div>

        <div className="border-t border-border bg-muted/30 p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendCoachMessage(p)}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {p}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Type your message…"
              className="min-h-[2.75rem] flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <Button type="submit" size="md" disabled={!draft.trim()}>
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </div>
      </Card>

      {/* Personality panel */}
      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Personality</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            {traits.map((t) => (
              <div key={t.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t.label}</span>
                  <span className="font-semibold">{t.value}/10</span>
                </div>
                <ProgressBar
                  className="mt-1.5"
                  value={(t.value / 10) * 100}
                  tone={t.label === "Challenging" ? "accent" : "primary"}
                />
              </div>
            ))}

            <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
              <div className="rounded-lg bg-muted/50 p-2.5">
                <p className="text-muted-foreground">Style</p>
                <p className="mt-0.5 font-semibold">{personality.style}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-2.5">
                <p className="text-muted-foreground">Motivation</p>
                <p className="mt-0.5 font-semibold">
                  {personality.motivation}
                </p>
              </div>
            </div>

            <Button variant="outline" className="w-full">
              Customize personality
            </Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How Alex helps</CardTitle>
          </CardHeader>
          <CardBody>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                Daily check-ins based on your goals
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                Schedule suggestions tied to your patterns
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                Habit accountability and streak protection
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                Weekly reviews with concrete next steps
              </li>
            </ul>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function MessageBubble({
  role,
  content,
}: {
  role: "coach" | "user";
  content: string;
}) {
  const isCoach = role === "coach";
  return (
    <div
      className={cn(
        "flex items-start gap-2.5",
        isCoach ? "" : "flex-row-reverse",
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold",
          isCoach
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground",
        )}
        aria-hidden
      >
        {isCoach ? <Sparkles className="h-4 w-4" /> : "J"}
      </div>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isCoach
            ? "rounded-tl-sm bg-muted text-foreground"
            : "rounded-tr-sm bg-primary text-primary-foreground",
        )}
      >
        <p className="text-pretty">{content}</p>
      </div>
    </div>
  );
}
