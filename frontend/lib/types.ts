export type NavId = "dashboard" | "documents" | "history" | "settings";

export type DocumentFile = {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
};

export type MessageRole = "user" | "ai";

export type Message = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};
