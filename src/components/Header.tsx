"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Phone, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ContactForm } from "@/src/components/ContactForm";
import { company } from "@/src/lib/company";
import type { CatalogData, Product } from "@/src/lib/catalog/types";
import { smartProductScore } from "@/src/lib/search/smart";

const navLinks = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/about", label: "О компании" },
  { href: "/contacts", label: "Контакты" },
];

export function Header() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogData, setCatalogData] = useState<CatalogData | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    async function loadProducts() {
      const response = await fetch("/api/products", { cache: "no-store" });
      const data = (await response.json()) as CatalogData;
      setProducts(data.products);
      setCatalogData(data);
    }

    loadProducts();
  }, []);

  const filteredProducts =
    searchQuery.trim().length > 1
      ? products
          .map((product) => ({
            product,
            score: smartProductScore(product, searchQuery, {
              brands: catalogData?.brands || [],
              categories: catalogData?.categories || [],
            }),
          }))
          .filter((item) => item.score > 0)
          .sort((a, b) => b.score - a.score)
          .map((item) => item.product)
          .slice(0, 5)
      : [];

  function handleSearchSelect(slug: string) {
    setSearchQuery("");
    setSearchOpen(false);
    router.push(`/products/${encodeURIComponent(slug)}`);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchOpen(false);
      router.push(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-border bg-card/95 shadow-sm backdrop-blur-md"
          : "border-b border-border bg-card"
      }`}
    >
      <div className="border-b border-border bg-primary">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs text-primary-foreground">
          <span>Доставка по всему Казахстану</span>
          <a href={company.phoneHref} className="flex items-center gap-1 hover:underline">
            <Phone className="size-3" />
            {company.phone}
          </a>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">
            C
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight text-foreground">{company.name}</span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Kazakhstan
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div ref={searchRef} className="relative hidden max-w-sm flex-1 md:block">
          <form onSubmit={handleSearchSubmit}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Поиск оборудования..."
                className="h-9 border-border bg-secondary/50 pl-9 pr-4"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
              />
            </div>
          </form>
          {searchOpen && filteredProducts.length > 0 && (
            <div className="absolute top-full z-50 mt-1 w-full rounded-lg border border-border bg-card shadow-lg">
              {filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleSearchSelect(product.slug)}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors first:rounded-t-lg last:rounded-b-lg hover:bg-secondary/50"
                >
                  <Search className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate text-foreground">{product.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button className="hidden bg-accent text-accent-foreground hover:bg-accent/90 sm:inline-flex">
                Оставить заявку
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Оставить заявку</DialogTitle>
              </DialogHeader>
              <ContactForm />
            </DialogContent>
          </Dialog>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden">
                <Menu className="size-5" />
                <span className="sr-only">Открыть меню</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <SheetHeader>
                <SheetTitle className="text-left">Меню</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4 pt-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchQuery.trim()) {
                      setMobileOpen(false);
                      router.push(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
                      setSearchQuery("");
                    }
                  }}
                  className="mb-4"
                >
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Поиск..."
                      className="pl-9"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </form>
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="my-4 border-t border-border pt-4">
                  <a
                    href={company.phoneHref}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <Phone className="size-4" />
                    {company.phone}
                  </a>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                      Оставить заявку
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Оставить заявку</DialogTitle>
                    </DialogHeader>
                    <ContactForm />
                  </DialogContent>
                </Dialog>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
