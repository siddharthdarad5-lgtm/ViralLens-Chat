"use client";

import type { Message } from "@/lib/types";

type MessageListProps = {
  messages: Message[];
};

export default function MessageList({ messages }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
            <path
              d="M5 12a7 7 0 1 1 2.05 4.95L5 19.25l.8-3.1A6.97 6.97 0 0 1 5 12Z"
              stroke="currentColor"
              strokeWidth="1.75"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
          Ask a question about your PDFs
        </p>
        <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Upload a document, then type a question. AI answers will appear here once
          the backend is connected.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-1 py-1">
      {messages.map((message) => {
        const isUser = message.role === "user";
        return (
          <div
            key={message.id}
            className={`flex ${isUser ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
                isUser
                  ? "rounded-br-md bg-indigo-600 text-white"
                  : "rounded-bl-md border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              }`}
            >
              {!isUser ? (
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-indigo-500">
                  ViralLens AI
                </p>
              ) : null}
              <p>{message.content}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
