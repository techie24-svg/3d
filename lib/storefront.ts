// Editable storefront content. Pure module: shared by the admin editor (client) and the public site (server).

export const HOME_SECTION_IDS = ["categories", "ways", "finder", "popular", "budget", "how", "corporate", "faq"] as const;
export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export const HOME_SECTION_LABELS: Record<HomeSectionId, string> = {
  categories: "Category circles",
  ways: "Three ways to order",
  finder: "Gift finder",
  popular: "Popular right now",
  budget: "Gifts for every budget",
  how: "How it works",
  corporate: "Corporate and bulk gifting",
  faq: "Questions, answered",
};

export const ANNOUNCEMENT_THEMES = ["dark", "saffron", "rose"] as const;
export type AnnouncementTheme = (typeof ANNOUNCEMENT_THEMES)[number];

export const ANNOUNCEMENT_THEME_LABELS: Record<AnnouncementTheme, string> = {
  dark: "Midnight",
  saffron: "Saffron",
  rose: "Rose",
};

export type Faq = { q: string; a: string };
export type HomeSection = { id: HomeSectionId; visible: boolean };

export type Storefront = {
  announcement: { enabled: boolean; text: string; link: string; theme: AnnouncementTheme };
  hero: {
    badge: string;
    headline: string;
    subhead: string;
    primaryText: string;
    primaryLink: string;
    secondaryText: string;
    secondaryLink: string;
  };
  trust: string[];
  faqs: Faq[];
  contact: { whatsapp: string; greeting: string; email: string; instagram: string; hours: string };
  sections: HomeSection[];
};

export const MAX_TRUST = 3;
export const MAX_FAQS = 20;

export const DEFAULT_STOREFRONT: Storefront = {
  announcement: {
    enabled: true,
    text: "*Free design preview* before you pay · Made to order in India · Chat with us on WhatsApp",
    link: "",
    theme: "dark",
  },
  hero: {
    badge: "Made to order in India",
    headline: "Gifts they will *never find* on a shelf.",
    subhead:
      "Add a name or a photo, pick your colours, and see your 3D printed gift before you pay. Keychains, lamps, name plates and more.",
    primaryText: "Shop gifts",
    primaryLink: "/shop",
    secondaryText: "Write your idea",
    secondaryLink: "/idea",
  },
  trust: ["Free design preview", "Pay after you approve", "Chat on WhatsApp"],
  faqs: [
    {
      q: "Do I pay before seeing my design?",
      a: "No. You send a request, we share a preview on WhatsApp, and you pay only after you approve it.",
    },
    {
      q: "How long does it take?",
      a: "Every gift is printed to order. We confirm the timeline on WhatsApp when we send your preview, so you know before you pay.",
    },
    {
      q: "What are the gifts made of?",
      a: "They are 3D printed in multi-colour PLA, a plant-based plastic that gives smooth, bright colours.",
    },
    {
      q: "Which photo works best?",
      a: "A clear, well-lit photo with the face in the centre. We check every photo before printing and tell you if a better one is needed.",
    },
    {
      q: "Can I order in bulk for a team or event?",
      a: "Yes. Send us the idea and the quantity and we will share a plan and price on WhatsApp.",
    },
  ],
  contact: {
    whatsapp: "",
    greeting: "Hi CustomPrint, I'd like help choosing a gift.",
    email: "",
    instagram: "",
    hours: "",
  },
  sections: HOME_SECTION_IDS.map((id) => ({ id, visible: true })),
};

function text(value: unknown, fallback: string): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function normalizeSections(raw: unknown): HomeSection[] {
  const saved = Array.isArray(raw) ? raw : [];
  const seen = new Set<HomeSectionId>();
  const sections: HomeSection[] = [];
  for (const item of saved) {
    const entry = record(item);
    const id = HOME_SECTION_IDS.find((known) => known === entry.id);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    sections.push({ id, visible: entry.visible !== false });
  }
  // Sections added to the code after the settings were saved still show up, at the end.
  for (const id of HOME_SECTION_IDS) {
    if (!seen.has(id)) sections.push({ id, visible: true });
  }
  return sections;
}

function normalizeFaqs(raw: unknown): Faq[] {
  if (!Array.isArray(raw)) return DEFAULT_STOREFRONT.faqs;
  return raw
    .map((item) => {
      const entry = record(item);
      return { q: text(entry.q, ""), a: text(entry.a, "") };
    })
    .filter((faq) => faq.q !== "" && faq.a !== "")
    .slice(0, MAX_FAQS);
}

// Accepts anything (saved JSON or form input) and returns a complete, valid Storefront.
export function normalizeStorefront(raw: unknown): Storefront {
  const input = record(raw);
  const ann = record(input.announcement);
  const hero = record(input.hero);
  const contact = record(input.contact);
  const defaults = DEFAULT_STOREFRONT;

  const theme = ANNOUNCEMENT_THEMES.find((t) => t === ann.theme) ?? defaults.announcement.theme;
  const trust = Array.isArray(input.trust)
    ? input.trust.map((t) => text(t, "")).filter((t) => t !== "").slice(0, MAX_TRUST)
    : defaults.trust;

  return {
    announcement: {
      enabled: typeof ann.enabled === "boolean" ? ann.enabled : defaults.announcement.enabled,
      text: text(ann.text, defaults.announcement.text),
      link: text(ann.link, defaults.announcement.link),
      theme,
    },
    hero: {
      badge: text(hero.badge, defaults.hero.badge),
      headline: text(hero.headline, defaults.hero.headline) || defaults.hero.headline,
      subhead: text(hero.subhead, defaults.hero.subhead),
      primaryText: text(hero.primaryText, defaults.hero.primaryText) || defaults.hero.primaryText,
      primaryLink: text(hero.primaryLink, defaults.hero.primaryLink) || defaults.hero.primaryLink,
      secondaryText: text(hero.secondaryText, defaults.hero.secondaryText),
      secondaryLink: text(hero.secondaryLink, defaults.hero.secondaryLink),
    },
    trust,
    faqs: normalizeFaqs(input.faqs),
    contact: {
      whatsapp: text(contact.whatsapp, defaults.contact.whatsapp).replace(/\D/g, ""),
      greeting: text(contact.greeting, defaults.contact.greeting) || defaults.contact.greeting,
      email: text(contact.email, defaults.contact.email),
      instagram: text(contact.instagram, defaults.contact.instagram),
      hours: text(contact.hours, defaults.contact.hours),
    },
    sections: normalizeSections(input.sections),
  };
}

// Splits "Gifts they will *never find* on a shelf." into plain and highlighted parts.
export function splitHighlight(value: string): Array<{ text: string; highlight: boolean }> {
  return value
    .split(/\*([^*]+)\*/)
    .map((part, index) => ({ text: part, highlight: index % 2 === 1 }))
    .filter((part) => part.text !== "");
}

// Links are either site paths or full web addresses. Anything else (javascript:, data:) is dropped.
export function safeLink(value: string): string {
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  if (/^https?:\/\//i.test(value)) return value;
  return "";
}
