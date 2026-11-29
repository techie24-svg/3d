import type { ReactNode } from "react";
import Link from "next/link";
import { GiftFinder } from "@/components/GiftFinder";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { artColors, pastel } from "@/lib/catalog";
import { listCategories, shopperCategories } from "@/lib/categories";
import { listActiveProducts } from "@/lib/products";
import { getStorefront, whatsappNumber } from "@/lib/settings";
import { safeLink, splitHighlight, type HomeSectionId } from "@/lib/storefront";

export const dynamic = "force-dynamic";

const STEPS = [
  { emoji: "🎁", title: "Pick a gift", text: "Choose a keychain, lamp, name plate or anything you like." },
  { emoji: "✍️", title: "Add your touch", text: "Type a name, choose a font and colours, or upload a photo. See it live." },
  { emoji: "💬", title: "Approve on WhatsApp", text: "We send a clear preview. You pay only after you approve it." },
  { emoji: "🚚", title: "We print and ship", text: "Made to order in multi-colour PLA, then sent to your door." },
];

const BUDGETS = [
  { label: "Under ₹199", sub: "Little thank-yous", href: "/shop?max=199", className: "bg-blush" },
  { label: "₹200 – ₹499", sub: "Birthday favourites", href: "/shop?min=200&max=499", className: "bg-butter" },
  { label: "₹500 & above", sub: "Keepsakes they will treasure", href: "/shop?min=500", className: "bg-lilac" },
];

export default async function HomePage() {
  const [products, categoryRows, storefront] = await Promise.all([
    listActiveProducts(),
    listCategories(),
    getStorefront(),
  ]);
  const categories = shopperCategories(categoryRows, products);
  const hero = products.slice(0, 3);
  const popular = products.slice(0, 8);
  const number = whatsappNumber(storefront);
  const bulk = number
    ? `https://wa.me/${number}?text=${encodeURIComponent("Hi CustomPrint, I want to order gifts in bulk.")}`
    : null;
  const heroContent = storefront.hero;
  const primaryLink = safeLink(heroContent.primaryLink) || "/shop";
  const secondaryLink = safeLink(heroContent.secondaryLink);

  const blocks: Record<HomeSectionId, ReactNode> = {
    categories:
      categories.length > 0 ? (
        <section className="mx-auto max-w-6xl px-5 pt-10">
          <ul className="no-scrollbar flex gap-6 overflow-x-auto pb-2 sm:justify-center">
            {categories.map((c, i) => (
              <li key={c.name} className="shrink-0">
                <Link href={`/shop?category=${encodeURIComponent(c.name)}`} className="group flex w-24 flex-col items-center gap-2 text-center">
                  <span className={`grid h-20 w-20 place-items-center rounded-full text-3xl shadow-sm transition group-hover:-translate-y-1 group-hover:shadow-md ${pastel(i)}`}>
                    {c.emoji}
                  </span>
                  <span className="text-sm font-semibold leading-tight">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null,

    ways: (
      <section className="mx-auto max-w-6xl px-5 pt-14">
        <div className="grid gap-4 md:grid-cols-3">
          <WayCard
            href="/shop"
            emoji="🎨"
            title="Personalise a gift"
            text="Pick a ready design, add a name or photo and see it live."
            className="bg-butter"
          />
          <WayCard
            href="/idea"
            emoji="💡"
            title="Write your idea"
            text="Have something special in mind? Tell us and we will make it."
            className="bg-blush"
          />
          <WayCard
            href={bulk ?? "/idea"}
            emoji="🏢"
            title="Bulk and corporate"
            text="Names or logos on gifts for teams, clients and events."
            className="bg-lilac"
            external={Boolean(bulk)}
          />
        </div>
      </section>
    ),

    finder: (
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <GiftFinder products={products} />
      </section>
    ),

    popular: (
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">Popular right now</h2>
            <p className="mt-2 text-ink/60">Tap any gift to add your name, colours and photo.</p>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-rose underline-offset-4 hover:underline">
            View all →
          </Link>
        </div>
        {popular.length === 0 ? (
          <p className="mt-6 text-ink/60">Gifts are coming soon.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {popular.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </section>
    ),

    budget: (
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">Gifts for every budget</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {BUDGETS.map((b) => (
            <Link
              key={b.label}
              href={b.href}
              className={`rounded-3xl p-7 transition hover:-translate-y-1 hover:shadow-lg ${b.className}`}
            >
              <p className="font-display text-2xl font-semibold">{b.label}</p>
              <p className="mt-1 text-ink/65">{b.sub}</p>
              <p className="mt-6 text-sm font-semibold">Shop now →</p>
            </Link>
          ))}
        </div>
      </section>
    ),

    how: (
      <section id="how" className="mx-auto max-w-6xl scroll-mt-32 px-5 pt-16">
        <h2 className="text-center font-display text-3xl font-semibold sm:text-4xl">How it works</h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-ink/60">From your phone to their hands in four easy steps.</p>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-3xl bg-cream p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-sm">{s.emoji}</span>
                <span className="font-display text-3xl font-semibold text-saffron">{i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-ink/65">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    ),

    corporate: (
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="overflow-hidden rounded-[2rem] bg-ink px-7 py-12 text-white sm:px-12">
          <div className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-saffron">Corporate and bulk gifting</p>
              <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
                Gifts with every person&apos;s name on them.
              </h2>
              <p className="mt-3 max-w-lg text-white/70">
                Employee gifts, client hampers, awards and return gifts. Tell us the idea and the quantity.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/idea" className="rounded-full bg-saffron px-6 py-3 font-semibold text-ink transition hover:bg-saffron-dark">
                Tell us your idea
              </Link>
              {bulk && (
                <a
                  href={bulk}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/30 px-6 py-3 font-semibold transition hover:bg-white/10"
                >
                  WhatsApp us
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    ),

    faq:
      storefront.faqs.length > 0 ? (
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-32 px-5 pt-16">
          <h2 className="text-center font-display text-3xl font-semibold sm:text-4xl">Questions, answered</h2>
          <div className="mt-8 space-y-3">
            {storefront.faqs.map((f) => (
              <details key={f.q} className="group rounded-2xl bg-cream p-5">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-lg transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-ink/70">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null,
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-2 lg:py-20">
          <div>
            {heroContent.badge && (
              <span className="inline-block rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-rose shadow-sm">
                {heroContent.badge}
              </span>
            )}
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] sm:text-6xl">
              {splitHighlight(heroContent.headline).map((part, index) =>
                part.highlight ? (
                  <span key={index} className="text-rose">
                    {part.text}
                  </span>
                ) : (
                  <span key={index}>{part.text}</span>
                ),
              )}
            </h1>
            {heroContent.subhead && <p className="mt-5 max-w-lg text-lg text-ink/65">{heroContent.subhead}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={primaryLink}
                className="rounded-full bg-saffron px-7 py-3.5 font-semibold text-ink shadow-lg shadow-saffron/30 transition hover:bg-saffron-dark"
              >
                {heroContent.primaryText}
              </Link>
              {heroContent.secondaryText && secondaryLink && (
                <Link
                  href={secondaryLink}
                  className="rounded-full border-2 border-ink px-7 py-3.5 font-semibold transition hover:bg-ink hover:text-white"
                >
                  {heroContent.secondaryText}
                </Link>
              )}
            </div>
            {storefront.trust.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink/70">
                {storefront.trust.map((t) => (
                  <li key={t}>✓ {t}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 grid-rows-2 gap-4">
            {hero.map((p, i) => {
              const colors = artColors(i + 1);
              return (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  className={`group relative overflow-hidden rounded-[2rem] p-5 ${pastel(i)} ${
                    i === 0 ? "row-span-2" : ""
                  }`}
                >
                  {p.badge && (
                    <span className="absolute left-4 top-4 rounded-full bg-rose px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                      {p.badge}
                    </span>
                  )}
                  <div className="flex h-full flex-col">
                    <div className={`flex-1 transition duration-300 group-hover:scale-105 ${i === 0 ? "px-2 pt-8" : ""}`}>
                      <ProductArt
                        shape={p.shape}
                        text={p.max_length > 0 ? "Priya" : ""}
                        font="fredoka"
                        baseColor={colors.base}
                        textColor={colors.text}
                        textZone={p.text_zone}
                        imageZone={p.image_zone}
                      />
                    </div>
                    <div className="mt-2 rounded-2xl bg-white/90 px-3 py-2 text-sm shadow-sm">
                      <p className="font-semibold leading-tight">{p.name}</p>
                      <p className="text-ink/60">₹{p.base_price_inr}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {storefront.sections
        .filter((section) => section.visible)
        .map((section) => (
          <div key={section.id}>{blocks[section.id]}</div>
        ))}
    </div>
  );
}

function WayCard({
  href,
  emoji,
  title,
  text,
  className,
  external = false,
}: {
  href: string;
  emoji: string;
  title: string;
  text: string;
  className: string;
  external?: boolean;
}) {
  const content = (
    <>
      <span className="text-4xl">{emoji}</span>
      <h3 className="mt-4 font-display text-2xl font-semibold">{title}</h3>
      <p className="mt-1 text-ink/65">{text}</p>
      <p className="mt-5 text-sm font-semibold">Get started →</p>
    </>
  );
  const classes = `block rounded-3xl p-7 transition hover:-translate-y-1 hover:shadow-lg ${className}`;

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      {content}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
