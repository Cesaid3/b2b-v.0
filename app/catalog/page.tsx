import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/src/components/Header";
import { Footer } from "@/src/components/Footer";
import { CatalogClient } from "@/src/components/CatalogClient";

export const metadata: Metadata = {
  title: "Каталог оборудования — EquipTrade KZ",
  description:
    "Каталог профессионального оборудования для бизнеса. Кухонное, холодильное, весовое, POS, упаковочное оборудование с доставкой по Казахстану.",
};

export default function CatalogPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Suspense>
          <CatalogClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
