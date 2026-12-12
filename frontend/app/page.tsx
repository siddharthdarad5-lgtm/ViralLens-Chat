
"use client";

import { useEffect, useState } from "react";
import ChatWindow from "@/components/ChatWindow";
import DocumentUploader from "@/components/DocumentUploader";
import Sidebar from "@/components/Sidebar";
import type { DocumentFile, Message, NavId } from "@/lib/types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const CHAT_STORAGE_KEY = "virallens-chat-messages";

const headings: Record<NavId, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Welcome to ViralLens Chat",
    subtitle: "Upload PDFs and ask questions about your documents.",
  },
  documents: {
    title: "My Documents",
    subtitle: "Manage the PDFs you have added in this session.",
  },
  history: {
    title: "Chat History",
    subtitle: "Review the conversation from this session.",
  },
  settings: {
    title: "Settings",
    subtitle: "Manage your workspace preferences.",
  },
};

export default function Home() {
  const [activeNav, setActiveNav] = useState<NavId>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // Restore the saved PDF information from the backend.
  useEffect(() => {
    async function loadSavedDocument() {
      try {
        const response = await fetch(
          `${API_URL}/api/documents/status`
        );

        const data = await response.json();

        if (response.ok && data.documentLoaded && data.fileName) {
          const savedDocument: DocumentFile = {
            id: "restored-saved-document",
            name: data.fileName,
            size: 0,
            uploadedAt: new Date().toISOString(),
          };

          setDocuments([savedDocument]);
        }
      } catch (error) {
        console.error("Could not restore saved document:", error);
      }
    }

    loadSavedDocument();
  }, []);

  // Load saved chat messages when the page opens.
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem(CHAT_STORAGE_KEY);

      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages);

        if (Array.isArray(parsedMessages)) {
          setMessages(parsedMessages);
        }
      }
    } catch (error) {
      console.error("Could not load chat history:", error);
    } finally {
      setHistoryLoaded(true);
    }
  }, []);

  // Save chat messages whenever the conversation changes.
  useEffect(() => {
    if (!historyLoaded) return;

    try {
      localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(messages)
      );
    } catch (error) {
      console.error("Could not save chat history:", error);
    }
  }, [messages, historyLoaded]);

  function addDocument(file: DocumentFile) {
    setDocuments([file]);
  }

  function removeDocument(id: string) {
    setDocuments((current) =>
      current.filter((doc) => doc.id !== id)
    );
  }

  async function sendMessage(text: string) {
    if (isSending) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, userMessage]);
    setIsSending(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: text }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to get AI response.");
      }

      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: "ai",
        content: data.reply,
        createdAt: new Date().toISOString(),
      };

      setMessages((current) => [...current, aiMessage]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong.";

      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: "ai",
        content: `Error: ${errorMessage}. Please check that your backend and Ollama are running.`,
        createdAt: new Date().toISOString(),
      };

      setMessages((current) => [...current, aiMessage]);
    } finally {
      setIsSending(false);
    }
  }

  const heading = headings[activeNav];

  return (
    <div className="flex min-h-full bg-slate-100 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeId={activeNav}
        onSelect={setActiveNav}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8 dark:border-slate-800 dark:bg-slate-900/90">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              aria-hidden
            >
              <path
                d="M5 7h14M5 12h14M5 17h14"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">
              Dashboard
            </p>
            <h1 className="truncate text-lg font-semibold tracking-tight">
              {heading.title}
            </h1>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8">
          <p className="mb-6 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {heading.subtitle}
          </p>

          {activeNav === "settings" ? (
            <section className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold">Workspace</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Your documents and AI chat are powered by the local backend.
              </p>
            </section>
          ) : (
            <div
              className={`grid gap-5 ${
                activeNav === "dashboard"
                  ? "lg:grid-cols-2 xl:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.2fr)]"
                  : "grid-cols-1"
              }`}
            >
              {activeNav === "dashboard" ||
              activeNav === "documents" ? (
                <DocumentUploader
                  documents={documents}
                  onAdd={addDocument}
                  onRemove={removeDocument}
                />
              ) : null}

              {activeNav === "dashboard" ||
              activeNav === "history" ? (
                <ChatWindow
                  documents={documents}
                  messages={messages}
                  onSend={sendMessage}
                  isSending={isSending}
                />
              ) : null}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
