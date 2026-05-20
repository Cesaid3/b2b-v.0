import type { Metadata } from "next";
import { Header } from "@/src/components/Header";
import { Footer } from "@/src/components/Footer";
import { ProductDetailClient } from "@/src/components/ProductDetailClient";
import { products } from "@/src/data/mockData";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  return {
    title: product
      ? `${product.title} — EquipTrade KZ`
      : "Товар не найден — EquipTrade KZ",
    description: product?.description || "Страница товара",
  };
}

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <ProductDetailClient slug={slug} />
      </main>
      <Footer />
    </div>
  );
}
