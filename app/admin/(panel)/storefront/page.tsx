import { requireAdmin } from "@/lib/admin";
import { getStorefront } from "@/lib/settings";
import { saveStorefrontAction } from "./actions";
import { StorefrontEditor } from "./StorefrontEditor";

export const dynamic = "force-dynamic";

export default async function StorefrontPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const storefront = await getStorefront();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {saved && <p className="mb-5 rounded-2xl bg-seafoam px-4 py-3 text-sm font-semibold text-mint">Saved. The website now shows these changes.</p>}
      {error && <p className="mb-5 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">Could not save. Reload the page and try again.</p>}
      <StorefrontEditor initial={storefront} action={saveStorefrontAction} />
    </div>
  );
}
