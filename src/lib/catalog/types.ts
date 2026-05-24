export interface Category {
  id: number;
  slug: string;
  title: string;
  count?: number;
  icon: string;
  isPublished?: boolean;
}

export interface Brand {
  id: number;
  name: string;
  country: string;
  logoUrl?: string;
  isPublished?: boolean;
}

export interface Product {
  id: number;
  slug: string;
  title: string;
  categorySlug: string;
  brandId: number;
  country: string;
  price: number;
  oldPrice?: number;
  status: "available" | "order" | "low" | "new";
  image: string;
  gallery?: string[];
  description: string;
  specs: Record<string, string>;
  isNew: boolean;
  isPopular: boolean;
  isPublished?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type LeadStatus = "new" | "in_progress" | "done" | "archived";

export interface Lead {
  id: number;
  name: string;
  phone: string;
  businessType?: string;
  comment?: string;
  productId?: number;
  productTitle?: string;
  source: string;
  status: LeadStatus;
  managerComment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogData {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  leads: Lead[];
}

export type ProductPayload = Omit<Product, "id" | "createdAt" | "updatedAt">;
export type CategoryPayload = Omit<Category, "id" | "count">;
export type BrandPayload = Omit<Brand, "id">;
export type LeadPayload = Omit<Lead, "id" | "status" | "managerComment" | "createdAt" | "updatedAt">;
