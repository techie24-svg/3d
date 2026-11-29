"use client";

type DeleteCategoryFormProps = {
  id: number;
  name: string;
  action: (formData: FormData) => Promise<void>;
};

export function DeleteCategoryForm({ id, name, action }: DeleteCategoryFormProps) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(`Delete the category "${name}"?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="rounded-full px-3 py-2 text-sm font-semibold text-rose hover:bg-rose/10">
        Delete
      </button>
    </form>
  );
}
