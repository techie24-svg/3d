import { getStorefront, whatsappNumber } from "@/lib/settings";

export async function WhatsAppFab() {
  const storefront = await getStorefront();
  const number = whatsappNumber(storefront);
  if (!number) return null;
  const href = `https://wa.me/${number}?text=${encodeURIComponent(storefront.contact.greeting)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-2xl text-white shadow-lg shadow-black/20 transition hover:scale-105"
    >
      <svg viewBox="0 0 32 32" className="h-7 w-7 fill-current" aria-hidden>
        <path d="M16.04 3C9.4 3 4 8.4 4 15.02c0 2.12.56 4.18 1.62 6L4 28l7.2-1.9a12 12 0 0 0 4.84 1.02h.01C22.68 27.12 28 21.72 28 15.1 28 8.4 22.68 3 16.04 3Zm0 21.9h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.22-4.28 1.12 1.14-4.16-.24-.38a9.88 9.88 0 0 1-1.52-5.3c0-5.46 4.44-9.9 9.92-9.9 5.46 0 9.9 4.44 9.9 9.9 0 5.48-4.44 9.92-9.9 9.92Zm5.44-7.42c-.3-.14-1.76-.86-2.04-.96-.28-.1-.48-.14-.68.14-.2.3-.78.96-.96 1.16-.18.2-.34.22-.64.08a8.1 8.1 0 0 1-2.4-1.48 9 9 0 0 1-1.66-2.06c-.18-.3-.02-.46.14-.6.14-.14.3-.34.46-.52.14-.18.2-.3.3-.5.1-.2.04-.38-.02-.52-.08-.14-.68-1.64-.94-2.24-.24-.58-.5-.5-.68-.5h-.58c-.2 0-.52.08-.8.38-.28.3-1.06 1.04-1.06 2.54s1.08 2.94 1.24 3.14c.14.2 2.12 3.24 5.14 4.54.72.32 1.28.5 1.72.64.72.22 1.38.2 1.9.12.58-.08 1.76-.72 2-1.42.24-.7.24-1.3.18-1.42-.08-.12-.28-.2-.58-.34Z" />
      </svg>
    </a>
  );
}
