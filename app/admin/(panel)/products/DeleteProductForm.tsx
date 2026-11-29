"use client";

type DeleteProductFormProps = {
  id: number;
  name: string;
  action: (formData: FormData) => Promise<void>;
};

export function DeleteProductForm({ id, name, action }: DeleteProductFormProps) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded-full border border-rose/40 px-4 py-2 text-sm font-semibold text-rose transition hover:bg-rose hover:text-white"
      >
        Delete product
      </button>
    </form>
  );
}
