import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Truck, ShieldCheck, PackageCheck, Headphones } from "lucide-react";

const trustItems = [
  { icon: Truck, text: "Доставка по РК" },
  { icon: ShieldCheck, text: "Гарантия до 24 мес." },
  { icon: PackageCheck, text: "Более 1 000 товаров" },
  { icon: Headphones, text: "Поддержка 24/7" },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-foreground text-background">
      <div className="absolute inset-0">
        <Image
          src="/images/hero-bg.jpg"
          alt=""
          fill
          className="object-cover opacity-30"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/40" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-28 lg:py-32">
        <div className="max-w-2xl">
          <span className="mb-4 inline-block rounded-full bg-accent/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
            {"Профессиональное оборудование"}
          </span>
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">
            {"Оборудование для вашего бизнеса"}
          </h1>
          <p className="mt-5 max-w-lg text-pretty text-base leading-relaxed opacity-80 md:text-lg">
            {"Кухонное, холодильное, весовое, POS и упаковочное оборудование для HoReCa, ритейла и производства с доставкой по Казахстану."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="bg-accent px-8 text-base text-accent-foreground hover:bg-accent/90"
            >
              <Link href="/catalog">{"Перейти в каталог"}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-background/40 bg-transparent px-8 text-base text-background hover:bg-background/10 hover:text-background"
            >
              <Link href="/contacts">{"Связаться с нами"}</Link>
            </Button>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
          {trustItems.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 rounded-xl border border-background/10 bg-background/5 px-4 py-3 backdrop-blur-sm"
            >
              <Icon className="size-5 shrink-0 text-accent" />
              <span className="text-sm font-medium opacity-90">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
