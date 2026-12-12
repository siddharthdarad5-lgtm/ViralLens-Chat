
"use client";

import ChatInput from "@/components/ChatInput";
import MessageList from "@/components/MessageList";
import type { DocumentFile, Message } from "@/lib/types";

type ChatWindowProps = {
  documents: DocumentFile[];
  messages: Message[];
  onSend: (text: string) => void;
  isSending?: boolean;
};

export default function ChatWindow({
  documents,
  messages,
  onSend,
  isSending = false,
}: ChatWindowProps) {
  const hasDocuments = documents.length > 0;

  return (
    <section className="flex min-h-[420px] flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Chat
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {hasDocuments
              ? `Ready to answer questions about ${documents.length} document${
                  documents.length === 1 ? "" : "s"
                }.`
              : "Upload a PDF to enable chat."}
          </p>
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            hasDocuments
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
          }`}
        >
          {hasDocuments ? "Documents ready" : "Waiting for PDF"}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/50">
        <MessageList messages={messages} />

        {isSending && (
          <p className="mt-3 text-sm text-indigo-600 dark:text-indigo-400">
            AI is thinking...
          </p>
        )}
      </div>

      <ChatInput
        disabled={!hasDocuments}
        isLoading={isSending}
        onSend={onSend}
      />
    </section>
  );
}

