"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Eye, ImagePlus, Loader2, Plus, Save, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Brand, CatalogData, Category, Product } from "@/src/lib/catalog/types";
import { smartProductMatch } from "@/src/lib/search/smart";

const emptyProduct: Omit<Product, "id"> = {
  slug: "",
  title: "",
  categorySlug: "",
  brandId: 0,
  country: "",
  price: 0,
  oldPrice: undefined,
  status: "available",
  image: "/placeholder.jpg",
  gallery: [],
  description: "",
  specs: {},
  isNew: false,
  isPopular: false,
  isPublished: true,
  seoTitle: "",
  seoDescription: "",
};

const statusLabels: Record<Product["status"], string> = {
  available: "В наличии",
  order: "Под заказ",
  low: "Заканчивается",
  new: "Новинка",
};

function specsToText(specs: Record<string, string>) {
  return Object.entries(specs)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
}

function textToSpecs(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .reduce<Record<string, string>>((acc, line) => {
      const [key, ...rest] = line.split(":");
      if (key && rest.length) acc[key.trim()] = rest.join(":").trim();
      return acc;
    }, {});
}

function galleryToText(product: Omit<Product, "id"> | Product) {
  return (product.gallery?.length ? product.gallery : product.image ? [product.image] : []).join("\n");
}

function linesToList(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function AdminProductsClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<Product, "id">>(emptyProduct);
  const [specsText, setSpecsText] = useState("");
  const [galleryText, setGalleryText] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadCatalog() {
    setLoading(true);
    const response = await fetch("/api/products?includeDrafts=true", { cache: "no-store" });
    const data = (await response.json()) as CatalogData;
    setProducts(data.products);
    setCategories(data.categories);
    setBrands(data.brands);
    setLoading(false);
  }

  useEffect(() => {
    loadCatalog();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return products;
    return products.filter((product) =>
      smartProductMatch(product, query, { brands, categories })
    );
  }, [brands, categories, products, query]);

  const galleryItems = useMemo(() => linesToList(galleryText), [galleryText]);

  function selectProduct(product: Product) {
    const { id: _id, ...rest } = product;
    setSelectedId(product.id);
    setForm(rest);
    setSpecsText(specsToText(product.specs));
    setGalleryText(galleryToText(product));
    setImageUrlInput("");
    setMessage("");
  }

  function createNewProduct() {
    setSelectedId(null);
    setForm({
      ...emptyProduct,
      categorySlug: categories[0]?.slug || "",
      brandId: brands[0]?.id || 0,
      country: brands[0]?.country || "",
    });
    setSpecsText("");
    setGalleryText("");
    setImageUrlInput("");
    setMessage("");
  }

  function updateForm<T extends keyof Omit<Product, "id">>(key: T, value: Omit<Product, "id">[T]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setGallery(next: string[]) {
    const normalized = Array.from(new Set(next));
    setGalleryText(normalized.join("\n"));
    updateForm("image", normalized[0] || "/placeholder.jpg");
    updateForm("gallery", normalized);
  }

  async function saveProduct() {
    setSaving(true);
    setMessage("");

    const gallery = linesToList(galleryText);
    const payload = {
      ...form,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
      brandId: Number(form.brandId),
      image: gallery[0] || form.image || "/placeholder.jpg",
      gallery,
      specs: textToSpecs(specsText),
      isNew: form.status === "new",
    };

    const response = await fetch(selectedId ? `/api/products/${selectedId}` : "/api/products", {
      method: selectedId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось сохранить товар.");
      setSaving(false);
      return;
    }

    const saved = (await response.json()) as Product;
    await loadCatalog();
    selectProduct(saved);
    setMessage("Карточка сохранена.");
    setSaving(false);
  }

  async function deleteSelectedProduct() {
    if (!selectedId) return;

    const response = await fetch(`/api/products/${selectedId}`, { method: "DELETE" });
    if (response.ok) {
      createNewProduct();
      await loadCatalog();
      setMessage("Карточка удалена.");
    }
  }

  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;

    setUploading(true);
    setMessage("");

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));

    const response = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось загрузить фото.");
      setUploading(false);
      return;
    }

    const data = (await response.json()) as { files: { url: string }[] };
    setGallery([...galleryItems, ...data.files.map((file) => file.url)]);
    setMessage("Фото загружены. Не забудьте сохранить карточку.");
    setUploading(false);
  }

  function addImageUrl() {
    const urls = linesToList(imageUrlInput);
    if (!urls.length) return;

    setGallery([...galleryItems, ...urls]);
    setImageUrlInput("");
  }

  function removeGalleryImage(url: string) {
    setGallery(galleryItems.filter((item) => item !== url));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Админка товаров</h1>
          <p className="text-sm text-muted-foreground">
            Управление карточками каталога: данные, статусы, фото, описание и характеристики.
          </p>
        </div>
        <Button onClick={createNewProduct} className="bg-primary text-primary-foreground">
          <Plus className="mr-2 size-4" />
          Новый товар
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit border-border bg-card p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск в админке..."
              className="pl-9"
            />
          </div>

          <div className="flex max-h-[680px] flex-col gap-2 overflow-y-auto pr-1">
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Загрузка...</p>
            ) : (
              filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => selectProduct(product)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    selectedId === product.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-secondary/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="line-clamp-2 text-sm font-semibold text-foreground">
                        {product.title}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {statusLabels[product.status]} · {product.price.toLocaleString("ru-RU")} ₸
                      </p>
                    </div>
                    {product.isPublished !== false && <Eye className="size-4 shrink-0 text-primary" />}
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        <Card className="border-border bg-card p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                {selectedId ? "Редактирование карточки" : "Новая карточка"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Заполните поля так, как товар должен отображаться в каталоге.
              </p>
            </div>
            <div className="flex gap-2">
              {selectedId && (
                <Button variant="outline" onClick={deleteSelectedProduct}>
                  <Trash2 className="mr-2 size-4" />
                  Удалить
                </Button>
              )}
              <Button onClick={saveProduct} disabled={saving}>
                <Save className="mr-2 size-4" />
                {saving ? "Сохранение..." : "Сохранить"}
              </Button>
            </div>
          </div>

          {message && (
            <div className="mb-4 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground">
              {message}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Название">
              <Input value={form.title} onChange={(event) => updateForm("title", event.target.value)} />
            </Field>
            <Field label="Slug">
              <Input value={form.slug} onChange={(event) => updateForm("slug", event.target.value)} />
            </Field>
            <Field label="Категория">
              <Select value={form.categorySlug} onValueChange={(value) => updateForm("categorySlug", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите категорию" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.slug} value={category.slug}>
                      {category.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Бренд">
              <Select
                value={form.brandId ? String(form.brandId) : ""}
                onValueChange={(value) => {
                  const brand = brands.find((item) => item.id === Number(value));
                  updateForm("brandId", Number(value));
                  if (brand) updateForm("country", brand.country);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите бренд" />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((brand) => (
                    <SelectItem key={brand.id} value={String(brand.id)}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Страна">
              <Input value={form.country} onChange={(event) => updateForm("country", event.target.value)} />
            </Field>
            <Field label="Статус">
              <Select
                value={form.status}
                onValueChange={(value) => updateForm("status", value as Product["status"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Цена">
              <Input
                type="number"
                value={form.price || ""}
                onChange={(event) => updateForm("price", Number(event.target.value))}
              />
            </Field>
            <Field label="Старая цена">
              <Input
                type="number"
                value={form.oldPrice || ""}
                onChange={(event) =>
                  updateForm("oldPrice", event.target.value ? Number(event.target.value) : undefined)
                }
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-4">
            <Field label="Фото и галерея">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border bg-secondary/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Загрузить изображения</p>
                    <p className="text-xs text-muted-foreground">
                      Можно выбрать сразу несколько файлов. JPG, PNG, WEBP или GIF до 5 МБ.
                    </p>
                  </div>
                  <Button asChild variant="outline" disabled={uploading}>
                    <label className="cursor-pointer">
                      {uploading ? (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      ) : (
                        <ImagePlus className="mr-2 size-4" />
                      )}
                      {uploading ? "Загрузка..." : "Выбрать фото"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        multiple
                        className="sr-only"
                        onChange={(event) => {
                          uploadImages(event.target.files);
                          event.target.value = "";
                        }}
                      />
                    </label>
                  </Button>
                </div>

                <div className="grid gap-2 rounded-lg border border-border bg-card p-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="image-url-input" className="text-xs text-muted-foreground">
                      Добавить фото по ссылке
                    </Label>
                    <Textarea
                      id="image-url-input"
                      value={imageUrlInput}
                      onChange={(event) => setImageUrlInput(event.target.value)}
                      rows={2}
                      placeholder={"/images/products/example.jpg\n/uploads/products/example.webp"}
                    />
                  </div>
                  <Button type="button" variant="outline" onClick={addImageUrl}>
                    Добавить
                  </Button>
                </div>

                {galleryItems.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {galleryItems.map((url, index) => (
                      <div key={`${url}-${index}`} className="group relative overflow-hidden rounded-lg border border-border bg-secondary/20">
                        <div className="relative aspect-square">
                          <img src={url} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div className="absolute left-2 top-2 rounded-md bg-card/90 px-2 py-1 text-xs text-foreground shadow">
                          {index === 0 ? "Главное" : `Фото ${index + 1}`}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(url)}
                          className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-card/90 text-foreground opacity-100 shadow transition-colors hover:bg-destructive hover:text-destructive-foreground"
                          aria-label="Удалить фото из галереи"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <Textarea
                  value={galleryText}
                  onChange={(event) => setGalleryText(event.target.value)}
                  rows={3}
                  placeholder="/images/products/example.jpg"
                />
              </div>
            </Field>
            <Field label="Описание">
              <Textarea
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                rows={5}
              />
            </Field>
            <Field label="Характеристики">
              <Textarea
                value={specsText}
                onChange={(event) => setSpecsText(event.target.value)}
                rows={6}
                placeholder={"Мощность: 12 кВт\nГарантия: 12 месяцев"}
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <CheckField
              label="Опубликован"
              checked={form.isPublished !== false}
              onCheckedChange={(checked) => updateForm("isPublished", Boolean(checked))}
            />
            <CheckField
              label="Популярный"
              checked={form.isPopular}
              onCheckedChange={(checked) => updateForm("isPopular", Boolean(checked))}
            />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="SEO title">
              <Input
                value={form.seoTitle || ""}
                onChange={(event) => updateForm("seoTitle", event.target.value)}
              />
            </Field>
            <Field label="SEO description">
              <Input
                value={form.seoDescription || ""}
                onChange={(event) => updateForm("seoDescription", event.target.value)}
              />
            </Field>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm font-medium text-foreground">{label}</Label>
      {children}
    </div>
  );
}

function CheckField({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm">
      <Checkbox checked={checked} onCheckedChange={(value) => onCheckedChange(Boolean(value))} />
      {label}
    </label>
  );
}
