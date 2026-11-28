import Link from "next/link";
import { logout } from "@/app/admin/login/actions";

export function AdminNav() {
  return (
    <nav className="mb-8 flex items-center justify-between border-b border-black/10 pb-4">
      <div className="flex gap-6 text-sm font-semibold">
        <Link href="/admin" className="hover:text-[#b5542d]">
          Requests
        </Link>
        <Link href="/admin/products" className="hover:text-[#b5542d]">
          Products
        </Link>
        <Link href="/" className="text-black/50 hover:text-black">
          View site
        </Link>
      </div>
      <form action={logout}>
        <button type="submit" className="text-sm text-black/60 hover:text-black">
          Log out
        </button>
      </form>
    </nav>
  );
}
