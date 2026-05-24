"use client";

import { useEffect, useMemo, useState } from "react";
import type { Brand, CatalogData, Product } from "@/src/lib/catalog/types";
import { ProductCard } from "@/src/components/ProductCard";
import { ProductQuickViewModal } from "@/src/components/ProductQuickViewModal";

export function ProductGrid() {
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    async function loadProducts() {
      const response = await fetch("/api/products", { cache: "no-store" });
      const data = (await response.json()) as CatalogData;
      setProducts(data.products);
      setBrands(data.brands);
    }

    loadProducts();
  }, []);

  const popularProducts = useMemo(
    () => products.filter((p) => p.isPopular),
    [products]
  );

  return (
    <section className="py-16 md:py-20 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <h2 className="text-balance text-3xl font-bold text-foreground md:text-4xl">
            {"Популярные товары"}
          </h2>
          <p className="mt-3 text-muted-foreground text-base">
            {"Лучшее оборудование по версии наших клиентов"}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              brands={brands}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </div>
      <ProductQuickViewModal
        product={quickViewProduct}
        brands={brands}
        open={!!quickViewProduct}
        onOpenChange={(open) => {
          if (!open) setQuickViewProduct(null);
        }}
      />
    </section>
  );
}
