"use client";

import { useState } from "react";
import type { LibraryPhoto } from "@/lib/photos";

type PhotoFieldProps = {
  name: string;
  defaultValue: string;
  library: LibraryPhoto[];
};

export function PhotoField({ name, defaultValue, library }: PhotoFieldProps) {
  const [value, setValue] = useState(defaultValue);
  const [showLibrary, setShowLibrary] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("kind", "product");
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const data = (await res.json()) as { url?: string; error?: string };
    setUploading(false);
    if (!res.ok || !data.url) {
      setError(data.error ?? "Upload failed. Try again.");
      return;
    }
    setValue(data.url);
  }

  return (
    <div className="sm:col-span-2">
      <span className="block text-sm font-semibold">Product photo (replaces the drawn art on cards)</span>
      <input type="hidden" name={name} value={value} />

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
            {showLibrary ? "Hide library" : `Pick from library (${library.length})`}
          </button>
          {value && (
            <button type="button" onClick={() => setValue("")} className="text-left text-ink/60 underline">
              Remove photo
            </button>
          )}
          {error && <p className="text-rose">{error}</p>}
        </div>
      </div>

      {showLibrary && (
        <div className="mt-4 grid grid-cols-4 gap-3 rounded-2xl bg-ink/[0.03] p-3 sm:grid-cols-6">
          {library.length === 0 && <p className="col-span-full text-sm text-ink/60">No uploaded photos yet.</p>}
          {library.map((photo) => (
            <button
              key={photo.url}
              type="button"
              onClick={() => {
                setValue(photo.url);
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
