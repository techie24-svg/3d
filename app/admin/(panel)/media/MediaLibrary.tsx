"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { MediaFolder, MediaItem } from "@/lib/photos";

type MediaLibraryProps = {
  items: MediaItem[];
  deleteAction: (formData: FormData) => Promise<void>;
};

type FolderFilter = MediaFolder | "all";

const FOLDER_LABELS: Record<MediaFolder, string> = {
  product: "Product photos",
  customer: "Customer uploads",
  other: "Other",
};

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaLibrary({ items, deleteAction }: MediaLibraryProps) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<FolderFilter>("all");
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const counts = useMemo(() => {
    const result: Record<MediaFolder, number> = { product: 0, customer: 0, other: 0 };
    for (const item of items) result[item.folder] += 1;
    return result;
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== "all" && item.folder !== filter) return false;
      return !q || item.name.toLowerCase().includes(q);
    });
  }, [items, filter, query]);

  async function uploadFiles(files: FileList | File[]) {
    const list = Array.from(files);
    if (list.length === 0) return;
    const failures: string[] = [];

    for (const [index, file] of list.entries()) {
      setProgress(`Uploading ${index + 1} of ${list.length}: ${file.name}`);
      const form = new FormData();
      form.append("file", file);
      form.append("kind", "product");
      try {
        const res = await fetch("/api/upload", { method: "POST", body: form });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) failures.push(`${file.name}: ${data.error ?? "upload failed"}`);
      } catch {
        failures.push(`${file.name}: upload failed`);
      }
    }

    setProgress(null);
    setErrors(failures);
    router.refresh();
  }

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      window.setTimeout(() => setCopied((current) => (current === url ? null : current)), 1500);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInput.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
          dragging ? "border-saffron bg-saffron/10" : "border-ink/20 bg-white hover:border-saffron"
        }`}
      >
        <p className="font-semibold">{progress ?? "Drag photos here, or click to choose files"}</p>
        <p className="mt-1 text-sm text-ink/55">JPG, PNG or WEBP, up to 8 MB each. You can pick several at once.</p>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void uploadFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {errors.length > 0 && (
        <ul className="space-y-1 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by file name"
          className="w-full max-w-xs rounded-2xl border border-ink/15 bg-white px-4 py-2.5 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          <Chip active={filter === "all"} onClick={() => setFilter("all")}>
            All <span className="opacity-60">{items.length}</span>
          </Chip>
          {(Object.keys(FOLDER_LABELS) as MediaFolder[]).map((folder) => (
            <Chip key={folder} active={filter === folder} onClick={() => setFilter(folder)}>
              {FOLDER_LABELS[folder]} <span className="opacity-60">{counts[folder]}</span>
            </Chip>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl bg-white p-10 text-center text-sm text-ink/60 ring-1 ring-ink/10">
          {items.length === 0 ? "No files yet. Upload your first photo above." : "No files match."}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map((item) => (
            <li key={item.url} className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/10">
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="block aspect-square bg-ink/5">
                <img src={item.url} alt={item.name} loading="lazy" className="h-full w-full object-contain" />
              </a>
              <div className="space-y-2 p-3">
                <p className="truncate text-xs font-semibold" title={item.name}>
                  {item.name}
                </p>
                <p className="text-xs text-ink/50">
                  {FOLDER_LABELS[item.folder]} · {formatSize(item.size)}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void copyLink(item.url)}
                    className="rounded-full bg-ink/5 px-3 py-1.5 text-xs font-semibold hover:bg-saffron/25"
                  >
                    {copied === item.url ? "Copied" : "Copy link"}
                  </button>
                  {item.folder === "product" && (
                    <form
                      action={deleteAction}
                      onSubmit={(e) => {
                        if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) e.preventDefault();
                      }}
                    >
                      <input type="hidden" name="url" value={item.url} />
                      <button type="submit" className="rounded-full px-2 py-1.5 text-xs font-semibold text-rose hover:bg-rose/10">
                        Delete
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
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
