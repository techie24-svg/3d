"use client";

import { useState } from "react";
import { AnnouncementView } from "@/components/AnnouncementView";
import {
  ANNOUNCEMENT_THEMES,
  ANNOUNCEMENT_THEME_LABELS,
  HOME_SECTION_LABELS,
  MAX_FAQS,
  MAX_TRUST,
  splitHighlight,
  type Faq,
  type Storefront,
} from "@/lib/storefront";

type StorefrontEditorProps = {
  initial: Storefront;
  action: (formData: FormData) => Promise<void>;
};

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

export function StorefrontEditor({ initial, action }: StorefrontEditorProps) {
  const [data, setData] = useState<Storefront>(initial);

  function patch<K extends keyof Storefront>(key: K, value: Partial<Storefront[K]>) {
    setData((current) => ({ ...current, [key]: { ...(current[key] as object), ...value } }));
  }

  function setFaq(index: number, value: Partial<Faq>) {
    setData((current) => ({
      ...current,
      faqs: current.faqs.map((faq, i) => (i === index ? { ...faq, ...value } : faq)),
    }));
  }

  function setTrust(index: number, value: string) {
    setData((current) => {
      const trust = Array.from({ length: MAX_TRUST }, (_, i) => current.trust[i] ?? "");
      trust[index] = value;
      return { ...current, trust };
    });
  }

  const trustSlots = Array.from({ length: MAX_TRUST }, (_, i) => data.trust[i] ?? "");

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="payload" value={JSON.stringify(data)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-ink/60">
          Edit the words and layout of your website. Wrap words in *stars* to highlight them. Nothing changes on the
          website until you save.
        </p>
        <SaveButton />
      </div>

      <Card title="Homepage sections" hint="Reorder with the arrows, or hide a section. The hero at the top always shows.">
        <ul className="space-y-2">
          {data.sections.map((section, index) => (
            <li key={section.id} className="flex items-center gap-3 rounded-xl bg-ink/[0.03] px-3 py-2.5">
              <span className="w-6 text-center text-sm text-ink/40">{index + 1}</span>
              <span className={`flex-1 text-sm font-semibold ${section.visible ? "" : "text-ink/40 line-through"}`}>
                {HOME_SECTION_LABELS[section.id]}
              </span>
              <label className="flex items-center gap-2 text-xs font-semibold text-ink/60">
                <input
                  type="checkbox"
                  checked={section.visible}
                  onChange={(e) =>
                    setData((current) => ({
                      ...current,
                      sections: current.sections.map((s) => (s.id === section.id ? { ...s, visible: e.target.checked } : s)),
                    }))
                  }
                />
                Show
              </label>
              <ArrowButtons
                canUp={index > 0}
                canDown={index < data.sections.length - 1}
                onUp={() => setData((c) => ({ ...c, sections: moveItem(c.sections, index, -1) }))}
                onDown={() => setData((c) => ({ ...c, sections: moveItem(c.sections, index, 1) }))}
              />
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Announcement bar" hint="The thin strip above the header on every page.">
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={data.announcement.enabled}
            onChange={(e) => patch("announcement", { enabled: e.target.checked })}
            className="h-4 w-4"
          />
          Show the announcement bar
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
          {ANNOUNCEMENT_THEMES.map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => patch("announcement", { theme })}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                data.announcement.theme === theme ? "bg-ink text-white" : "bg-ink/5 text-ink/70"
              }`}
            >
              {ANNOUNCEMENT_THEME_LABELS[theme]}
            </button>
          ))}
        </div>

        <div className="mt-4 overflow-hidden rounded-xl ring-1 ring-ink/10">
          {data.announcement.enabled && data.announcement.text ? (
            <AnnouncementView announcement={data.announcement} />
          ) : (
            <p className="bg-ink/5 px-4 py-2 text-center text-xs text-ink/50">The bar is hidden.</p>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Text" value={data.announcement.text} onChange={(v) => patch("announcement", { text: v })} />
          <TextField
            label="Link when clicked (optional, e.g. /shop)"
            value={data.announcement.link}
            onChange={(v) => patch("announcement", { link: v })}
          />
        </div>
      </Card>

      <Card title="Hero" hint="The big headline at the top of the homepage.">
        <div className="rounded-2xl bg-cream p-6">
          {data.hero.badge && (
            <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose">{data.hero.badge}</span>
          )}
          <p className="mt-3 font-display text-3xl font-semibold leading-tight">
            {splitHighlight(data.hero.headline).map((part, index) => (
              <span key={index} className={part.highlight ? "text-rose" : undefined}>
                {part.text}
              </span>
            ))}
          </p>
          {data.hero.subhead && <p className="mt-3 text-sm text-ink/65">{data.hero.subhead}</p>}
          <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
            <span className="rounded-full bg-saffron px-5 py-2">{data.hero.primaryText || "Button"}</span>
            {data.hero.secondaryText && data.hero.secondaryLink && (
              <span className="rounded-full border-2 border-ink px-5 py-1.5">{data.hero.secondaryText}</span>
            )}
          </div>
          {data.trust.some((t) => t.trim()) && (
            <p className="mt-4 text-xs font-medium text-ink/65">
              {data.trust
                .filter((t) => t.trim())
                .map((t) => `✓ ${t}`)
                .join("   ")}
            </p>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Badge above the headline" value={data.hero.badge} onChange={(v) => patch("hero", { badge: v })} />
          <TextField label="Headline (wrap words in *stars*)" value={data.hero.headline} onChange={(v) => patch("hero", { headline: v })} />
        </div>
        <label className="mt-4 block">
          <span className="block text-sm font-semibold">Sub-headline</span>
          <textarea
            value={data.hero.subhead}
            onChange={(e) => patch("hero", { subhead: e.target.value })}
            rows={2}
            className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3 text-sm"
          />
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Main button text" value={data.hero.primaryText} onChange={(v) => patch("hero", { primaryText: v })} />
          <TextField label="Main button link" value={data.hero.primaryLink} onChange={(v) => patch("hero", { primaryLink: v })} />
          <TextField label="Second button text (optional)" value={data.hero.secondaryText} onChange={(v) => patch("hero", { secondaryText: v })} />
          <TextField label="Second button link" value={data.hero.secondaryLink} onChange={(v) => patch("hero", { secondaryLink: v })} />
        </div>

        <h3 className="mt-6 text-sm font-semibold">Trust points under the buttons (up to {MAX_TRUST})</h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {trustSlots.map((value, index) => (
            <input
              key={index}
              value={value}
              onChange={(e) => setTrust(index, e.target.value)}
              placeholder={`Point ${index + 1}`}
              aria-label={`Trust point ${index + 1}`}
              className="rounded-xl border border-ink/15 px-3 py-2.5 text-sm"
            />
          ))}
        </div>
      </Card>

      <Card title="Questions and answers" hint="Shown as the FAQ on the homepage. Remove them all to hide the section.">
        <ul className="space-y-3">
          {data.faqs.map((faq, index) => (
            <li key={index} className="rounded-xl bg-ink/[0.03] p-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1 space-y-3">
                  <input
                    value={faq.q}
                    onChange={(e) => setFaq(index, { q: e.target.value })}
                    placeholder="Question"
                    aria-label={`Question ${index + 1}`}
                    className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm font-semibold"
                  />
                  <textarea
                    value={faq.a}
                    onChange={(e) => setFaq(index, { a: e.target.value })}
                    placeholder="Answer"
                    aria-label={`Answer ${index + 1}`}
                    rows={2}
                    className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <ArrowButtons
                    canUp={index > 0}
                    canDown={index < data.faqs.length - 1}
                    onUp={() => setData((c) => ({ ...c, faqs: moveItem(c.faqs, index, -1) }))}
                    onDown={() => setData((c) => ({ ...c, faqs: moveItem(c.faqs, index, 1) }))}
                  />
                  <button
                    type="button"
                    onClick={() => setData((c) => ({ ...c, faqs: c.faqs.filter((_, i) => i !== index) }))}
                    className="rounded-full px-2 py-1 text-xs font-semibold text-rose hover:bg-rose/10"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {data.faqs.length < MAX_FAQS && (
          <button
            type="button"
            onClick={() => setData((c) => ({ ...c, faqs: [...c.faqs, { q: "", a: "" }] }))}
            className="mt-4 rounded-full bg-ink/5 px-4 py-2 text-sm font-semibold hover:bg-saffron/25"
          >
            + Add a question
          </button>
        )}
        <p className="mt-3 text-xs text-ink/45">Questions or answers left empty are dropped when you save.</p>
      </Card>

      <Card title="Contact" hint="Used by the WhatsApp button, the footer and the order tracking page.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="WhatsApp number with country code, e.g. 919876543210"
            value={data.contact.whatsapp}
            onChange={(v) => patch("contact", { whatsapp: v })}
          />
          <TextField
            label="Message the WhatsApp button starts with"
            value={data.contact.greeting}
            onChange={(v) => patch("contact", { greeting: v })}
          />
          <TextField label="Email" value={data.contact.email} onChange={(v) => patch("contact", { email: v })} />
          <TextField label="Instagram handle" value={data.contact.instagram} onChange={(v) => patch("contact", { instagram: v })} />
          <TextField label="Working hours" value={data.contact.hours} onChange={(v) => patch("contact", { hours: v })} />
        </div>
        <p className="mt-3 text-xs text-ink/45">
          Leave the WhatsApp number empty to use the number set in the server settings, if there is one.
        </p>
      </Card>

      <div className="flex justify-end pb-6">
        <SaveButton />
      </div>
    </form>
  );
}

function SaveButton() {
  return (
    <button type="submit" className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white">
      Save storefront
    </button>
  );
}

function Card({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-6 ring-1 ring-ink/10">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-ink/55">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3 text-sm"
      />
    </label>
  );
}

function ArrowButtons({
  canUp,
  canDown,
  onUp,
  onDown,
}: {
  canUp: boolean;
  canDown: boolean;
  onUp: () => void;
  onDown: () => void;
}) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        onClick={onUp}
        disabled={!canUp}
        aria-label="Move up"
        className="rounded-lg bg-white px-2.5 py-1 text-sm ring-1 ring-ink/10 disabled:opacity-30"
      >
        ↑
      </button>
      <button
        type="button"
        onClick={onDown}
        disabled={!canDown}
        aria-label="Move down"
        className="rounded-lg bg-white px-2.5 py-1 text-sm ring-1 ring-ink/10 disabled:opacity-30"
      >
        ↓
      </button>
    </div>
  );
}
