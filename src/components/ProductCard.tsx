"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { brands as fallbackBrands, formatPrice } from "@/src/data/mockData";
import type { Brand, Product } from "@/src/lib/catalog/types";

interface ProductCardProps {
  product: Product;
  brands?: Brand[];
  onQuickView?: (product: Product) => void;
}

const statusConfig: Record<
  Product["status"],
  { label: string; className: string }
> = {
  available: {
    label: "В наличии",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  order: {
    label: "Под заказ",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  low: {
    label: "Заканчивается",
    className: "bg-rose-100 text-rose-800 border-rose-200",
  },
  new: {
    label: "Новинка",
    className: "bg-primary/10 text-primary border-primary/20",
  },
};

export function ProductCard({ product, brands = fallbackBrands, onQuickView }: ProductCardProps) {
  const brand = brands.find((item) => item.id === product.brandId);
  const status = statusConfig[product.status];
  const productHref = `/products/${encodeURIComponent(product.slug)}`;

  return (
    <Card className="group relative flex flex-col overflow-hidden border border-border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary/30">
        <Image
          src={product.image}
          alt={product.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <Badge
            variant="outline"
            className={`text-[11px] font-medium ${status.className}`}
          >
            {status.label}
          </Badge>
          {product.isNew && product.status !== "new" && (
            <Badge className="bg-primary text-primary-foreground text-[11px]">
              {"Новинка"}
            </Badge>
          )}
        </div>
        {/* Quick view button */}
        {onQuickView && (
          <button
            onClick={() => onQuickView(product)}
            className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md opacity-0 transition-all group-hover:opacity-100 hover:bg-card"
            aria-label="Быстрый просмотр"
          >
            <Eye className="size-4" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        {brand && (
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            {brand.name}
          </span>
        )}
        <h3 className="text-sm font-semibold text-foreground leading-snug line-clamp-2 min-h-[2.5rem]">
          {product.title}
        </h3>
        {/* Price */}
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-lg font-bold text-primary">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>
        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <Button asChild className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90" size="sm">
            <Link href={productHref}>{"Подробнее"}</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
