/**
 * Small building blocks for the nutrition and subscription pages, in the
 * panel's existing style (gradient header, white rounded cards, green actions).
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FiRefreshCw, FiX } from "react-icons/fi";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl shadow-xl p-6 md:p-8 mb-8 text-white">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{title}</h1>
          {subtitle && <p className="text-emerald-100">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </div>
  );
}

export function HeaderButton({ onClick, children, primary, disabled }: { onClick?: () => void; children: React.ReactNode; primary?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={
        primary
          ? "px-4 py-2 bg-white text-emerald-700 font-medium rounded-lg hover:bg-emerald-50 shadow-md flex items-center gap-2 disabled:opacity-60"
          : "px-4 py-2 bg-white/20 border border-white/30 text-white rounded-lg hover:bg-white/30 flex items-center gap-2 disabled:opacity-60"
      }
    >
      {children}
    </button>
  );
}

export function RefreshButton({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  return (
    <HeaderButton onClick={onClick} disabled={loading}>
      <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
    </HeaderButton>
  );
}

const accents: Record<string, string> = {
  green: "border-emerald-500",
  blue: "border-blue-500",
  amber: "border-amber-500",
  red: "border-red-500",
  purple: "border-purple-500",
  gray: "border-gray-400",
};

export function StatCard({ label, value, note, color = "green", onClick, active }: { label: string; value: React.ReactNode; note?: string; color?: string; onClick?: () => void; active?: boolean }) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl shadow-sm border-l-4 ${accents[color] ?? accents.green} p-5 ${onClick ? "cursor-pointer hover:shadow-md" : ""} ${active ? "ring-2 ring-emerald-500" : ""}`}
    >
      <p className="text-gray-500 text-sm font-medium">{label}</p>
      <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      {note && <p className="text-xs text-gray-500 mt-1">{note}</p>}
    </div>
  );
}

export function Card({ title, actions, children, className = "" }: { title?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm overflow-hidden ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          {actions}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}

const badgeColors: Record<string, string> = {
  green: "bg-green-100 text-green-700",
  red: "bg-red-100 text-red-700",
  amber: "bg-amber-100 text-amber-700",
  blue: "bg-blue-100 text-blue-700",
  gray: "bg-gray-100 text-gray-700",
  purple: "bg-purple-100 text-purple-700",
};

export function Badge({ children, color = "gray", style }: { children: React.ReactNode; color?: string; style?: React.CSSProperties }) {
  return <span style={style} className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeColors[color] ?? badgeColors.gray}`}>{children}</span>;
}

export function Btn({ onClick, children, variant = "primary", disabled, small, type = "button" }: { onClick?: () => void; children: React.ReactNode; variant?: "primary" | "secondary" | "danger"; disabled?: boolean; small?: boolean; type?: "button" | "submit" }) {
  const v = {
    primary: "bg-[#258440] text-white hover:bg-[#1E803A]",
    secondary: "border border-gray-300 text-gray-700 hover:bg-gray-50 bg-white",
    danger: "bg-[#D7201A] text-white hover:bg-red-700",
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${small ? "px-3 py-1.5 text-sm" : "px-4 py-2"} rounded-lg transition-colors disabled:opacity-60 ${v}`}>
      {children}
    </button>
  );
}

export const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#258440] focus:border-transparent";

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-gray-500 mt-1">{hint}</span>}
    </label>
  );
}

export function Modal({ open, title, onClose, children, footer, wide, danger }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean; danger?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-xl shadow-xl w-full ${wide ? "max-w-3xl" : "max-w-md"} max-h-[90vh] flex flex-col`}>
        <div className={`${danger ? "bg-[#D7201A]" : "bg-[#258440]"} text-white px-6 py-4 rounded-t-xl flex items-center justify-between`}>
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-white/80 hover:text-white">
            <FiX size={20} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-10 text-gray-600">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mr-3" />
      {label}
    </div>
  );
}

export function ErrorBanner({ error, onRetry }: { error: string; onRetry?: () => void }) {
  return (
    <div className="my-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between">
      <span>{error}</span>
      {onRetry && (
        <button onClick={onRetry} className="ml-4 rounded-md bg-red-600 px-3 py-1 text-white hover:bg-red-700">
          Retry
        </button>
      )}
    </div>
  );
}

export function Empty({ children = "Nothing here yet." }: { children?: React.ReactNode }) {
  return <div className="py-10 text-center text-gray-500">{children}</div>;
}

export function Pager({ page, totalPages, total, onPage }: { page: number; totalPages: number; total: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return <div className="text-sm text-gray-500 pt-4">{total} records</div>;
  return (
    <div className="flex items-center justify-between pt-4 text-sm text-gray-600">
      <span>
        Page {page} of {totalPages} · {total} records
      </span>
      <div className="flex gap-2">
        <Btn small variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Btn>
        <Btn small variant="secondary" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Next
        </Btn>
      </div>
    </div>
  );
}

/** Loads data for a page; reruns when `deps` change. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const seq = useRef(0);
  const run = useCallback(() => {
    const n = ++seq.current;
    setLoading(true);
    setError("");
    load()
      .then((d) => n === seq.current && setData(d))
      .catch((e) => n === seq.current && setError(e instanceof Error ? e.message : "Could not load"))
      .finally(() => n === seq.current && setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(run, [run]);
  return { data, error, loading, reload: run, setData };
}

export const page = "min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6";
export const container = "max-w-7xl mx-auto";
