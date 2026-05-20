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
import type { Product } from "@/src/data/mockData";
import { formatPrice, getBrandById } from "@/src/data/mockData";
import { ContactForm } from "@/src/components/ContactForm";
import { useState } from "react";

interface ProductQuickViewModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductQuickViewModal({
  product,
  open,
  onOpenChange,
}: ProductQuickViewModalProps) {
  const [showForm, setShowForm] = useState(false);

  if (!product) return null;

  const brand = getBrandById(product.brandId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg">{product.title}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden rounded-lg bg-secondary/30">
            <Image
              src={product.image}
              alt={product.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 300px"
            />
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
                    <Link href={`/products/${product.slug}`}>{"Все характеристики"}</Link>
                  </Button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <h4 className="text-sm font-semibold text-foreground">
                    {"Быстрая заявка на"} {product.title}
                  </h4>
                  <ContactForm />
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
