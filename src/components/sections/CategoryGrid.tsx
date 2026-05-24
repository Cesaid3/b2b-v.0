import Link from "next/link";
import {
  Monitor,
  Scale,
  Snowflake,
  ChefHat,
  Package,
  Box,
  CreditCard,
  UtensilsCrossed,
  Coffee,
  Layers,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { readCatalog } from "@/src/lib/catalog/store";

const iconMap: Record<string, LucideIcon> = {
  Monitor,
  Scale,
  Snowflake,
  ChefHat,
  Package,
  Box,
  CreditCard,
  UtensilsCrossed,
  Coffee,
  Layers,
};

export async function CategoryGrid() {
  const { categories } = await readCatalog();
  const visibleCategories = categories.filter((category) => category.isPublished !== false);

  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <h2 className="text-balance text-3xl font-bold text-foreground md:text-4xl">
            Категории оборудования
          </h2>
          <p className="mt-3 text-muted-foreground text-base">
            Широкий ассортимент техники для вашего бизнеса
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {visibleCategories.map((cat) => {
            const Icon = iconMap[cat.icon] || Package;
            return (
              <Link
                key={cat.id}
                href={`/catalog?category=${cat.slug}`}
                className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/30"
              >
                <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {cat.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {cat.count || 0} товаров
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
