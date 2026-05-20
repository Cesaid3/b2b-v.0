import type { Metadata } from "next";
import { Header } from "@/src/components/Header";
import { Footer } from "@/src/components/Footer";
import { ContactForm } from "@/src/components/ContactForm";
import { Phone, Mail, MapPin, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Контакты — EquipTrade KZ",
  description:
    "Свяжитесь с EquipTrade KZ. Адрес, телефон, email. Офис в Астане.",
};

const contactInfo = [
  {
    icon: Phone,
    label: "Телефон",
    value: "+7 (717) 212-34-56",
    href: "tel:+77172123456",
  },
  {
    icon: Mail,
    label: "Email",
    value: "info@equiptrade.kz",
    href: "mailto:info@equiptrade.kz",
  },
  {
    icon: MapPin,
    label: "Адрес",
    value: 'г. Астана, ул. Кабанбай батыра, 53, БЦ "Grand Park", оф. 412',
    href: undefined,
  },
  {
    icon: Clock,
    label: "Режим работы",
    value: "Пн–Пт: 09:00–18:00, Сб: 10:00–15:00",
    href: undefined,
  },
];

export default function ContactsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-primary py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 text-center">
            <h1 className="text-balance text-4xl font-bold text-primary-foreground md:text-5xl">
              {"Контакты"}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-primary-foreground/80">
              {"Свяжитесь с нами удобным способом или оставьте заявку — мы перезвоним в течение 30 минут"}
            </p>
          </div>
        </section>

        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <div className="grid gap-8 lg:grid-cols-2">
              {/* Contact info + Map */}
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {contactInfo.map(({ icon: Icon, label, value, href }) => (
                    <div
                      key={label}
                      className="flex items-start gap-3 rounded-xl border border-border bg-card p-5"
                    >
                      <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                        <Icon className="size-5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          {label}
                        </p>
                        {href ? (
                          <a
                            href={href}
                            className="mt-1 text-sm font-medium text-foreground hover:text-primary transition-colors"
                          >
                            {value}
                          </a>
                        ) : (
                          <p className="mt-1 text-sm font-medium text-foreground">
                            {value}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Map placeholder */}
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-border bg-secondary/30">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="mx-auto size-10 text-muted-foreground/30" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        {"Яндекс.Карты"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground/60">
                        {"г. Астана, ул. Кабанбай батыра, 53"}
                      </p>
                    </div>
                  </div>
                  {/* Decorative grid lines */}
                  <div className="absolute inset-0 opacity-[0.03]" style={{
                    backgroundImage: "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                    backgroundSize: "40px 40px"
                  }} />
                </div>
              </div>

              {/* Contact form */}
              <div className="rounded-xl border border-border bg-card p-6 md:p-8">
                <h2 className="mb-2 text-2xl font-bold text-foreground">
                  {"Оставить заявку"}
                </h2>
                <p className="mb-6 text-sm text-muted-foreground">
                  {"Заполните форму, и наш менеджер свяжется с вами для консультации"}
                </p>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
