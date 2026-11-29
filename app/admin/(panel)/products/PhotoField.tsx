"use client";

import { useState } from "react";
import type { LibraryPhoto } from "@/lib/photos";

type PhotoFieldProps = {
  value: string;
  onChange: (url: string) => void;
  library: LibraryPhoto[];
};

export function PhotoField({ value, onChange, library }: PhotoFieldProps) {
  const [showLibrary, setShowLibrary] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Photos uploaded during this visit, so they can be picked again without reloading the page.
  const [uploaded, setUploaded] = useState<LibraryPhoto[]>([]);

  const photos = [...uploaded, ...library.filter((p) => !uploaded.some((u) => u.url === p.url))];

  async function upload(file: File) {
    setError(null);
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("kind", "product");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Upload failed. Try again.");
        return;
      }
      setUploaded((current) => [{ url: data.url as string, pathname: "" }, ...current]);
      onChange(data.url);
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="sm:col-span-2">
      <span className="block text-sm font-semibold">Product photo (replaces the drawn art on cards)</span>

      <div className="mt-2 flex flex-wrap items-start gap-4">
        <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl bg-ink/5 ring-1 ring-ink/10">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-contain" />
          ) : (
            <span className="text-xs text-ink/40">No photo</span>
          )}
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <label className="inline-flex cursor-pointer items-center rounded-full bg-ink px-4 py-2 font-semibold text-white">
            {uploading ? "Uploading…" : "Upload new photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void upload(file);
                e.target.value = "";
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => setShowLibrary((open) => !open)}
            className="rounded-full bg-ink/5 px-4 py-2 font-semibold"
          >
            {showLibrary ? "Hide library" : `Pick from library (${photos.length})`}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="text-left text-ink/60 underline">
              Remove photo
            </button>
          )}
          {error && <p className="text-rose">{error}</p>}
        </div>
      </div>

      {showLibrary && (
        <div className="mt-4 grid grid-cols-4 gap-3 rounded-2xl bg-ink/[0.03] p-3 sm:grid-cols-6">
          {photos.length === 0 && <p className="col-span-full text-sm text-ink/60">No uploaded photos yet.</p>}
          {photos.map((photo) => (
            <button
              key={photo.url}
              type="button"
              onClick={() => {
                onChange(photo.url);
                setShowLibrary(false);
              }}
              className={`aspect-square overflow-hidden rounded-xl bg-white ring-2 ${
                photo.url === value ? "ring-rose" : "ring-transparent hover:ring-ink/20"
              }`}
            >
              <img src={photo.url} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
