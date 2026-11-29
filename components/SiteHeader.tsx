import Link from "next/link";
import { listShopCategories } from "@/lib/categories";

type NavItem = { href: string; label: string };

export async function SiteHeader() {
  const categories = await listShopCategories();
  const nav: NavItem[] = [
    { href: "/shop", label: "All gifts" },
    ...categories.map((c) => ({ href: `/shop?category=${encodeURIComponent(c.name)}`, label: c.name })),
    { href: "/idea", label: "Write your idea" },
    { href: "/#how", label: "How it works" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-saffron text-lg font-bold text-ink">C</span>
          <span className="font-display text-xl font-semibold tracking-tight">CustomPrint</span>
        </Link>

        <form action="/shop" className="ml-auto hidden max-w-sm flex-1 sm:block">
          <label className="flex items-center gap-2 rounded-full bg-ink/5 px-4 py-2.5 text-sm">
            <span aria-hidden>🔍</span>
            <input
              name="q"
              type="search"
              placeholder="Search keychains, lamps, name plates…"
              className="w-full bg-transparent outline-none placeholder:text-ink/40"
            />
          </label>
        </form>

        <Link
          href="/idea"
          className="ml-auto rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white sm:ml-0"
        >
          Custom request
        </Link>
      </div>

      <nav className="border-t border-ink/5">
        <ul className="no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 text-sm font-medium">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="whitespace-nowrap rounded-full px-4 py-1.5 text-ink/75 transition hover:bg-saffron/20 hover:text-ink"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
