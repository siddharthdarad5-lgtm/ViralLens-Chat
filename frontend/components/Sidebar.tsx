"use client";

import type { ReactNode } from "react";
import type { NavId } from "@/lib/types";

type NavItem = {
  id: NavId;
  label: string;
  icon: ReactNode;
};

const navItems: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
        <path
          d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "documents",
    label: "My Documents",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
        <path
          d="M7 3.75h7.5L19 8.25v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.75a1 1 0 0 1 1-1Z"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <path d="M14.5 3.75V8.5H19" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    ),
  },
  {
    id: "history",
    label: "Chat History",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
        <path
          d="M5 12a7 7 0 1 1 2.05 4.95L5 19.25l.8-3.1A6.97 6.97 0 0 1 5 12Z"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <path
          d="M8.5 12h7M8.5 9.25h4.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
        <path
          d="M12 4.5v1.4M12 18.1V19.5M19.5 12h-1.4M6.9 12H5.5M17.3 6.7l-1 1M7.7 16.3l-1 1M17.3 17.3l-1-1M7.7 7.7l-1-1"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

type SidebarProps = {
  activeId: NavId;
  onSelect: (id: NavId) => void;
  open: boolean;
  onClose: () => void;
};

export default function Sidebar({
  activeId,
  onSelect,
  open,
  onClose,
}: SidebarProps) {
  return (
    <>
      <button
        type="button"
        aria-label="Close menu"
        className={`fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[2px] transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col overflow-y-auto border-r border-white/10 bg-slate-950 text-slate-100 shadow-xl transition-transform duration-200 lg:static lg:z-0 lg:h-auto lg:min-h-full lg:translate-x-0 lg:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
              <circle cx="11" cy="11" r="6.25" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M16 16.5 20 20.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight">ViralLens</p>
            <p className="text-xs text-slate-400">Chat with your documents</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Main">
          {navItems.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.id);
                  onClose();
                }}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white shadow-inner"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className={isActive ? "text-indigo-300" : "text-slate-400"}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="m-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-medium text-slate-200">Frontend preview</p>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            Uploads and answers stay in this browser until the backend is connected.
          </p>
        </div>
      </aside>
    </>
  );
}
