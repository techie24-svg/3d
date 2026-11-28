import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/products";
import { Configurator } from "./configurator";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.active) notFound();

  return <Configurator product={product} />;
}
