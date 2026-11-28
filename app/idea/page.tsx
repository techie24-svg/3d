import { IdeaForm } from "./idea-form";

export default function IdeaPage() {
  return (
    <div>
      <section className="bg-cream">
        <div className="mx-auto max-w-3xl px-5 py-12 text-center">
          <span className="inline-block rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-rose shadow-sm">
            Custom request
          </span>
          <h1 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">Dream it. We will print it.</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ink/65">
            Tell us your idea. We design a preview, share it on WhatsApp, and print it only after you approve.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-5 py-10">
        <IdeaForm />
      </div>
    </div>
  );
}
