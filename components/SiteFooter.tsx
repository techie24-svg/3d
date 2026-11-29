import Link from "next/link";
import { listShopCategories } from "@/lib/categories";
import { getStorefront, whatsappNumber } from "@/lib/settings";

const FOOTER_CATEGORY_LIMIT = 4;

export async function SiteFooter() {
  const [storefront, categories] = await Promise.all([getStorefront(), listShopCategories()]);
  const number = whatsappNumber(storefront);
  const whatsapp = number
    ? `https://wa.me/${number}?text=${encodeURIComponent("Hi CustomPrint, I have a question.")}`
    : null;
  const { email, instagram, hours } = storefront.contact;

  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-saffron text-lg font-bold text-ink">C</span>
            <span className="font-display text-xl font-semibold">CustomPrint</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-white/65">
            Personalised 3D printed gifts, made to order in India. Add a name or photo, see it first, then we
            print it.
          </p>
        </div>

        <FooterColumn
          title="Shop"
          links={[
            { href: "/shop", label: "All gifts" },
            ...categories.slice(0, FOOTER_CATEGORY_LIMIT).map((c) => ({
              href: `/shop?category=${encodeURIComponent(c.name)}`,
              label: c.name,
            })),
          ]}
        />
        <FooterColumn
          title="Help"
          links={[
            { href: "/#how", label: "How it works" },
            { href: "/#faq", label: "FAQs" },
            { href: "/idea", label: "Write your idea" },
          ]}
        />

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-saffron">Talk to us</h4>
          <p className="mt-4 text-sm text-white/65">The fastest way to reach us is WhatsApp.</p>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Chat on WhatsApp
            </a>
          )}
          <ul className="mt-4 space-y-1.5 text-sm text-white/70">
            {email && (
              <li>
                <a href={`mailto:${email}`} className="transition hover:text-white">
                  {email}
                </a>
              </li>
            )}
            {instagram && <li>{instagram}</li>}
            {hours && <li>{hours}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} CustomPrint. Made with love in India.
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wider text-saffron">{title}</h4>
      <ul className="mt-4 space-y-2.5 text-sm text-white/70">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="transition hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
