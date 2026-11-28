import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-6xl">🧩</p>
      <h1 className="mt-4 font-display text-4xl font-semibold">We could not find that page</h1>
      <p className="mt-2 text-ink/65">It may have moved. Let us get you back to the gifts.</p>
      <Link href="/shop" className="mt-6 inline-block rounded-full bg-saffron px-7 py-3 font-semibold text-ink">
        Browse gifts
      </Link>
    </div>
  );
}
