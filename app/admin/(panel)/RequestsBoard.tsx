"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { STATUSES, STATUS_LABELS, type Status } from "@/lib/types";

export type BoardRequest = {
  id: string;
  createdAt: string;
  productName: string;
  customerName: string;
  phone: string;
  summary: string;
  status: Status;
};

type RequestsBoardProps = {
  requests: BoardRequest[];
  changeStatus: (id: string, status: string) => Promise<void>;
};

const SORTS = ["newest", "oldest", "customer", "status"] as const;
type Sort = (typeof SORTS)[number];

const SORT_LABELS: Record<Sort, string> = {
  newest: "Newest first",
  oldest: "Oldest first",
  customer: "Customer A to Z",
  status: "Status",
};

const STATUS_STYLES: Record<Status, string> = {
  new: "bg-rose/15 text-rose",
  in_design: "bg-sky text-ink",
  approved: "bg-seafoam text-mint",
  printing: "bg-butter text-ink",
  shipped: "bg-mint text-white",
  cancelled: "bg-ink/10 text-ink/55",
};

function sortRequests(list: BoardRequest[], sort: Sort): BoardRequest[] {
  const copy = [...list];
  switch (sort) {
    case "newest":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "oldest":
      return copy.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    case "customer":
      return copy.sort((a, b) => a.customerName.localeCompare(b.customerName));
    case "status":
      return copy.sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status));
    default: {
      const unreachable: never = sort;
      return unreachable;
    }
  }
}

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
}

export function RequestsBoard({ requests, changeStatus }: RequestsBoardProps) {
  const [filter, setFilter] = useState<Status | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [overrides, setOverrides] = useState<Record<string, Status>>({});
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Show a status the moment it is picked. The saved value takes over after the page refreshes.
  const rows = useMemo(
    () => requests.map((r) => ({ ...r, status: overrides[r.id] ?? r.status })),
    [requests, overrides],
  );

  const counts = useMemo(() => {
    const result: Record<Status, number> = { new: 0, in_design: 0, approved: 0, printing: 0, shipped: 0, cancelled: 0 };
    for (const r of rows) result[r.status] += 1;
    return result;
  }, [rows]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matching = rows.filter((r) => {
      if (filter !== "all" && r.status !== filter) return false;
      if (!q) return true;
      return [r.id, r.customerName, r.phone, r.productName, r.summary].some((field) => field.toLowerCase().includes(q));
    });
    return sortRequests(matching, sort);
  }, [rows, filter, query, sort]);

  function onStatusChange(id: string, next: Status, previous: Status) {
    setError(null);
    setOverrides((current) => ({ ...current, [id]: next }));
    startTransition(async () => {
      try {
        await changeStatus(id, next);
      } catch {
        setOverrides((current) => ({ ...current, [id]: previous }));
        setError("Could not save that status. Try again.");
      }
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap gap-2">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          All <span className="opacity-60">{rows.length}</span>
        </FilterChip>
        {STATUSES.map((s) => (
          <FilterChip key={s} active={filter === s} onClick={() => setFilter(s)}>
            {STATUS_LABELS[s]} <span className="opacity-60">{counts[s]}</span>
          </FilterChip>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, phone, product, request ID or details"
          className="w-full max-w-md rounded-2xl border border-ink/15 bg-white px-4 py-2.5 text-sm"
        />
        <label className="flex items-center gap-2 text-sm text-ink/60">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink"
          >
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {SORT_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        {(filter !== "all" || query) && (
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
            className="text-sm font-semibold text-rose underline-offset-4 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {error && <p className="mt-4 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/10">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 text-ink/55">
            <tr>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Details</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink/60">
                  {requests.length === 0 ? "No requests yet." : "No requests match these filters."}
                </td>
              </tr>
            )}
            {visible.map((r) => {
              const digits = r.phone.replace(/\D/g, "");
              return (
                <tr key={r.id} className="border-b border-ink/5 last:border-0 hover:bg-cream">
                  <td className="whitespace-nowrap px-4 py-3">
                    <Link href={`/admin/requests/${r.id}`} className="font-medium underline-offset-2 hover:underline">
                      {formatWhen(r.createdAt)}
                    </Link>
                    <div className="text-xs text-ink/40">#{r.id}</div>
                  </td>
                  <td className="px-4 py-3">{r.productName}</td>
                  <td className="px-4 py-3">
                    {r.customerName}
                    <div className="text-ink/50">{r.phone}</div>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3">{r.summary}</td>
                  <td className="px-4 py-3">
                    <select
                      value={r.status}
                      onChange={(e) => onStatusChange(r.id, e.target.value as Status, r.status)}
                      aria-label={`Status for ${r.customerName}`}
                      className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[r.status]}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link href={`/admin/requests/${r.id}`} className="font-semibold">
                        Open
                      </Link>
                      {digits.length >= 10 && (
                        <a
                          href={`https://wa.me/91${digits.slice(-10)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#128C7E]"
                        >
                          WhatsApp
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ink/45">
        Showing {visible.length} of {requests.length}. The board loads the latest 300 requests.
      </p>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? "bg-ink text-white" : "bg-white text-ink/70 ring-1 ring-ink/10 hover:bg-saffron/20"
      }`}
    >
      {children}
    </button>
  );
}
