import "server-only";

import { promises as fs } from "fs";
import path from "path";
import { prisma } from "@/src/lib/db/prisma";
import { smartProductMatch, smartProductScore } from "@/src/lib/search/smart";
import {
  brands as seedBrands,
  categories as seedCategories,
  products as seedProducts,
} from "@/src/data/mockData";
import type {
  Brand,
  BrandPayload,
  CatalogData,
  Category,
  CategoryPayload,
  Lead,
  LeadPayload,
  LeadStatus,
  Product,
  ProductPayload,
} from "./types";

const LEGACY_CATALOG_FILE = path.join(process.cwd(), "data", "catalog.json");

function now() {
  return new Date().toISOString();
}

function slugify(value: string) {
  const transliteration: Record<string, string> = {
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "e",
    ж: "zh",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "h",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "sch",
    ы: "y",
    э: "e",
    ю: "yu",
    я: "ya",
    ь: "",
    ъ: "",
  };

  const transliterated = value
    .trim()
    .toLowerCase()
    .replace(/[а-яёьъ]/g, (char) => transliteration[char] ?? char);

  return transliterated
    .replace(/["'`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function withCategoryCounts(data: CatalogData): CatalogData {
  const visibleProducts = data.products.filter((product) => product.isPublished !== false);

  return {
    ...data,
    categories: data.categories.map((category) => ({
      ...category,
      count: visibleProducts.filter((product) => product.categorySlug === category.slug).length,
    })),
  };
}

function stringifyJson(value: unknown) {
  return JSON.stringify(value ?? {});
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function seedCatalog(): CatalogData {
  const timestamp = now();

  return {
    categories: seedCategories.map((category) => ({
      ...category,
      isPublished: true,
    })),
    brands: seedBrands.map((brand) => ({
      ...brand,
      logoUrl: undefined,
      isPublished: true,
    })),
    products: seedProducts.map((product) => ({
      ...product,
      gallery: product.image ? [product.image] : [],
      isPublished: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    leads: [],
  };
}

async function readLegacyCatalog() {
  try {
    const raw = await fs.readFile(LEGACY_CATALOG_FILE, "utf8");
    const data = JSON.parse(raw) as CatalogData;
    return {
      ...data,
      leads: data.leads || [],
    };
  } catch {
    return seedCatalog();
  }
}

async function ensureSeeded() {
  const [categoryCount, brandCount, productCount] = await Promise.all([
    prisma.category.count(),
    prisma.brand.count(),
    prisma.product.count(),
  ]);

  if (categoryCount || brandCount || productCount) return;

  const data = await readLegacyCatalog();

  await prisma.$transaction(async (tx) => {
    for (const category of data.categories) {
      await tx.category.create({
        data: {
          id: category.id,
          slug: category.slug,
          title: category.title,
          icon: category.icon || "Package",
          isPublished: category.isPublished ?? true,
        },
      });
    }

    for (const brand of data.brands) {
      await tx.brand.create({
        data: {
          id: brand.id,
          name: brand.name,
          country: brand.country || "",
          logoUrl: brand.logoUrl,
          isPublished: brand.isPublished ?? true,
        },
      });
    }

    for (const product of data.products) {
      await tx.product.create({
        data: {
          id: product.id,
          slug: product.slug,
          title: product.title,
          categorySlug: product.categorySlug,
          brandId: product.brandId,
          country: product.country || "",
          price: product.price,
          oldPrice: product.oldPrice,
          status: product.status,
          image: product.image,
          gallery: stringifyJson(product.gallery?.length ? product.gallery : product.image ? [product.image] : []),
          description: product.description || "",
          specs: stringifyJson(product.specs),
          isNew: product.isNew,
          isPopular: product.isPopular,
          isPublished: product.isPublished ?? true,
          seoTitle: product.seoTitle,
          seoDescription: product.seoDescription,
          createdAt: product.createdAt ? new Date(product.createdAt) : new Date(),
          updatedAt: product.updatedAt ? new Date(product.updatedAt) : new Date(),
        },
      });
    }

    for (const lead of data.leads || []) {
      await tx.lead.create({
        data: {
          id: lead.id,
          name: lead.name,
          phone: lead.phone,
          businessType: lead.businessType,
          comment: lead.comment,
          productId: lead.productId,
          productTitle: lead.productTitle,
          source: lead.source || "site",
          status: lead.status || "new",
          managerComment: lead.managerComment,
          createdAt: new Date(lead.createdAt),
          updatedAt: new Date(lead.updatedAt),
        },
      });
    }
  });
}

function mapProduct(product: {
  id: number;
  slug: string;
  title: string;
  categorySlug: string;
  brandId: number;
  country: string;
  price: number;
  oldPrice: number | null;
  status: string;
  image: string;
  gallery: string;
  description: string;
  specs: string;
  isNew: boolean;
  isPopular: boolean;
  isPublished: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Product {
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    categorySlug: product.categorySlug,
    brandId: product.brandId,
    country: product.country,
    price: product.price,
    oldPrice: product.oldPrice ?? undefined,
    status: product.status as Product["status"],
    image: product.image,
    gallery: parseJson<string[]>(product.gallery, []),
    description: product.description,
    specs: parseJson<Record<string, string>>(product.specs, {}),
    isNew: product.isNew,
    isPopular: product.isPopular,
    isPublished: product.isPublished,
    seoTitle: product.seoTitle ?? undefined,
    seoDescription: product.seoDescription ?? undefined,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

function mapLead(lead: {
  id: number;
  name: string;
  phone: string;
  businessType: string | null;
  comment: string | null;
  productId: number | null;
  productTitle: string | null;
  source: string;
  status: string;
  managerComment: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Lead {
  return {
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    businessType: lead.businessType ?? undefined,
    comment: lead.comment ?? undefined,
    productId: lead.productId ?? undefined,
    productTitle: lead.productTitle ?? undefined,
    source: lead.source,
    status: lead.status as LeadStatus,
    managerComment: lead.managerComment ?? undefined,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  };
}

export async function readCatalog(): Promise<CatalogData> {
  await ensureSeeded();

  const [categories, brands, products, leads] = await Promise.all([
    prisma.category.findMany({ orderBy: { id: "asc" } }),
    prisma.brand.findMany({ orderBy: { id: "asc" } }),
    prisma.product.findMany({ orderBy: { id: "asc" } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return withCategoryCounts({
    categories: categories.map((category) => ({
      id: category.id,
      slug: category.slug,
      title: category.title,
      icon: category.icon,
      isPublished: category.isPublished,
    })),
    brands: brands.map((brand) => ({
      id: brand.id,
      name: brand.name,
      country: brand.country,
      logoUrl: brand.logoUrl ?? undefined,
      isPublished: brand.isPublished,
    })),
    products: products.map(mapProduct),
    leads: leads.map(mapLead),
  });
}

export async function listProducts(filters?: {
  search?: string;
  category?: string;
  brandId?: number;
  status?: Product["status"];
  includeDrafts?: boolean;
}) {
  const data = await readCatalog();
  const q = filters?.search?.trim().toLowerCase();

  let products = [...data.products];

  if (!filters?.includeDrafts) {
    products = products.filter((product) => product.isPublished !== false);
  }

  if (q) {
    products = products.filter((product) => {
      return smartProductMatch(product, q, {
        brands: data.brands,
        categories: data.categories,
      });
    });
    products.sort(
      (a, b) =>
        smartProductScore(b, q, { brands: data.brands, categories: data.categories }) -
        smartProductScore(a, q, { brands: data.brands, categories: data.categories })
    );
  }

  if (filters?.category) {
    products = products.filter((product) => product.categorySlug === filters.category);
  }

  if (filters?.brandId) {
    products = products.filter((product) => product.brandId === filters.brandId);
  }

  if (filters?.status) {
    products = products.filter((product) => product.status === filters.status);
  }

  return {
    ...data,
    products,
    categories: filters?.includeDrafts
      ? data.categories
      : data.categories.filter((category) => category.isPublished !== false),
    brands: filters?.includeDrafts
      ? data.brands
      : data.brands.filter((brand) => brand.isPublished !== false),
  };
}

export async function getProductBySlug(slug: string) {
  await ensureSeeded();
  const product = await prisma.product.findFirst({
    where: { slug, isPublished: true },
  });

  return product ? mapProduct(product) : undefined;
}

export async function createProduct(payload: ProductPayload) {
  await ensureSeeded();
  const nextId = ((await prisma.product.aggregate({ _max: { id: true } }))._max.id || 0) + 1;
  const baseSlug = slugify(payload.slug || payload.title);
  let slug = baseSlug || `product-${nextId}`;
  let suffix = 2;

  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const created = await prisma.product.create({
    data: {
      slug,
      title: payload.title,
      categorySlug: payload.categorySlug,
      brandId: Number(payload.brandId),
      country: payload.country || "",
      price: Number(payload.price),
      oldPrice: payload.oldPrice ? Number(payload.oldPrice) : null,
      status: payload.status,
      image: payload.image,
      gallery: stringifyJson(payload.gallery?.length ? payload.gallery : payload.image ? [payload.image] : []),
      description: payload.description || "",
      specs: stringifyJson(payload.specs),
      isNew: payload.isNew,
      isPopular: payload.isPopular,
      isPublished: payload.isPublished ?? true,
      seoTitle: payload.seoTitle,
      seoDescription: payload.seoDescription,
    },
  });

  return mapProduct(created);
}

export async function updateProduct(id: number, payload: ProductPayload) {
  await ensureSeeded();
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return null;

  const baseSlug = slugify(payload.slug || payload.title) || `product-${id}`;
  let slug = baseSlug;
  let suffix = 2;

  while (await prisma.product.findFirst({ where: { id: { not: id }, slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const updated = await prisma.product.update({
    where: { id },
    data: {
      slug,
      title: payload.title,
      categorySlug: payload.categorySlug,
      brandId: Number(payload.brandId),
      country: payload.country || "",
      price: Number(payload.price),
      oldPrice: payload.oldPrice ? Number(payload.oldPrice) : null,
      status: payload.status,
      image: payload.image,
      gallery: stringifyJson(payload.gallery?.length ? payload.gallery : payload.image ? [payload.image] : []),
      description: payload.description || "",
      specs: stringifyJson(payload.specs),
      isNew: payload.isNew,
      isPopular: payload.isPopular,
      isPublished: payload.isPublished ?? true,
      seoTitle: payload.seoTitle,
      seoDescription: payload.seoDescription,
    },
  });

  return mapProduct(updated);
}

export async function deleteProduct(id: number) {
  await ensureSeeded();
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return false;

  await prisma.product.delete({ where: { id } });
  return true;
}

export async function createCategory(payload: CategoryPayload) {
  await ensureSeeded();
  const nextId = ((await prisma.category.aggregate({ _max: { id: true } }))._max.id || 0) + 1;
  const baseSlug = slugify(payload.slug || payload.title);
  let slug = baseSlug || `category-${nextId}`;
  let suffix = 2;

  while (await prisma.category.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const category = await prisma.category.create({
    data: {
      slug,
      title: payload.title.trim(),
      icon: payload.icon || "Package",
      isPublished: payload.isPublished ?? true,
    },
  });

  return { ...category, count: 0 } satisfies Category;
}

export async function updateCategory(id: number, payload: CategoryPayload) {
  await ensureSeeded();
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return null;

  const baseSlug = slugify(payload.slug || payload.title) || `category-${id}`;
  let slug = baseSlug;
  let suffix = 2;

  while (await prisma.category.findFirst({ where: { id: { not: id }, slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const category = await prisma.category.update({
    where: { id },
    data: {
      slug,
      title: payload.title.trim(),
      icon: payload.icon || "Package",
      isPublished: payload.isPublished ?? true,
    },
  });

  return { ...category, count: 0 } satisfies Category;
}

export async function deleteCategory(id: number) {
  await ensureSeeded();
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) return { ok: false, reason: "not-found" as const };

  const inUse = await prisma.product.count({ where: { categorySlug: category.slug } });
  if (inUse) return { ok: false, reason: "in-use" as const };

  await prisma.category.delete({ where: { id } });
  return { ok: true };
}

export async function createBrand(payload: BrandPayload) {
  await ensureSeeded();
  const brand = await prisma.brand.create({
    data: {
      name: payload.name.trim(),
      country: payload.country?.trim() || "",
      logoUrl: payload.logoUrl?.trim() || null,
      isPublished: payload.isPublished ?? true,
    },
  });

  return {
    ...brand,
    logoUrl: brand.logoUrl ?? undefined,
  } satisfies Brand;
}

export async function updateBrand(id: number, payload: BrandPayload) {
  await ensureSeeded();
  const existing = await prisma.brand.findUnique({ where: { id } });
  if (!existing) return null;

  const brand = await prisma.brand.update({
    where: { id },
    data: {
      name: payload.name.trim(),
      country: payload.country?.trim() || "",
      logoUrl: payload.logoUrl?.trim() || null,
      isPublished: payload.isPublished ?? true,
    },
  });

  return {
    ...brand,
    logoUrl: brand.logoUrl ?? undefined,
  } satisfies Brand;
}

export async function deleteBrand(id: number) {
  await ensureSeeded();
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) return { ok: false, reason: "not-found" as const };

  const inUse = await prisma.product.count({ where: { brandId: id } });
  if (inUse) return { ok: false, reason: "in-use" as const };

  await prisma.brand.delete({ where: { id } });
  return { ok: true };
}

export async function listLeads() {
  await ensureSeeded();
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  return leads.map(mapLead);
}

export async function createLead(payload: LeadPayload) {
  await ensureSeeded();
  const lead = await prisma.lead.create({
    data: {
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      businessType: payload.businessType?.trim() || null,
      comment: payload.comment?.trim() || null,
      productId: payload.productId ? Number(payload.productId) : null,
      productTitle: payload.productTitle?.trim() || null,
      source: payload.source?.trim() || "site",
      status: "new",
    },
  });

  return mapLead(lead);
}

export async function updateLead(
  id: number,
  payload: Partial<Pick<Lead, "managerComment">> & { status?: LeadStatus }
) {
  await ensureSeeded();
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) return null;

  const lead = await prisma.lead.update({
    where: { id },
    data: {
      status: payload.status || existing.status,
      managerComment: payload.managerComment?.trim() || null,
    },
  });

  return mapLead(lead);
}

export async function deleteLead(id: number) {
  await ensureSeeded();
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) return false;

  await prisma.lead.delete({ where: { id } });
  return true;
}
