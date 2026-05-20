import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { categories } from "@/src/data/mockData";

export function Footer() {
  return (
    <footer className="border-t border-border bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Company */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-lg">
                E
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-lg font-bold tracking-tight">
                  EquipTrade
                </span>
                <span className="text-[10px] uppercase tracking-widest opacity-70">
                  Kazakhstan
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed opacity-70">
              {"Профессиональное оборудование для HoReCa, ритейла и производства. Работаем по всему Казахстану."}
            </p>
          </div>

          {/* Categories */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">
              {"Категории"}
            </h3>
            <nav className="flex flex-col gap-1.5">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.slug}`}
                  className="text-sm opacity-60 hover:opacity-100 transition-opacity"
                >
                  {cat.title}
                </Link>
              ))}
            </nav>
          </div>

          {/* Information */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">
              {"Информация"}
            </h3>
            <nav className="flex flex-col gap-1.5">
              <Link href="/about" className="text-sm opacity-60 hover:opacity-100 transition-opacity">
                {"О компании"}
              </Link>
              <Link href="/contacts" className="text-sm opacity-60 hover:opacity-100 transition-opacity">
                {"Контакты"}
              </Link>
              <Link href="/catalog" className="text-sm opacity-60 hover:opacity-100 transition-opacity">
                {"Каталог"}
              </Link>
            </nav>
          </div>

          {/* Contacts */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">
              {"Контакты"}
            </h3>
            <div className="flex flex-col gap-2.5">
              <a
                href="tel:+77172123456"
                className="flex items-center gap-2 text-sm opacity-70 hover:opacity-100 transition-opacity"
              >
                <Phone className="size-4 shrink-0" />
                +7 (717) 212-34-56
              </a>
              <a
                href="mailto:info@equiptrade.kz"
                className="flex items-center gap-2 text-sm opacity-70 hover:opacity-100 transition-opacity"
              >
                <Mail className="size-4 shrink-0" />
                info@equiptrade.kz
              </a>
              <div className="flex items-start gap-2 text-sm opacity-70">
                <MapPin className="size-4 shrink-0 mt-0.5" />
                <span>
                  {"г. Астана, ул. Кабанбай батыра, 53, БЦ \"Grand Park\", оф. 412"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-background/10 pt-6 sm:flex-row">
          <p className="text-xs opacity-50">
            {"© 2026 EquipTrade KZ. Все права защищены."}
          </p>
          <p className="text-xs opacity-50">
            {"Цены на сайте не являются публичной офертой"}
          </p>
        </div>
      </div>
    </footer>
  );
}
