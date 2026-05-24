import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/src/components/Header";
import { Footer } from "@/src/components/Footer";
import { ProductDetailClient } from "@/src/components/ProductDetailClient";
import { getProductBySlug, readCatalog } from "@/src/lib/catalog/store";
import { company } from "@/src/lib/company";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

function getSlugCandidates(slug: string) {
  const candidates = new Set([slug]);

  try {
    const decoded = decodeURIComponent(slug);
    candidates.add(decoded);
    candidates.add(Buffer.from(decoded, "utf8").toString("latin1"));
    candidates.add(Buffer.from(decoded, "latin1").toString("utf8"));
  } catch {
    // Keep the original slug when the route segment is already decoded.
  }

  candidates.add(Buffer.from(slug, "utf8").toString("latin1"));
  candidates.add(Buffer.from(slug, "latin1").toString("utf8"));

  return candidates;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  let product = await getProductBySlug(slug);

  if (!product) {
    for (const candidate of getSlugCandidates(slug)) {
      product = await getProductBySlug(candidate);
      if (product) break;
    }
  }

  return {
    title: product
      ? `${product.seoTitle || product.title} - ${company.legalName}`
      : `Товар не найден - ${company.legalName}`,
    description: product?.seoDescription || product?.description || "Страница товара",
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const catalog = await readCatalog();
  const slugCandidates = getSlugCandidates(slug);
  const product = catalog.products.find(
    (item) => slugCandidates.has(item.slug) && item.isPublished !== false
  );

  if (!product) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <ProductDetailClient
          product={product}
          products={catalog.products}
          categories={catalog.categories}
          brands={catalog.brands}
        />
      </main>
      <Footer />
    </div>
  );
}
