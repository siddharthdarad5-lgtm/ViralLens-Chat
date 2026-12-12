
"use client";

import { useRef, useState } from "react";
import type { DocumentFile } from "@/lib/types";

type DocumentUploaderProps = {
  documents: DocumentFile[];
  onAdd: (file: DocumentFile) => void;
  onRemove: (id: string) => void;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentUploader({
  documents,
  onAdd,
  onRemove,
}: DocumentUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function addPdf(file: File) {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please upload a PDF file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("PDF size must be 10 MB or less.");
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch(
        `${API_URL}/api/documents/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "PDF upload failed.");
      }

      onAdd({
        id: crypto.randomUUID(),
        name: data.fileName,
        size: file.size,
        uploadedAt: new Date().toISOString(),
      });

      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload PDF. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList) return;

    for (const file of Array.from(fileList)) {
      await addPdf(file);
    }
  }

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Upload documents
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Upload PDFs to ask questions about their content.
        </p>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          void handleFiles(event.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
          isDragging
            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
            : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-indigo-400"
        }`}
        onClick={() => {
          if (!isUploading) inputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        aria-disabled={isUploading}
        onKeyDown={(event) => {
          if (
            (event.key === "Enter" || event.key === " ") &&
            !isUploading
          ) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
            <path
              d="M12 16V7m0 0 3.5 3.5M12 7 8.5 10.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5 16.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
          {isUploading
            ? "Uploading PDF..."
            : "Drop a PDF here, or click to browse"}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {isUploading ? "Please wait" : "PDF files only"}
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          disabled={isUploading}
          className="hidden"
          onChange={(event) => {
            void handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {error && (
        <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      <ul className="mt-4 flex-1 space-y-2 overflow-y-auto">
        {documents.length === 0 ? (
          <li className="rounded-xl bg-slate-50 px-3 py-3 text-sm text-slate-500 dark:bg-slate-950/50 dark:text-slate-400">
            No documents uploaded yet.
          </li>
        ) : (
          documents.map((doc) => (
            <li
              key={doc.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/50"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                  {doc.name}
                </p>
                <p className="text-xs text-slate-500">
                  {formatBytes(doc.size)} · uploaded successfully
                </p>
              </div>

              <button
                type="button"
                onClick={() => onRemove(doc.id)}
                className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-white hover:text-rose-600 dark:hover:bg-slate-900"
              >
                Remove
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
