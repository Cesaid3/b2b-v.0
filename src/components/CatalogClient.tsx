"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  type Brand,
  type CatalogData,
  type Category,
  type Product,
} from "@/src/lib/catalog/types";
import { ProductCard } from "@/src/components/ProductCard";
import { ProductQuickViewModal } from "@/src/components/ProductQuickViewModal";
import { smartProductMatch } from "@/src/lib/search/smart";

type SortOption = "popular" | "price-asc" | "price-desc";
type StatusFilter = Product["status"] | "all";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "popular", label: "По популярности" },
  { value: "price-asc", label: "Цена: по возрастанию" },
  { value: "price-desc", label: "Цена: по убыванию" },
];

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "available", label: "В наличии" },
  { value: "new", label: "Новинки" },
  { value: "order", label: "Под заказ" },
  { value: "low", label: "Заканчивается" },
];

export function CatalogClient() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("search") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedBrands, setSelectedBrands] = useState<number[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortOption>("popular");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const cat = searchParams.get("category");
    const search = searchParams.get("search");
    setSelectedCategories(cat ? [cat] : []);
    setSearchQuery(search || "");
  }, [searchParams]);

  useEffect(() => {
    async function loadCatalog() {
      setLoading(true);
      const response = await fetch("/api/products", { cache: "no-store" });
      const data = (await response.json()) as CatalogData;
      setProducts(data.products);
      setCategories(data.categories);
      setBrands(data.brands);
      setLoading(false);
    }

    loadCatalog();
  }, []);

  function toggleCategory(slug: string) {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleBrand(id: number) {
    setSelectedBrands((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  }

  function clearFilters() {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedBrands([]);
    setStatusFilter("all");
    setSort("popular");
  }

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search
    if (searchQuery.trim()) {
      result = result.filter((product) =>
        smartProductMatch(product, searchQuery, { brands, categories })
      );
    }

    // Category
    if (selectedCategories.length > 0) {
      result = result.filter((p) =>
        selectedCategories.includes(p.categorySlug)
      );
    }

    // Brand
    if (selectedBrands.length > 0) {
      result = result.filter((p) => selectedBrands.includes(p.brandId));
    }

    // Status
    if (statusFilter !== "all") {
      result = result.filter((p) => p.status === statusFilter);
    }

    // Sort
    switch (sort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "popular":
      default:
        result.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
        break;
    }

    return result;
  }, [brands, categories, products, searchQuery, selectedCategories, selectedBrands, statusFilter, sort]);

  const activeFiltersCount =
    selectedCategories.length +
    selectedBrands.length +
    (statusFilter !== "all" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const filterSidebar = (
    <div className="flex flex-col gap-6">
      {/* Categories */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">
          {"Категории"}
        </h3>
        <div className="flex flex-col gap-2">
          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedCategories.includes(cat.slug)}
                onCheckedChange={() => toggleCategory(cat.slug)}
              />
              <span className="text-sm text-foreground">{cat.title}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {cat.count}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">
          {"Бренды"}
        </h3>
        <div className="flex flex-col gap-2">
          {brands.map((brand) => (
            <label
              key={brand.id}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedBrands.includes(brand.id)}
                onCheckedChange={() => toggleBrand(brand.id)}
              />
              <span className="text-sm text-foreground">{brand.name}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {brand.country}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Status */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">
          {"Наличие"}
        </h3>
        <div className="flex flex-col gap-2">
          {statusOptions.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={statusFilter === option.value}
                onCheckedChange={() =>
                  setStatusFilter(
                    statusFilter === option.value ? "all" : (option.value as StatusFilter)
                  )
                }
              />
              <span className="text-sm text-foreground">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Clear */}
      {activeFiltersCount > 0 && (
        <Button variant="outline" onClick={clearFilters} className="w-full">
          {"Сбросить фильтры"}
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <a href="/" className="hover:text-foreground transition-colors">
          {"Главная"}
        </a>
        <span>/</span>
        <span className="text-foreground">{"Каталог"}</span>
      </div>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-foreground">{"Каталог оборудования"}</h1>
        <p className="text-sm text-muted-foreground">
          {loading ? "Загрузка каталога..." : <>{"Найдено:"} {filteredProducts.length} {"товаров"}</>}
        </p>
      </div>

      {/* Search and sort bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Поиск по каталогу..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              aria-label="Очистить поиск"
            >
              <X className="size-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
            <SelectTrigger className="w-52">
              <ArrowUpDown className="size-4 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Mobile filter trigger */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="lg:hidden">
                <SlidersHorizontal className="size-4 mr-2" />
                {"Фильтры"}
                {activeFiltersCount > 0 && (
                  <Badge className="ml-1.5 bg-primary text-primary-foreground size-5 p-0 flex items-center justify-center text-[10px]">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto">
              <SheetHeader>
                <SheetTitle>{"Фильтры"}</SheetTitle>
              </SheetHeader>
              <div className="px-4 pt-4">{filterSidebar}</div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Active filters */}
      {activeFiltersCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {selectedCategories.map((slug) => {
            const cat = categories.find((c) => c.slug === slug);
            return cat ? (
              <Badge
                key={slug}
                variant="secondary"
                className="gap-1 cursor-pointer"
                onClick={() => toggleCategory(slug)}
              >
                {cat.title}
                <X className="size-3" />
              </Badge>
            ) : null;
          })}
          {selectedBrands.map((id) => {
            const brand = brands.find((b) => b.id === id);
            return brand ? (
              <Badge
                key={id}
                variant="secondary"
                className="gap-1 cursor-pointer"
                onClick={() => toggleBrand(id)}
              >
                {brand.name}
                <X className="size-3" />
              </Badge>
            ) : null;
          })}
          {statusFilter !== "all" && (
            <Badge
              variant="secondary"
              className="gap-1 cursor-pointer"
              onClick={() => setStatusFilter("all")}
            >
              {statusOptions.find((s) => s.value === statusFilter)?.label}
              <X className="size-3" />
            </Badge>
          )}
          <button
            onClick={clearFilters}
            className="text-xs text-muted-foreground hover:text-foreground underline"
          >
            {"Очистить все"}
          </button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-24 rounded-xl border border-border bg-card p-5">
            {filterSidebar}
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          {filteredProducts.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  brands={brands}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-secondary mb-4">
                <Search className="size-7 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                {"Ничего не найдено"}
              </h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                {"Попробуйте изменить параметры поиска или сбросить фильтры"}
              </p>
              <Button variant="outline" onClick={clearFilters} className="mt-4">
                {"Сбросить фильтры"}
              </Button>
            </div>
          )}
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
    </div>
  );
}
