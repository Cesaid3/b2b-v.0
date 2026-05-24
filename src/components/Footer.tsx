import Link from "next/link";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { categories } from "@/src/data/mockData";
import { company } from "@/src/lib/company";

export function Footer() {
  return (
    <footer className="border-t border-border bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">
                C
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-lg font-bold tracking-tight">{company.name}</span>
                <span className="text-[10px] uppercase tracking-widest opacity-70">
                  Kazakhstan
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed opacity-70">
              Профессиональное оборудование для HoReCa, ритейла и производства.
              Работаем по всему Казахстану.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">
              Категории
            </h3>
            <nav className="flex flex-col gap-1.5">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.slug}`}
                  className="text-sm opacity-60 transition-opacity hover:opacity-100"
                >
                  {cat.title}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">
              Информация
            </h3>
            <nav className="flex flex-col gap-1.5">
              <Link href="/about" className="text-sm opacity-60 transition-opacity hover:opacity-100">
                О компании
              </Link>
              <Link href="/contacts" className="text-sm opacity-60 transition-opacity hover:opacity-100">
                Контакты
              </Link>
              <Link href="/catalog" className="text-sm opacity-60 transition-opacity hover:opacity-100">
                Каталог
              </Link>
            </nav>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">
              Контакты
            </h3>
            <div className="flex flex-col gap-2.5">
              <a
                href={company.phoneHref}
                className="flex items-center gap-2 text-sm opacity-70 transition-opacity hover:opacity-100"
              >
                <Phone className="size-4 shrink-0" />
                {company.phone}
              </a>
              <a
                href={`mailto:${company.email}`}
                className="flex items-center gap-2 text-sm opacity-70 transition-opacity hover:opacity-100"
              >
                <Mail className="size-4 shrink-0" />
                {company.email}
              </a>
              <div className="flex items-start gap-2 text-sm opacity-70">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                <span>{company.address}</span>
              </div>
              <div className="flex items-start gap-2 text-sm opacity-70">
                <Clock className="mt-0.5 size-4 shrink-0" />
                <span>{company.workHours}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-background/10 pt-6 sm:flex-row">
          <p className="text-xs opacity-50">
            © 2026 {company.legalName}. Все права защищены.
          </p>
          <p className="text-xs opacity-50">
            Цены на сайте не являются публичной офертой
          </p>
        </div>
      </div>
    </footer>
  );
}
