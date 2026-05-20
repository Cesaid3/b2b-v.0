import { Header } from "@/src/components/Header";
import { Footer } from "@/src/components/Footer";
import { HeroSection } from "@/src/components/sections/HeroSection";
import { CategoryGrid } from "@/src/components/sections/CategoryGrid";
import { ProductGrid } from "@/src/components/sections/ProductGrid";
import { CTASection } from "@/src/components/sections/CTASection";
import { BrandsSection } from "@/src/components/sections/BrandsSection";
import { WorkStepsSection } from "@/src/components/sections/WorkStepsSection";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <CategoryGrid />
        <ProductGrid />
        <WorkStepsSection />
        <CTASection />
        <BrandsSection />
      </main>
      <Footer />
    </div>
  );
}
