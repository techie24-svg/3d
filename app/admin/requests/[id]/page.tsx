import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { Preview } from "@/components/Preview";
import { requireAdmin } from "@/lib/admin";
import { getProductById } from "@/lib/products";
import { getRequest } from "@/lib/requests";
import { STATUSES, STATUS_LABELS, isIdea } from "@/lib/types";
import { updateStatus } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminRequestPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const request = await getRequest(id);
  if (!request) notFound();

  const config = request.config;
  const product = request.product_id !== null ? await getProductById(request.product_id) : null;
  const title = request.product_name ?? "Custom idea";
  const phoneDigits = request.phone.replace(/\D/g, "");
  const waMessage = encodeURIComponent(
    `Hi ${request.customer_name}, this is CustomPrint about your ${title} (request ${request.id}).`,
  );

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <AdminNav />
      <Link href="/admin" className="text-sm text-ink/50 underline">
        Back to requests
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold">
        {title} <span className="text-ink/40">#{request.id}</span>
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          {!isIdea(config) && product && (
            <Preview
              product={product}
              text={config.text}
              font={config.font}
              baseColor={config.colors.base}
              textColor={config.colors.text}
              imageUrl={config.imageUrl}
            />
          )}
          {isIdea(config) && config.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={config.imageUrl} alt="Customer reference" className="w-full rounded-2xl object-cover" />
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
            <h2 className="font-semibold">Customer</h2>
            <p className="mt-2">{request.customer_name}</p>
            <p className="text-ink/60">{request.phone}</p>
            <a
              href={`https://wa.me/91${phoneDigits.slice(-10)}?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-full bg-[#25D366] px-5 py-2 text-sm font-semibold text-white"
            >
              WhatsApp customer
            </a>
            {request.note && <p className="mt-4 whitespace-pre-wrap text-sm text-ink/70">{request.note}</p>}
          </div>

          <div className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
            <h2 className="font-semibold">{isIdea(config) ? "Idea" : "Design"}</h2>
            {isIdea(config) ? (
              <div className="mt-3 space-y-2 text-sm">
                <p className="whitespace-pre-wrap">{config.idea}</p>
                <p className="text-ink/60">Budget: {config.budget ?? "-"}</p>
                <p className="text-ink/60">Needed by: {config.neededBy ?? "-"}</p>
              </div>
            ) : (
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-ink/55">Text</dt><dd>{config.text || "-"}</dd></div>
                <div className="flex justify-between"><dt className="text-ink/55">Font</dt><dd>{config.font}</dd></div>
                <div className="flex justify-between"><dt className="text-ink/55">Base colour</dt><dd>{config.colors.base}</dd></div>
                <div className="flex justify-between"><dt className="text-ink/55">Text colour</dt><dd>{config.colors.text}</dd></div>
              </dl>
            )}
            {config.imageUrl && (
              <a href={config.imageUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm underline">
                Open customer image
              </a>
            )}
          </div>

          <form action={updateStatus.bind(null, request.id)} className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
            <h2 className="font-semibold">Status</h2>
            <select
              name="status"
              defaultValue={request.status}
              className="mt-3 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <button type="submit" className="mt-4 rounded-full bg-ink px-6 py-2 text-sm font-semibold text-white">
              Save status
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
