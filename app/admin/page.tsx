import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { listRequests } from "@/lib/requests";
import { STATUS_LABELS, isIdea } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  await requireAdmin();
  const requests = await listRequests();

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <AdminNav />
      <h1 className="font-display text-3xl font-semibold">Requests ({requests.length})</h1>

      {requests.length === 0 ? (
        <p className="mt-6 text-ink/60">No requests yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/10">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink/10 text-ink/55">
              <tr>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Details</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} className="border-b border-ink/5 last:border-0 hover:bg-cream">
                  <td className="whitespace-nowrap px-4 py-3">
                    <Link href={`/admin/requests/${r.id}`} className="underline">
                      {new Date(r.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{r.product_name ?? "Custom idea"}</td>
                  <td className="px-4 py-3">
                    {r.customer_name}
                    <div className="text-ink/50">{r.phone}</div>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3">
                    {isIdea(r.config) ? r.config.idea : r.config.text || (r.config.imageUrl ? "(photo only)" : "-")}
                  </td>
                  <td className="px-4 py-3">{STATUS_LABELS[r.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
