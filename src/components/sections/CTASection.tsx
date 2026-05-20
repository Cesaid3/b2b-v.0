import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";

const features = [
  "Подбор оборудования под проект",
  "Доставка и монтаж по всему РК",
  "Обучение персонала",
  "Сервисное обслуживание",
];

export function CTASection() {
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-12 md:px-12 md:py-16">
          <div className="relative z-10 flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="text-balance text-3xl font-bold text-primary-foreground md:text-4xl">
                {"Комплексное оснащение под ключ"}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-primary-foreground/80">
                {"Оснастим ваш ресторан, магазин или производство полным комплектом оборудования. От проектирования до запуска."}
              </p>
              <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {features.map((feature) => (
                  <div key={feature} className="flex items-center gap-2">
                    <CheckCircle className="size-4 text-accent shrink-0" />
                    <span className="text-sm text-primary-foreground/90">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <Button
              asChild
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90 text-base px-8 shrink-0"
            >
              <Link href="/contacts">
                {"Обсудить проект"}
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
          {/* Decorative */}
          <div className="absolute -right-20 -top-20 size-60 rounded-full bg-primary-foreground/5" />
          <div className="absolute -bottom-10 -left-10 size-40 rounded-full bg-primary-foreground/5" />
        </div>
      </div>
    </section>
  );
}
