import { ClipboardList, MessageSquare, Truck, Wrench } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Оставьте заявку",
    description: "Заполните форму на сайте или позвоните нам. Мы перезвоним в течение 30 минут.",
  },
  {
    number: "02",
    icon: MessageSquare,
    title: "Консультация",
    description: "Наш эксперт подберёт оптимальное оборудование под ваш бюджет и задачи.",
  },
  {
    number: "03",
    icon: Truck,
    title: "Доставка и монтаж",
    description: "Доставим оборудование по всему Казахстану. Профессиональный монтаж и подключение.",
  },
  {
    number: "04",
    icon: Wrench,
    title: "Запуск и поддержка",
    description: "Обучим персонал, запустим оборудование. Гарантийное и сервисное обслуживание.",
  },
];

export function WorkStepsSection() {
  return (
    <section className="py-16 md:py-20 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <h2 className="text-balance text-3xl font-bold text-foreground md:text-4xl">
            {"Как мы работаем"}
          </h2>
          <p className="mt-3 text-muted-foreground text-base">
            {"Прозрачный процесс от заявки до запуска"}
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-bold text-primary/20">
                    {step.number}
                  </span>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
