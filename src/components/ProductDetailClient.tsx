"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, ShieldCheck, Truck, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatPrice } from "@/src/data/mockData";
import type { Brand, Category, Product } from "@/src/lib/catalog/types";
import { ProductCard } from "@/src/components/ProductCard";
import { ContactForm } from "@/src/components/ContactForm";
import { ProductQuickViewModal } from "@/src/components/ProductQuickViewModal";
import { company } from "@/src/lib/company";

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

interface ProductDetailClientProps {
  product: Product;
  products: Product[];
  categories: Category[];
  brands: Brand[];
}

export function ProductDetailClient({
  product,
  products,
  categories,
  brands,
}: ProductDetailClientProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const galleryImages = useMemo(() => {
    const images = product.gallery?.length ? product.gallery : [product.image];
    return Array.from(new Set(images.filter(Boolean)));
  }, [product.gallery, product.image]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const brand = brands.find((item) => item.id === product.brandId);
  const category = categories.find((item) => item.slug === product.categorySlug);
  const status = statusConfig[product.status];

  const relatedProducts = useMemo(
    () =>
      products
        .filter(
          (p) =>
            p.id !== product.id && p.categorySlug === product.categorySlug
        )
        .slice(0, 4),
    [product]
  );
  const selectedImage = galleryImages[selectedImageIndex] || product.image;

  function showPreviousImage() {
    setSelectedImageIndex((current) =>
      current === 0 ? galleryImages.length - 1 : current - 1
    );
  }

  function showNextImage() {
    setSelectedImageIndex((current) =>
      current === galleryImages.length - 1 ? 0 : current + 1
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          {"Главная"}
        </Link>
        <span>/</span>
        <Link href="/catalog" className="hover:text-foreground transition-colors">
          {"Каталог"}
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link
              href={`/catalog?category=${category.slug}`}
              className="hover:text-foreground transition-colors"
            >
              {category.title}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-foreground truncate max-w-[200px]">{product.title}</span>
      </div>

      <Button variant="ghost" size="sm" asChild className="mb-6">
        <Link href="/catalog">
          <ArrowLeft className="size-4 mr-1" />
          {"Назад в каталог"}
        </Link>
      </Button>

      {/* Main product section */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image gallery */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-secondary/20">
            <Image
              src={selectedImage}
              alt={product.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              <Badge
                variant="outline"
                className={`text-xs font-medium ${status.className}`}
              >
                {status.label}
              </Badge>
              {product.isNew && product.status !== "new" && (
                <Badge className="bg-primary text-primary-foreground text-xs">
                  {"Новинка"}
                </Badge>
              )}
            </div>
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPreviousImage}
                  className="absolute left-4 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md transition-colors hover:bg-card"
                  aria-label="Предыдущее фото"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={showNextImage}
                  className="absolute right-4 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md transition-colors hover:bg-card"
                  aria-label="Следующее фото"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>
          {/* Thumbnail row (placeholder for gallery) */}
          {galleryImages.length > 1 && (
          <div className="grid grid-cols-4 gap-2">
            {galleryImages.map((image, i) => (
              <button
                type="button"
                onClick={() => setSelectedImageIndex(i)}
                key={`${image}-${i}`}
                className={`relative aspect-square overflow-hidden rounded-lg border bg-secondary/20 ${
                  i === selectedImageIndex ? "border-primary ring-2 ring-primary/20" : "border-border"
                }`}
              >
                <Image
                  src={image}
                  alt={`${product.title} - вид ${i}`}
                  fill
                  className="object-cover"
                  sizes="100px"
                />
              </button>
            ))}
          </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col gap-5">
          {brand && (
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {brand.name} &middot; {brand.country}
            </span>
          )}
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">
            {product.title}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-primary">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-lg text-muted-foreground line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
            {product.oldPrice && (
              <Badge className="bg-accent text-accent-foreground">
                {`-${Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%`}
              </Badge>
            )}
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-4 rounded-lg bg-secondary/50 p-4">
            <div className="flex items-center gap-2 text-sm text-foreground">
              <Truck className="size-4 text-primary" />
              {"Доставка по РК"}
            </div>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <ShieldCheck className="size-4 text-primary" />
              {`Гарантия ${product.specs["Гарантия"] || "12 месяцев"}`}
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg" className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90 text-base">
                  {"Заказать"}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>{"Заказать"} {product.title}</DialogTitle>
                </DialogHeader>
                <ContactForm
                  productId={product.id}
                  productTitle={product.title}
                  source="product-page"
                />
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="lg" className="flex-1 text-base" asChild>
              <a href={company.phoneHref}>
                <Phone className="size-4 mr-2" />
                {"Позвонить"}
              </a>
            </Button>
          </div>

          {/* Quick specs */}
          <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
            <h3 className="text-sm font-semibold text-foreground mb-1">
              {"Основные характеристики"}
            </h3>
            {Object.entries(product.specs)
              .slice(0, 5)
              .map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between py-1 border-b border-border/50 last:border-b-0"
                >
                  <span className="text-sm text-muted-foreground">{key}</span>
                  <span className="text-sm font-medium text-foreground">
                    {value}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12">
        <Tabs defaultValue="description">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="description">{"Описание"}</TabsTrigger>
            <TabsTrigger value="specs">{"Характеристики"}</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-6">
            <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
              <p>{product.description}</p>
              <p>
                {"Данное оборудование предназначено для профессионального использования в предприятиях общественного питания, торговли и производства. Полностью сертифицировано и соответствует стандартам качества."}
              </p>
            </div>
          </TabsContent>
          <TabsContent value="specs" className="mt-6">
            <div className="max-w-xl rounded-lg border border-border overflow-hidden">
              {Object.entries(product.specs).map(([key, value], i) => (
                <div
                  key={key}
                  className={`flex justify-between px-4 py-3 ${
                    i % 2 === 0 ? "bg-secondary/30" : "bg-card"
                  }`}
                >
                  <span className="text-sm text-muted-foreground">{key}</span>
                  <span className="text-sm font-medium text-foreground">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-foreground">
            {"Похожие товары"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                brands={brands}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
          <ProductQuickViewModal
            product={quickViewProduct}
            brands={brands}
            open={!!quickViewProduct}
            onOpenChange={(open) => {
              if (!open) setQuickViewProduct(null);
            }}
          />
        </div>
      )}
    </div>
  );
}
