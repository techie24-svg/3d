import { requireAdmin } from "@/lib/admin";
import { listCategories, productCountsByCategory } from "@/lib/categories";
import {
  createCategoryAction,
  deleteCategoryAction,
  moveCategoryAction,
  updateCategoryAction,
} from "./actions";
import { DeleteCategoryForm } from "./DeleteCategoryForm";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  "name-empty": "Give the category a name.",
  "name-taken": "A category with that name already exists.",
  "in-use": "Products still use this category. Move them to another category first, then delete it.",
};

const SAVED: Record<string, string> = {
  created: "Category added.",
  updated: "Category saved. Products in it were renamed too.",
  deleted: "Category deleted.",
};

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { error, saved } = await searchParams;
  const [categories, counts] = await Promise.all([listCategories(), productCountsByCategory()]);
  const errorText = error ? ERRORS[error] : undefined;
  const savedText = saved ? SAVED[saved] : undefined;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <p className="text-sm text-ink/60">
        Categories group your gifts on the homepage circles, the shop filters and the header menu. Renaming a category
        renames it on every product too. Use the arrows to change the order shoppers see.
      </p>

      {errorText && <p className="rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">{errorText}</p>}
      {savedText && <p className="rounded-2xl bg-seafoam px-4 py-3 text-sm font-semibold text-mint">{savedText}</p>}

      <form action={createCategoryAction} className="rounded-2xl bg-white p-5 ring-1 ring-ink/10">
        <h2 className="font-semibold">Add a category</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1.4fr_90px_2fr_auto]">
          <input
            name="name"
            required
            maxLength={40}
            placeholder="Name, e.g. Festive"
            className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm"
          />
          <input name="emoji" placeholder="🎁" className="rounded-xl border border-ink/15 px-3 py-2.5 text-center text-sm" />
          <input
            name="tagline"
            maxLength={100}
            placeholder="Short tagline (optional)"
            className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm"
          />
          <button type="submit" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white">
            Add
          </button>
        </div>
      </form>

      <div className="rounded-2xl bg-white ring-1 ring-ink/10">
        {categories.length === 0 && <p className="p-8 text-center text-sm text-ink/60">No categories yet.</p>}
        <ul>
          {categories.map((c, index) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 border-b border-ink/5 p-4 last:border-0">
              <div className="flex flex-col">
                <form action={moveCategoryAction}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    disabled={index === 0}
                    aria-label={`Move ${c.name} up`}
                    className="rounded px-2 text-xs leading-5 hover:bg-ink/10 disabled:opacity-25"
                  >
                    ↑
                  </button>
                </form>
                <form action={moveCategoryAction}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    disabled={index === categories.length - 1}
                    aria-label={`Move ${c.name} down`}
                    className="rounded px-2 text-xs leading-5 hover:bg-ink/10 disabled:opacity-25"
                  >
                    ↓
                  </button>
                </form>
              </div>

              <form action={updateCategoryAction} className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <input type="hidden" name="id" value={c.id} />
                <input
                  name="emoji"
                  defaultValue={c.emoji}
                  aria-label="Emoji"
                  className="w-16 rounded-xl border border-ink/15 px-2 py-2.5 text-center text-lg"
                />
                <input
                  name="name"
                  required
                  maxLength={40}
                  defaultValue={c.name}
                  aria-label="Name"
                  className="min-w-0 flex-1 rounded-xl border border-ink/15 px-3 py-2.5 text-sm font-semibold"
                />
                <input
                  name="tagline"
                  maxLength={100}
                  defaultValue={c.tagline}
                  placeholder="Tagline"
                  aria-label="Tagline"
                  className="min-w-0 flex-[1.4] rounded-xl border border-ink/15 px-3 py-2.5 text-sm"
                />
                <span className="w-24 text-xs text-ink/50">
                  {counts[c.name] ?? 0} product{(counts[c.name] ?? 0) === 1 ? "" : "s"}
                </span>
                <button type="submit" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
                  Save
                </button>
              </form>

              <DeleteCategoryForm id={c.id} name={c.name} action={deleteCategoryAction} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
