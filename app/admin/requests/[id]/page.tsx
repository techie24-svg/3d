import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { Preview } from "@/components/Preview";
import { requireAdmin } from "@/lib/admin";
import { getProductById } from "@/lib/products";
import { getRequest } from "@/lib/requests";
import { STATUSES, STATUS_LABELS } from "@/lib/types";
import { updateStatus } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminRequestPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const request = await getRequest(id);
  if (!request) notFound();

  const product = await getProductById(request.product_id);
  const phoneDigits = request.phone.replace(/\D/g, "");
  const waMessage = encodeURIComponent(
    `Hi ${request.customer_name}, this is CustomPrint about your ${request.product_name} (request ${request.id}).`,
  );

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <AdminNav />
      <Link href="/admin" className="text-sm text-black/50 underline">
        Back to requests
      </Link>
      <h1 className="mt-3 text-2xl font-bold">
        {request.product_name} <span className="text-black/40">#{request.id}</span>
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {product && (
          <Preview
            product={product}
            text={request.config.text}
            font={request.config.font}
            baseColor={request.config.colors.base}
            textColor={request.config.colors.text}
            imageUrl={request.config.imageUrl}
          />
        )}

        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-black/5">
            <h2 className="font-semibold">Customer</h2>
            <p className="mt-2">{request.customer_name}</p>
            <p className="text-black/60">{request.phone}</p>
            <a
              href={`https://wa.me/91${phoneDigits.slice(-10)}?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-full bg-[#25D366] px-5 py-2 text-sm font-semibold text-white"
            >
              WhatsApp customer
            </a>
            {request.note && <p className="mt-4 whitespace-pre-wrap text-sm text-black/70">{request.note}</p>}
          </div>

          <div className="rounded-2xl bg-white p-6 ring-1 ring-black/5">
            <h2 className="font-semibold">Design</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-black/55">Text</dt><dd>{request.config.text || "-"}</dd></div>
              <div className="flex justify-between"><dt className="text-black/55">Font</dt><dd>{request.config.font}</dd></div>
              <div className="flex justify-between"><dt className="text-black/55">Base color</dt><dd>{request.config.colors.base}</dd></div>
              <div className="flex justify-between"><dt className="text-black/55">Text color</dt><dd>{request.config.colors.text}</dd></div>
            </dl>
            {request.config.imageUrl && (
              <a href={request.config.imageUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm underline">
                Open customer photo
              </a>
            )}
          </div>

          <form action={updateStatus.bind(null, request.id)} className="rounded-2xl bg-white p-6 ring-1 ring-black/5">
            <h2 className="font-semibold">Status</h2>
            <select
              name="status"
              defaultValue={request.status}
              className="mt-3 w-full rounded-2xl border border-black/15 bg-white px-4 py-3"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <button type="submit" className="mt-4 rounded-full bg-black px-6 py-2 text-sm font-semibold text-white">
              Save status
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
