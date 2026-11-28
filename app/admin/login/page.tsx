import { login } from "./actions";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-sm px-5 py-24">
      <h1 className="text-2xl font-bold">Admin login</h1>
      <form action={login} className="mt-6 space-y-4">
        <input
          name="password"
          type="password"
          required
          placeholder="Admin password"
          className="w-full rounded-2xl border border-black/15 bg-white px-4 py-3 outline-none focus:border-[#b5542d]"
        />
        {error && <p className="text-sm text-red-600">Wrong password.</p>}
        <button type="submit" className="w-full rounded-full bg-black px-6 py-3 font-semibold text-white">
          Sign in
        </button>
      </form>
    </div>
  );
}
