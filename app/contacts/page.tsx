import type { Metadata } from "next";
import { Header } from "@/src/components/Header";
import { Footer } from "@/src/components/Footer";
import { ContactForm } from "@/src/components/ContactForm";
import { company } from "@/src/lib/company";
import { Phone, Mail, MapPin, Clock, ExternalLink } from "lucide-react";

export const metadata: Metadata = {
  title: `Контакты - ${company.legalName}`,
  description: `Свяжитесь с ${company.legalName}. ${company.address}.`,
};

const contactInfo = [
  {
    icon: Phone,
    label: "Телефон",
    value: company.phone,
    href: company.phoneHref,
  },
  {
    icon: Mail,
    label: "Email",
    value: company.email,
    href: `mailto:${company.email}`,
  },
  {
    icon: MapPin,
    label: "Адрес",
    value: company.address,
    href: company.mapUrl,
  },
  {
    icon: Clock,
    label: "Режим работы",
    value: company.workHours,
    href: undefined,
  },
];

export default function ContactsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="bg-primary py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 text-center">
            <h1 className="text-balance text-4xl font-bold text-primary-foreground md:text-5xl">
              Контакты
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-primary-foreground/80">
              Свяжитесь с нами удобным способом или оставьте заявку, менеджер ответит в рабочее время.
            </p>
          </div>
        </section>

        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {contactInfo.map(({ icon: Icon, label, value, href }) => (
                    <div
                      key={label}
                      className="flex items-start gap-3 rounded-xl border border-border bg-card p-5"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {label}
                        </p>
                        {href ? (
                          <a
                            href={href}
                            target={href.startsWith("http") ? "_blank" : undefined}
                            rel={href.startsWith("http") ? "noreferrer" : undefined}
                            className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-foreground transition-colors hover:text-primary"
                          >
                            {value}
                            {href.startsWith("http") && <ExternalLink className="size-3.5" />}
                          </a>
                        ) : (
                          <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <a
                  href={company.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative block aspect-[16/9] overflow-hidden rounded-xl border border-border bg-secondary/30"
                  aria-label="Открыть адрес в 2ГИС"
                >
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(46,58,140,0.10)_1px,transparent_1px),linear-gradient(0deg,rgba(46,58,140,0.10)_1px,transparent_1px)] bg-[size:36px_36px]" />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-card/60 to-accent/20" />
                  <div className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-105">
                    <MapPin className="size-8" />
                  </div>
                  <div className="absolute inset-x-4 bottom-4 rounded-lg border border-border bg-card/95 p-4 shadow-sm backdrop-blur">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">2ГИС</p>
                        <p className="mt-1 text-sm text-muted-foreground">{company.address}</p>
                      </div>
                      <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
                    </div>
                  </div>
                </a>
              </div>

              <div className="rounded-xl border border-border bg-card p-6 md:p-8">
                <h2 className="mb-2 text-2xl font-bold text-foreground">Оставить заявку</h2>
                <p className="mb-6 text-sm text-muted-foreground">
                  Заполните форму, и наш менеджер свяжется с вами для консультации.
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
