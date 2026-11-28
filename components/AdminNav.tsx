import Link from "next/link";
import { logout } from "@/app/admin/login/actions";

export function AdminNav() {
  return (
    <nav className="mb-8 flex items-center justify-between border-b border-ink/10 pb-4">
      <div className="flex gap-6 text-sm font-semibold">
        <Link href="/admin" className="hover:text-rose">
          Requests
        </Link>
        <Link href="/admin/products" className="hover:text-rose">
          Products
        </Link>
        <Link href="/" className="text-ink/50 hover:text-ink">
          View site
        </Link>
      </div>
      <form action={logout}>
        <button type="submit" className="text-sm text-ink/60 hover:text-ink">
          Log out
        </button>
      </form>
    </nav>
  );
}
