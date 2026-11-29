import Link from "next/link";
import { notFound } from "next/navigation";
import { Preview } from "@/components/Preview";
import { getProductById } from "@/lib/products";
import { getRequest } from "@/lib/requests";
import { getWhatsappUrl } from "@/lib/settings";
import { STATUSES, STATUS_LABELS, isIdea } from "@/lib/types";

export const dynamic = "force-dynamic";

const FLOW = STATUSES.filter((s) => s !== "cancelled");

export default async function TrackRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = await getRequest(id);
  if (!request) notFound();

  const config = request.config;
  const product = request.product_id !== null ? await getProductById(request.product_id) : null;
  const title = request.product_name ?? "Custom idea";
  const whatsapp = await getWhatsappUrl(`Hi CustomPrint, I sent request ${request.id} (${title}).`);
  const currentIndex = FLOW.indexOf(request.status === "cancelled" ? "new" : request.status);

  return (
    <div>
      <section className="bg-cream">
        <div className="mx-auto max-w-3xl px-5 py-12 text-center">
          <p className="text-5xl">🎉</p>
          <h1 className="mt-3 font-display text-4xl font-semibold">Thank you, {request.customer_name}!</h1>
          <p className="mx-auto mt-3 max-w-md text-ink/65">
            We got your request. We will send a preview on WhatsApp, and you pay only after you approve it.
          </p>
          <p className="mt-4 text-sm text-ink/50">Request ID: {request.id}</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-5 py-10">
        <div className="grid gap-8 md:grid-cols-2">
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
              <img src={config.imageUrl} alt="Your reference" className="aspect-square w-full rounded-[2rem] object-cover" />
            )}
          </div>

          <div>
            <h2 className="font-display text-2xl font-semibold">{title}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {isIdea(config) ? (
                <>
                  <Row label="Your idea" value={config.idea} />
                  <Row label="Budget" value={config.budget ?? "-"} />
                  <Row label="Needed by" value={config.neededBy ?? "-"} />
                </>
              ) : (
                <>
                  <Row label="Text" value={config.text || "-"} />
                  <Row label="Font" value={config.font} />
                  <Row label="Base colour" value={config.colors.base} />
                  <Row label="Text colour" value={config.colors.text} />
                  <Row label="Note" value={request.note || "-"} />
                </>
              )}
            </dl>
          </div>
        </div>

        <div className="mt-10 rounded-3xl bg-cream p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold">Where your request is</h2>
          {request.status === "cancelled" ? (
            <p className="mt-3 font-semibold text-rose">This request was cancelled.</p>
          ) : (
            <ol className="mt-5 space-y-3">
              {FLOW.map((s, i) => {
                const done = i <= currentIndex;
                return (
                  <li key={s} className="flex items-center gap-3">
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        done ? "bg-mint text-white" : "bg-white text-ink/30"
                      }`}
                    >
                      {done ? "✓" : i + 1}
                    </span>
                    <span className={done ? "font-semibold" : "text-ink/45"}>{STATUS_LABELS[s]}</span>
                  </li>
                );
              })}
            </ol>
          )}

          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-block rounded-full bg-[#25D366] px-7 py-3 font-semibold text-white"
            >
              Chat with us on WhatsApp
            </a>
          )}
        </div>

        <p className="mt-8 text-center text-sm text-ink/50">
          Bookmark this page to check your status.{" "}
          <Link href="/shop" className="font-semibold underline">
            Keep browsing gifts
          </Link>
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6 border-b border-ink/10 pb-3">
      <dt className="shrink-0 text-ink/55">{label}</dt>
      <dd className="whitespace-pre-wrap text-right font-medium">{value}</dd>
    </div>
  );
}
