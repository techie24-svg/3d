import { requireAdmin } from "@/lib/admin";
import { listMedia } from "@/lib/photos";
import { deleteMediaAction } from "./actions";
import { MediaLibrary } from "./MediaLibrary";

export const dynamic = "force-dynamic";

type MediaSearchParams = { error?: string; product?: string; deleted?: string };

function errorText(params: MediaSearchParams): string | undefined {
  switch (params.error) {
    case "protected":
      return "Only product photos you uploaded can be deleted. Customer uploads belong to their requests.";
    case "in-use":
      return `That photo is the cover of "${params.product ?? "a product"}". Pick a different photo for the product first, then delete it.`;
    default:
      return undefined;
  }
}

export default async function MediaPage({ searchParams }: { searchParams: Promise<MediaSearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const library = await listMedia().catch(() => undefined);
  const items = library?.items ?? [];
  const truncated = library?.truncated ?? false;
  const error = errorText(params);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <p className="text-sm text-ink/60">
        Photos stored in Vercel Blob. Upload product photos here, or from any product&apos;s editor. Click a photo to open it,
        or copy its link.
      </p>
      {error && <p className="rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">{error}</p>}
      {!library && (
        <p className="rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">
          Could not read the photo storage. Check the Vercel Blob store in Settings, then reload.
        </p>
      )}
      {params.deleted && <p className="rounded-2xl bg-seafoam px-4 py-3 text-sm font-semibold text-mint">Photo deleted.</p>}
      {truncated && (
        <p className="rounded-2xl bg-butter px-4 py-3 text-sm font-semibold">
          Showing the newest 1000 files. Older files are not listed.
        </p>
      )}
      <MediaLibrary items={items} deleteAction={deleteMediaAction} />
    </div>
  );
}
