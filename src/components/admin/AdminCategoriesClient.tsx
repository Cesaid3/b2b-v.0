"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, Plus, Save, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CatalogData, Category } from "@/src/lib/catalog/types";

const emptyCategory: Omit<Category, "id" | "count"> = {
  title: "",
  slug: "",
  icon: "Package",
  isPublished: true,
};

export function AdminCategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<Category, "id" | "count">>(emptyCategory);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadCategories() {
    setLoading(true);
    const response = await fetch("/api/products?includeDrafts=true", { cache: "no-store" });
    const data = (await response.json()) as CatalogData;
    setCategories(data.categories);
    setLoading(false);
  }

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return categories;
    return categories.filter((category) =>
      `${category.title} ${category.slug}`.toLowerCase().includes(normalized)
    );
  }, [categories, query]);

  function selectCategory(category: Category) {
    setSelectedId(category.id);
    setForm({
      title: category.title,
      slug: category.slug,
      icon: category.icon || "Package",
      isPublished: category.isPublished ?? true,
    });
    setMessage("");
  }

  function createNewCategory() {
    setSelectedId(null);
    setForm(emptyCategory);
    setMessage("");
  }

  async function saveCategory() {
    setSaving(true);
    setMessage("");

    const response = await fetch(selectedId ? `/api/categories/${selectedId}` : "/api/categories", {
      method: selectedId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось сохранить категорию.");
      setSaving(false);
      return;
    }

    const saved = (await response.json()) as Category;
    await loadCategories();
    selectCategory(saved);
    setMessage("Категория сохранена.");
    setSaving(false);
  }

  async function deleteSelectedCategory() {
    if (!selectedId) return;

    const response = await fetch(`/api/categories/${selectedId}`, { method: "DELETE" });
    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось удалить категорию.");
      return;
    }

    createNewCategory();
    await loadCategories();
    setMessage("Категория удалена.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Категории</h1>
          <p className="text-sm text-muted-foreground">
            Категории появляются в каталоге, фильтрах, карточках товара и на главной странице.
          </p>
        </div>
        <Button onClick={createNewCategory}>
          <Plus className="mr-2 size-4" />
          Новая категория
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit border-border bg-card p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск категории..."
              className="pl-9"
            />
          </div>
          <div className="flex max-h-[680px] flex-col gap-2 overflow-y-auto pr-1">
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Загрузка...</p>
            ) : (
              filteredCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => selectCategory(category)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    selectedId === category.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-secondary/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{category.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {category.slug} · {category.count || 0} товаров
                      </p>
                    </div>
                    {category.isPublished !== false && <Eye className="size-4 shrink-0 text-primary" />}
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
                {selectedId ? "Редактирование категории" : "Новая категория"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Если изменить slug категории, привязанные товары обновятся автоматически.
              </p>
            </div>
            <div className="flex gap-2">
              {selectedId && (
                <Button variant="outline" onClick={deleteSelectedCategory}>
                  <Trash2 className="mr-2 size-4" />
                  Удалить
                </Button>
              )}
              <Button onClick={saveCategory} disabled={saving}>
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
            <Field label="Название категории">
              <Input
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              />
            </Field>
            <Field label="Slug">
              <Input
                value={form.slug}
                onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
              />
            </Field>
            <Field label="Иконка">
              <Input
                value={form.icon}
                onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))}
                placeholder="Package"
              />
            </Field>
          </div>

          <label className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm">
            <Checkbox
              checked={form.isPublished !== false}
              onCheckedChange={(value) => setForm((current) => ({ ...current, isPublished: Boolean(value) }))}
            />
            Опубликована
          </label>
        </Card>
      </div>
    </div>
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
