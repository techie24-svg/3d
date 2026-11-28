import Link from "next/link";
import { notFound } from "next/navigation";
import { Preview } from "@/components/Preview";
import { getProductById } from "@/lib/products";
import { getRequest } from "@/lib/requests";
import { STATUSES, STATUS_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TrackRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = await getRequest(id);
  if (!request) notFound();

  const product = await getProductById(request.product_id);
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const message = `Hi CustomPrint, I sent design request ${request.id} for ${request.product_name}.`;
  const currentIndex = STATUSES.indexOf(request.status);

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-sm text-black/50">Request {request.id}</p>
      <h1 className="mt-2 text-3xl font-bold">Thanks, {request.customer_name}!</h1>
      <p className="mt-2 text-black/65">
        We will review your {request.product_name.toLowerCase()} and send the preview on WhatsApp.
      </p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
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
        <div>
          <h2 className="font-semibold">Your design</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Product" value={request.product_name} />
            <Row label="Text" value={request.config.text || "-"} />
            <Row label="Font" value={request.config.font} />
            <Row label="Base color" value={request.config.colors.base} />
            <Row label="Text color" value={request.config.colors.text} />
            <Row label="Note" value={request.note || "-"} />
          </dl>
        </div>
      </div>

      <div className="mt-10 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <h2 className="font-semibold">Status</h2>
        <ol className="mt-4 space-y-2">
          {STATUSES.filter((s) => s !== "cancelled").map((s, i) => (
            <li
              key={s}
              className={`text-sm ${i <= currentIndex && request.status !== "cancelled" ? "font-semibold text-[#b5542d]" : "text-black/40"}`}
            >
              {STATUS_LABELS[s]}
            </li>
          ))}
          {request.status === "cancelled" && <li className="text-sm font-semibold text-red-600">Cancelled</li>}
        </ol>

        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`}
            className="mt-6 inline-block rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white"
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat on WhatsApp
          </a>
        )}
      </div>

      <p className="mt-8 text-sm text-black/50">
        Bookmark this page to check your status. <Link href="/" className="underline">Back to gifts</Link>
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-black/5 pb-2">
      <dt className="text-black/55">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
