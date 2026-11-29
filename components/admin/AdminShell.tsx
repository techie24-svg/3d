"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { logout } from "@/app/admin/login/actions";

type NavItem = {
  label: string;
  icon: string;
  href: string;
  // Paths that count as "inside" this item. "/admin" only matches itself.
  paths: string[];
  title: string;
  subtitle: string;
  badge?: "requests" | "products";
};

type NavGroup = { heading: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    heading: "Orders",
    items: [
      {
        label: "Requests",
        icon: "📦",
        href: "/admin",
        paths: ["/admin", "/admin/requests"],
        title: "Customer requests",
        subtitle: "Orders / Requests from the shop and the idea form",
        badge: "requests",
      },
    ],
  },
  {
    heading: "Store catalogue",
    items: [
      {
        label: "Products",
        icon: "🎁",
        href: "/admin/products",
        paths: ["/admin/products"],
        title: "Products",
        subtitle: "Catalogue / Gifts you sell",
        badge: "products",
      },
      {
        label: "Categories",
        icon: "🏷️",
        href: "/admin/categories",
        paths: ["/admin/categories"],
        title: "Categories",
        subtitle: "Catalogue / Groups shown on the shop and homepage",
      },
    ],
  },
  {
    heading: "Website",
    items: [
      {
        label: "Storefront editor",
        icon: "✨",
        href: "/admin/storefront",
        paths: ["/admin/storefront"],
        title: "Storefront editor",
        subtitle: "Website / Banner, hero, FAQ, contact and homepage order",
      },
      {
        label: "Media library",
        icon: "🖼️",
        href: "/admin/media",
        paths: ["/admin/media"],
        title: "Media library",
        subtitle: "Website / Photos stored in Vercel Blob",
      },
    ],
  },
  {
    heading: "System",
    items: [
      {
        label: "Settings",
        icon: "⚙️",
        href: "/admin/settings",
        paths: ["/admin/settings"],
        title: "Settings",
        subtitle: "System / Database health and admin password",
      },
    ],
  },
];

const ALL_ITEMS = NAV.flatMap((group) => group.items);

function isActive(item: NavItem, pathname: string): boolean {
  return item.paths.some((p) => (p === "/admin" ? pathname === "/admin" : pathname === p || pathname.startsWith(`${p}/`)));
}

const COLLAPSE_KEY = "cp_admin_sidebar_collapsed";

type AdminShellProps = {
  newRequests: number;
  productCount: number;
  children: ReactNode;
};

export function AdminShell({ newRequests, productCount, children }: AdminShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setCollapsed((value) => {
          window.localStorage.setItem(COLLAPSE_KEY, value ? "0" : "1");
          return !value;
        });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleCollapsed() {
    setCollapsed((value) => {
      window.localStorage.setItem(COLLAPSE_KEY, value ? "0" : "1");
      return !value;
    });
  }

  const current = ALL_ITEMS.find((item) => isActive(item, pathname));
  const badges: Record<NonNullable<NavItem["badge"]>, number> = { requests: newRequests, products: productCount };

  return (
    <div className="flex h-screen overflow-hidden bg-cream text-ink">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-ink/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-ink text-white transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:hidden" : ""}`}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-saffron text-lg font-bold text-ink">C</span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="font-display text-lg font-semibold">CustomPrint</p>
            <p className="text-xs text-white/55">Studio Manager</p>
          </div>
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Hide side panel (Ctrl or Cmd + B)"
            aria-label="Hide side panel"
            className="hidden h-8 w-8 place-items-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white lg:grid"
          >
            ‹
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {NAV.map((group) => (
            <div key={group.heading} className="mb-5">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-white/40">{group.heading}</p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(item, pathname);
                  const count = item.badge ? badges[item.badge] : 0;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          active ? "bg-saffron text-ink" : "text-white/75 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span aria-hidden>{item.icon}</span>
                        <span className="flex-1">{item.label}</span>
                        {count > 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                              active ? "bg-ink text-white" : item.badge === "requests" ? "bg-rose text-white" : "bg-white/15 text-white"
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-1 border-t border-white/10 px-3 py-4 text-sm">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <span aria-hidden>↗</span> View storefront
          </a>
          <form action={logout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-white/75 transition hover:bg-rose/20 hover:text-white"
            >
              <span aria-hidden>⎋</span> Log out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-ink/10 bg-white px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="grid h-9 w-9 place-items-center rounded-lg bg-ink/5 lg:hidden"
          >
            ☰
          </button>
          {collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Show side panel (Ctrl or Cmd + B)"
              className="hidden items-center gap-1 rounded-lg bg-ink/5 px-3 py-1.5 text-sm font-semibold lg:flex"
            >
              › Show panel
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-xl font-semibold">{current?.title ?? "Admin"}</h1>
            {current && <p className="truncate text-xs text-ink/50">{current.subtitle}</p>}
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
          >
            View storefront ↗
          </a>
        </header>

        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
