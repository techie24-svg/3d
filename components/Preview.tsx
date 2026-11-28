import type { ColorName } from "@/lib/colors";
import { colorHex } from "@/lib/colors";
import { fontVar, type FontKey } from "@/lib/fonts";
import type { Product, Zone } from "@/lib/types";

type PreviewProps = {
  product: Pick<Product, "text_zone" | "image_zone" | "image_url">;
  text: string;
  font: FontKey;
  baseColor: ColorName;
  textColor: ColorName;
  imageUrl?: string;
};

function zoneStyle(zone: Zone) {
  return { left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.w}%`, height: `${zone.h}%` };
}

// Approximate fit: keep text inside the zone width and height.
// Container queries (cqw) make sizes relative to the preview box.
function textSize(text: string, zone: Zone): string {
  const byWidth = zone.w / (Math.max(text.length, 1) * 0.6);
  const byHeight = zone.h * 0.8;
  return `${Math.min(byWidth, byHeight)}cqw`;
}

export function Preview({ product, text, font, baseColor, textColor, imageUrl }: PreviewProps) {
  return (
    <div
      className="relative aspect-square w-full overflow-hidden rounded-3xl bg-[#f3ece4]"
      style={{ containerType: "inline-size" }}
    >
      {product.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.image_url} alt="" className="absolute inset-0 h-full w-full object-contain" />
      ) : (
        <div
          className="absolute inset-[8%] rounded-[12%] shadow-lg transition-colors"
          style={{ backgroundColor: colorHex(baseColor) }}
        />
      )}

      {text && (
        <div
          className="absolute flex items-center justify-center overflow-hidden"
          style={{ ...zoneStyle(product.text_zone), color: colorHex(textColor), fontFamily: fontVar(font) }}
        >
          <span style={{ fontSize: textSize(text, product.text_zone), whiteSpace: "nowrap", lineHeight: 1 }}>
            {text}
          </span>
        </div>
      )}

      {imageUrl && product.image_zone && (
        <div className="absolute overflow-hidden rounded-xl" style={zoneStyle(product.image_zone)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt="" className="h-full w-full object-cover" />
        </div>
      )}
    </div>
  );
}
