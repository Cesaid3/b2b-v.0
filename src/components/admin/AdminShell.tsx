"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Boxes, Building2, FolderTree, LogOut, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/admin/products", label: "Товары", icon: Boxes },
  { href: "/admin/categories", label: "Категории", icon: FolderTree },
  { href: "/admin/brands", label: "Бренды", icon: Building2 },
  { href: "/admin/leads", label: "Заявки", icon: MessageSquareText },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-secondary/30">
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Button asChild variant="ghost" size="sm" className="mb-1 px-0">
              <Link href="/">
                <ArrowLeft className="mr-2 size-4" />
                На сайт
              </Link>
            </Button>
            <h1 className="text-2xl font-bold text-foreground">Админ-панель</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Button key={item.href} asChild variant={active ? "default" : "outline"}>
                  <Link href={item.href}>
                    <Icon className="mr-2 size-4" />
                    {item.label}
                  </Link>
                </Button>
              );
            })}
            <Button variant="ghost" onClick={logout}>
              <LogOut className="mr-2 size-4" />
              Выйти
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6">{children}</div>
    </main>
  );
}
