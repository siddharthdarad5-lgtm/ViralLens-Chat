
"use client";

import { useState } from "react";

type ChatInputProps = {
  disabled?: boolean;
  isLoading?: boolean;
  onSend: (text: string) => void;
};

export default function ChatInput({
  disabled,
  isLoading,
  onSend,
}: ChatInputProps) {
  const [value, setValue] = useState("");

  function submit() {
    const text = value.trim();
    if (!text || disabled || isLoading) return;

    onSend(text);
    setValue("");
  }

  return (
    <form
      className="mt-4 flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-950"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label htmlFor="chat-question" className="sr-only">
        Ask a question about your documents
      </label>

      <textarea
        id="chat-question"
        rows={1}
        value={value}
        disabled={disabled || isLoading}
        placeholder={
          disabled
            ? "Upload a PDF to start asking questions"
            : isLoading
              ? "AI is thinking..."
              : "Ask a question about your documents..."
        }
        className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed dark:text-slate-100"
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            submit();
          }
        }}
      />

      <button
        type="submit"
        disabled={disabled || isLoading || !value.trim()}
        className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
      >
        {isLoading ? "Thinking..." : "Send"}
      </button>
    </form>
  );
}
