"use client";

import { X } from "lucide-react";
import { NEWS_CATEGORY_META, STATUS_META } from "@/lib/formatters";

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || {
    label: status,
    className: "bg-cream-200 text-brown-800 border border-cream-300",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export function NewsCategoryBadge({ category }) {
  const meta =
    NEWS_CATEGORY_META[category] || NEWS_CATEGORY_META.announcement;
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export function ModalShell({
  open,
  onClose,
  maxWidthClass = "max-w-lg",
  children,
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brown-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`bg-cream-50 rounded-3xl border border-cream-200 shadow-warm-lg w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto animate-fade-in`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalCloseButton({ onClick, dark = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        dark
          ? "p-2 rounded-full bg-black/55 text-white hover:bg-black/80 transition"
          : "p-1.5 rounded-full text-brown-400 hover:bg-cream-200 transition"
      }
      aria-label="ปิดหน้าต่าง"
    >
      <X className="w-5 h-5" />
    </button>
  );
}
