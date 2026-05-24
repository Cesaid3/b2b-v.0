"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { brands as fallbackBrands, formatPrice } from "@/src/data/mockData";
import type { Brand, Product } from "@/src/lib/catalog/types";
import { ContactForm } from "@/src/components/ContactForm";
import { useEffect, useMemo, useState } from "react";

interface ProductQuickViewModalProps {
  product: Product | null;
  brands?: Brand[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductQuickViewModal({
  product,
  brands = fallbackBrands,
  open,
  onOpenChange,
}: ProductQuickViewModalProps) {
  const [showForm, setShowForm] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const images = product.gallery?.length ? product.gallery : [product.image];
    return Array.from(new Set(images.filter(Boolean)));
  }, [product]);

  useEffect(() => {
    setSelectedImageIndex(0);
    setShowForm(false);
  }, [product?.id]);

  if (!product) return null;

  const brand = brands.find((item) => item.id === product.brandId);
  const selectedImage = galleryImages[selectedImageIndex] || product.image;
  const productHref = `/products/${encodeURIComponent(product.slug)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg">{product.title}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Image */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-secondary/30">
              <Image
                src={selectedImage}
                alt={product.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 300px"
              />
            </div>
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {galleryImages.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative aspect-square overflow-hidden rounded-md border bg-secondary/30 ${
                      index === selectedImageIndex ? "border-primary ring-2 ring-primary/20" : "border-border"
                    }`}
                    aria-label={`Показать фото ${index + 1}`}
                  >
                    <Image
                      src={image}
                      alt={`${product.title} - фото ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="72px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          {/* Info */}
          <div className="flex flex-col gap-3">
            {brand && (
              <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
                {brand.name} &middot; {brand.country}
              </span>
            )}
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-primary">
                {formatPrice(product.price)}
              </span>
              {product.oldPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.oldPrice)}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {product.description}
            </p>
            {/* Quick specs */}
            <div className="flex flex-col gap-1.5 rounded-lg bg-secondary/50 p-3">
              {Object.entries(product.specs)
                .slice(0, 4)
                .map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{key}</span>
                    <span className="font-medium text-foreground">{value}</span>
                  </div>
                ))}
            </div>
            <div className="flex flex-col gap-2 pt-2">
              {!showForm ? (
                <>
                  <Button
                    onClick={() => setShowForm(true)}
                    className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    {"Быстрая заявка"}
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={productHref}>{"Все характеристики"}</Link>
                  </Button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <h4 className="text-sm font-semibold text-foreground">
                    {"Быстрая заявка на"} {product.title}
                  </h4>
                  <ContactForm
                    productId={product.id}
                    productTitle={product.title}
                    source="quick-view"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
