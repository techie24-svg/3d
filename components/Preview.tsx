import type { ColorName } from "@/lib/colors";
import type { FontKey } from "@/lib/fonts";
import type { Product } from "@/lib/types";
import { ProductArt } from "./ProductArt";

type PreviewProps = {
  product: Pick<Product, "shape" | "text_zone" | "image_zone">;
  text: string;
  font: FontKey;
  baseColor: ColorName;
  textColor: ColorName;
  imageUrl?: string;
  backgroundClass?: string;
};

export function Preview({
  product,
  text,
  font,
  baseColor,
  textColor,
  imageUrl,
  backgroundClass = "bg-butter",
}: PreviewProps) {
  return (
    <div className={`aspect-square w-full rounded-[2rem] p-[8%] ${backgroundClass}`}>
      <ProductArt
        shape={product.shape}
        text={text}
        font={font}
        baseColor={baseColor}
        textColor={textColor}
        textZone={product.text_zone}
        imageZone={product.image_zone}
        imageUrl={imageUrl}
      />
    </div>
  );
}
