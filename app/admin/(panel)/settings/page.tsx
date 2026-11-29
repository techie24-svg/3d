import { MIN_PASSWORD_LENGTH, requireAdmin } from "@/lib/admin";
import { getDatabaseHealth, getStorageHealth } from "@/lib/health";
import { getStorefront, whatsappNumber } from "@/lib/settings";
import { changePasswordAction } from "./actions";

export const dynamic = "force-dynamic";

const PASSWORD_MESSAGES: Record<string, { ok: boolean; text: string }> = {
  changed: { ok: true, text: "Password changed. Other devices have been signed out." },
  wrong: { ok: false, text: "The current password is not correct." },
  short: { ok: false, text: `The new password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
  mismatch: { ok: false, text: "The two new passwords do not match." },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ password?: string }> }) {
  await requireAdmin();
  const { password } = await searchParams;
  const [database, storage, storefront] = await Promise.all([getDatabaseHealth(), getStorageHealth(), getStorefront()]);
  const passwordMessage = password ? PASSWORD_MESSAGES[password] : undefined;
  const whatsapp = whatsappNumber(storefront);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <section className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">Database (Neon Postgres)</h2>
          <StatusPill ok={database.ok} />
        </div>
        {database.ok ? (
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <Stat label="Response time" value={`${database.latencyMs} ms`} />
            <Stat label="Products (live / total)" value={`${database.liveProducts} / ${database.products}`} />
            <Stat label="Categories" value={String(database.categories)} />
            <Stat label="Requests (new / total)" value={`${database.newRequests} / ${database.requests}`} />
            <Stat
              label="Latest request"
              value={
                database.lastRequestAt
                  ? new Date(database.lastRequestAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })
                  : "None yet"
              }
            />
          </dl>
        ) : (
          <p className="mt-4 text-sm text-rose">{database.message}</p>
        )}
      </section>

      <section className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">Photo storage (Vercel Blob)</h2>
          <StatusPill ok={storage.ok} />
        </div>
        {storage.ok ? (
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <Stat label="Files" value={`${storage.files}${storage.truncated ? "+" : ""}`} />
            <Stat label="Space used" value={formatBytes(storage.totalBytes)} />
          </dl>
        ) : (
          <p className="mt-4 text-sm text-rose">{storage.message}</p>
        )}
      </section>

      <section className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
        <h2 className="font-display text-xl font-semibold">Setup checklist</h2>
        <ul className="mt-4 space-y-2 text-sm">
          <Check ok={Boolean(process.env.ADMIN_PASSWORD)} label="ADMIN_PASSWORD is set on the server" />
          <Check ok={Boolean(whatsapp)} label="WhatsApp number is set (Storefront editor, Contact)" />
          <Check ok={Boolean(storefront.contact.email)} label="Contact email is set (Storefront editor, Contact)" />
        </ul>
      </section>

      <section className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
        <h2 className="font-display text-xl font-semibold">Change admin password</h2>
        <p className="mt-1 text-sm text-ink/55">
          Changing it signs out every other device. The server&apos;s ADMIN_PASSWORD still signs the login cookie, so keep it set.
        </p>
        {passwordMessage && (
          <p
            className={`mt-4 rounded-2xl px-4 py-3 text-sm font-semibold ${
              passwordMessage.ok ? "bg-seafoam text-mint" : "bg-rose/10 text-rose"
            }`}
          >
            {passwordMessage.text}
          </p>
        )}
        <form action={changePasswordAction} className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="block text-sm font-semibold">Current password</span>
            <input
              name="current"
              type="password"
              required
              autoComplete="current-password"
              className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="block text-sm font-semibold">New password</span>
            <input
              name="next"
              type="password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="block text-sm font-semibold">Repeat new password</span>
            <input
              name="confirm"
              type="password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3 text-sm"
            />
          </label>
          <div className="sm:col-span-3">
            <button type="submit" className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white">
              Change password
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function StatusPill({ ok }: { ok: boolean }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ok ? "bg-seafoam text-mint" : "bg-rose/15 text-rose"}`}>
      {ok ? "Connected" : "Problem"}
    </span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-ink/[0.03] px-4 py-3">
      <dt className="text-xs text-ink/50">{label}</dt>
      <dd className="mt-0.5 font-semibold">{value}</dd>
    </div>
  );
}

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={ok ? "text-mint" : "text-rose"}>{ok ? "✓" : "✗"}</span>
      <span className={ok ? "" : "text-ink/70"}>{label}</span>
    </li>
  );
}
