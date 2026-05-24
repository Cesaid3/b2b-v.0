"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, ImagePlus, Plus, Save, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Brand, CatalogData } from "@/src/lib/catalog/types";

const emptyBrand: Omit<Brand, "id"> = {
  name: "",
  country: "",
  logoUrl: "",
  isPublished: true,
};

export function AdminBrandsClient() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<Brand, "id">>(emptyBrand);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadBrands() {
    setLoading(true);
    const response = await fetch("/api/products?includeDrafts=true", { cache: "no-store" });
    const data = (await response.json()) as CatalogData;
    setBrands(data.brands);
    setLoading(false);
  }

  useEffect(() => {
    loadBrands();
  }, []);

  const filteredBrands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return brands;
    return brands.filter((brand) =>
      `${brand.name} ${brand.country}`.toLowerCase().includes(normalized)
    );
  }, [brands, query]);

  function selectBrand(brand: Brand) {
    const { id: _id, ...rest } = brand;
    setSelectedId(brand.id);
    setForm({ ...emptyBrand, ...rest });
    setMessage("");
  }

  function createNewBrand() {
    setSelectedId(null);
    setForm(emptyBrand);
    setMessage("");
  }

  async function uploadLogo(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage("");

    const body = new FormData();
    body.append("target", "brands");
    body.append("files", file);

    const response = await fetch("/api/admin/upload", {
      method: "POST",
      body,
    });

    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось загрузить логотип.");
      setUploading(false);
      return;
    }

    const data = (await response.json()) as { files: { url: string }[] };
    setForm((current) => ({ ...current, logoUrl: data.files[0]?.url || current.logoUrl }));
    setUploading(false);
  }

  async function saveBrand() {
    setSaving(true);
    setMessage("");

    const response = await fetch(selectedId ? `/api/brands/${selectedId}` : "/api/brands", {
      method: selectedId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось сохранить бренд.");
      setSaving(false);
      return;
    }

    const saved = (await response.json()) as Brand;
    await loadBrands();
    selectBrand(saved);
    setMessage("Бренд сохранен.");
    setSaving(false);
  }

  async function deleteSelectedBrand() {
    if (!selectedId) return;

    const response = await fetch(`/api/brands/${selectedId}`, { method: "DELETE" });
    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось удалить бренд.");
      return;
    }

    createNewBrand();
    await loadBrands();
    setMessage("Бренд удален.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Бренды</h1>
          <p className="text-sm text-muted-foreground">
            Добавляйте производителей и миниатюры логотипов для витрины брендов.
          </p>
        </div>
        <Button onClick={createNewBrand}>
          <Plus className="mr-2 size-4" />
          Новый бренд
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit border-border bg-card p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск бренда..."
              className="pl-9"
            />
          </div>
          <div className="flex max-h-[680px] flex-col gap-2 overflow-y-auto pr-1">
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Загрузка...</p>
            ) : (
              filteredBrands.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => selectBrand(brand)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    selectedId === brand.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-secondary/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <BrandLogo brand={brand} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{brand.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {brand.country || "Страна не указана"}
                        </p>
                      </div>
                    </div>
                    {brand.isPublished !== false && <Eye className="size-4 shrink-0 text-primary" />}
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
                {selectedId ? "Редактирование бренда" : "Новый бренд"}
              </h2>
              <p className="text-sm text-muted-foreground">
                После сохранения бренд появится в карточках, фильтрах и блоке партнеров.
              </p>
            </div>
            <div className="flex gap-2">
              {selectedId && (
                <Button variant="outline" onClick={deleteSelectedBrand}>
                  <Trash2 className="mr-2 size-4" />
                  Удалить
                </Button>
              )}
              <Button onClick={saveBrand} disabled={saving || uploading}>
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

          <div className="grid gap-5 md:grid-cols-[220px_1fr]">
            <div className="flex flex-col gap-3">
              <Label className="text-sm font-medium text-foreground">Лого-миниатюра</Label>
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary/30">
                {form.logoUrl ? (
                  <Image
                    src={form.logoUrl}
                    alt={form.name || "Логотип бренда"}
                    width={180}
                    height={180}
                    className="h-full w-full object-contain p-4"
                  />
                ) : (
                  <ImagePlus className="size-10 text-muted-foreground" />
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(event) => uploadLogo(event.target.files)}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? "Загрузка..." : "Загрузить"}
                </Button>
                {form.logoUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setForm((current) => ({ ...current, logoUrl: "" }))}
                    aria-label="Удалить логотип"
                  >
                    <X className="size-4" />
                  </Button>
                )}
              </div>
              <Input
                value={form.logoUrl || ""}
                onChange={(event) =>
                  setForm((current) => ({ ...current, logoUrl: event.target.value }))
                }
                placeholder="/uploads/brands/logo.webp"
              />
            </div>

            <div className="flex flex-col gap-4">
              <Field label="Название бренда">
                <Input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                />
              </Field>
              <Field label="Страна">
                <Input
                  value={form.country}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, country: event.target.value }))
                  }
                />
              </Field>
              <label className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm">
                <Checkbox
                  checked={form.isPublished !== false}
                  onCheckedChange={(value) =>
                    setForm((current) => ({ ...current, isPublished: Boolean(value) }))
                  }
                />
                Опубликован
              </label>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function BrandLogo({ brand }: { brand: Brand }) {
  if (brand.logoUrl) {
    return (
      <span className="relative flex size-11 shrink-0 overflow-hidden rounded-md border border-border bg-secondary/30">
        <Image src={brand.logoUrl} alt={brand.name} fill className="object-contain p-1.5" sizes="44px" />
      </span>
    );
  }

  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-secondary text-sm font-bold text-foreground">
      {brand.name.charAt(0)}
    </span>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-sm font-medium text-foreground">{label}</Label>
      {children}
    </div>
  );
}
