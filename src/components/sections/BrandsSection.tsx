import Image from "next/image";
import { readCatalog } from "@/src/lib/catalog/store";

export async function BrandsSection() {
  const { brands } = await readCatalog();
  const visibleBrands = brands.filter((brand) => brand.isPublished !== false);

  return (
    <section className="py-16 md:py-20 border-t border-border">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <h2 className="text-balance text-3xl font-bold text-foreground md:text-4xl">
            Наши партнёры
          </h2>
          <p className="mt-3 text-muted-foreground text-base">
            Работаем с ведущими производителями оборудования
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {visibleBrands.map((brand) => (
            <div
              key={brand.id}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card p-6 transition-all hover:shadow-md hover:border-primary/20"
            >
              <div className="relative flex size-14 items-center justify-center overflow-hidden rounded-full bg-secondary text-lg font-bold text-foreground">
                {brand.logoUrl ? (
                  <Image
                    src={brand.logoUrl}
                    alt={brand.name}
                    fill
                    className="object-contain p-2"
                    sizes="56px"
                  />
                ) : (
                  brand.name.charAt(0)
                )}
              </div>
              <span className="text-sm font-semibold text-foreground">
                {brand.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {brand.country}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
