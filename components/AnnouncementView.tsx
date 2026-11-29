import Link from "next/link";
import { safeLink, splitHighlight, type AnnouncementTheme, type Storefront } from "@/lib/storefront";

const THEME_CLASSES: Record<AnnouncementTheme, { bar: string; highlight: string }> = {
  dark: { bar: "bg-ink text-white", highlight: "text-saffron" },
  saffron: { bar: "bg-saffron text-ink", highlight: "text-white" },
  rose: { bar: "bg-rose text-white", highlight: "text-butter" },
};

// The bar shoppers see. The admin editor renders the same component for its live preview.
export function AnnouncementView({ announcement }: { announcement: Storefront["announcement"] }) {
  if (!announcement.enabled || !announcement.text) return null;

  const classes = THEME_CLASSES[announcement.theme];
  const link = safeLink(announcement.link);
  const content = splitHighlight(announcement.text).map((part, index) => (
    <span key={index} className={part.highlight ? classes.highlight : undefined}>
      {part.text}
    </span>
  ));

  return (
    <div className={`${classes.bar} px-4 py-2 text-center text-xs font-medium sm:text-sm`}>
      {link ? (
        <Link href={link} className="hover:underline">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}
