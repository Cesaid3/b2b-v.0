import type { Metadata } from "next";
import { Header } from "@/src/components/Header";
import { Footer } from "@/src/components/Footer";
import { Award, Users, Package, Globe } from "lucide-react";

export const metadata: Metadata = {
  title: "О компании — EquipTrade KZ",
  description:
    "EquipTrade KZ — поставщик профессионального оборудования для HoReCa, ритейла и производства в Казахстане.",
};

const stats = [
  { icon: Package, number: "1 000+", label: "Товаров в каталоге" },
  { icon: Users, number: "500+", label: "Довольных клиентов" },
  { icon: Globe, number: "15+", label: "Стран-производителей" },
  { icon: Award, number: "8", label: "Лет на рынке" },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-primary py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 text-center">
            <h1 className="text-balance text-4xl font-bold text-primary-foreground md:text-5xl">
              {"О компании EquipTrade"}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-primary-foreground/80">
              {"Мы — надёжный поставщик профессионального оборудования для ресторанов, магазинов и производств в Казахстане. Работаем с 2018 года."}
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {stats.map(({ icon: Icon, number, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center"
                >
                  <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-6" />
                  </div>
                  <span className="text-3xl font-bold text-foreground">
                    {number}
                  </span>
                  <span className="text-sm text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Story */}
        <section className="py-16 md:py-20 bg-secondary/30">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mx-auto max-w-3xl">
              <h2 className="mb-8 text-center text-3xl font-bold text-foreground">
                {"Наша история"}
              </h2>
              <div className="flex flex-col gap-6 text-base leading-relaxed text-muted-foreground">
                <p>
                  {"EquipTrade была основана в 2018 году в Астане с миссией обеспечить бизнес в Казахстане качественным и доступным профессиональным оборудованием. Мы начинали как небольшая компания, специализирующаяся на POS-системах."}
                </p>
                <p>
                  {"Сегодня мы предлагаем полный спектр оборудования: от кухонной техники и холодильного оборудования до весовых систем и упаковочных машин. Наши клиенты — рестораны, кафе, супермаркеты, пекарни и производственные предприятия по всему Казахстану."}
                </p>
                <p>
                  {"Мы работаем напрямую с производителями из России, Италии, Турции, Германии и Китая, что позволяет нам предлагать конкурентные цены и официальную гарантию на всё оборудование."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="mb-10 text-center text-3xl font-bold text-foreground">
              {"Почему выбирают нас"}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Экспертность",
                  description:
                    "Наши специалисты помогут подобрать оптимальное оборудование под ваши задачи и бюджет.",
                },
                {
                  title: "Прямые поставки",
                  description:
                    "Работаем напрямую с заводами-производителями без посредников. Гарантия лучших цен.",
                },
                {
                  title: "Полный сервис",
                  description:
                    "Доставка, монтаж, пусконаладка, обучение персонала и гарантийное обслуживание.",
                },
                {
                  title: "Широкий ассортимент",
                  description:
                    "Более 1000 позиций от ведущих мировых производителей оборудования.",
                },
                {
                  title: "Быстрая доставка",
                  description:
                    "Склад в Астане с большим запасом ходовых позиций. Отправка в течение 1–3 дней.",
                },
                {
                  title: "Гибкие условия",
                  description:
                    "Индивидуальные условия для крупных заказов. Рассрочка и лизинг оборудования.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-card p-6 transition-all hover:shadow-md"
                >
                  <h3 className="mb-2 text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
