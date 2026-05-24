import { z } from "zod";
import type {
  BrandPayload,
  CategoryPayload,
  LeadPayload,
  LeadStatus,
  Product,
  ProductPayload,
} from "./types";

export const productStatuses = ["available", "order", "low", "new"] as const;
export const leadStatuses = ["new", "in_progress", "done", "archived"] as const;

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const optionalNumber = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().nonnegative().optional()
);

export const productPayloadSchema = z
  .object({
    slug: z.string().trim().optional(),
    title: z.string().trim().min(1).max(180),
    categorySlug: z.string().trim().min(1),
    brandId: z.coerce.number().int().positive(),
    country: z.string().trim().optional().default(""),
    price: z.coerce.number().int().nonnegative(),
    oldPrice: optionalNumber,
    status: z.enum(productStatuses).optional().default("available"),
    image: z.string().trim().optional().default("/placeholder.jpg"),
    gallery: z.array(z.string().trim().min(1)).optional().default([]),
    description: z.string().trim().optional().default(""),
    specs: z.record(z.string()).optional().default({}),
    isNew: z.boolean().optional().default(false),
    isPopular: z.boolean().optional().default(false),
    isPublished: z.boolean().optional().default(true),
    seoTitle: optionalText,
    seoDescription: optionalText,
  })
  .transform((body): ProductPayload => ({
    slug: body.slug || body.title,
    title: body.title,
    categorySlug: body.categorySlug,
    brandId: body.brandId,
    country: body.country,
    price: body.price,
    oldPrice: body.oldPrice,
    status: body.status as Product["status"],
    image: body.image || "/placeholder.jpg",
    gallery: body.gallery.filter(Boolean),
    description: body.description,
    specs: body.specs,
    isNew: body.isNew,
    isPopular: body.isPopular,
    isPublished: body.isPublished,
    seoTitle: body.seoTitle,
    seoDescription: body.seoDescription,
  }));

export const categoryPayloadSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    slug: z.string().trim().optional(),
    icon: z.string().trim().optional().default("Package"),
    isPublished: z.boolean().optional().default(true),
  })
  .transform((body): CategoryPayload => ({
    title: body.title,
    slug: body.slug || body.title,
    icon: body.icon || "Package",
    isPublished: body.isPublished,
  }));

export const brandPayloadSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    country: z.string().trim().optional().default(""),
    logoUrl: optionalText,
    isPublished: z.boolean().optional().default(true),
  })
  .transform((body): BrandPayload => ({
    name: body.name,
    country: body.country,
    logoUrl: body.logoUrl,
    isPublished: body.isPublished,
  }));

export const leadPayloadSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    phone: z.string().trim().min(3).max(40),
    businessType: optionalText,
    comment: optionalText,
    productId: optionalNumber,
    productTitle: optionalText,
    source: z.string().trim().optional().default("site"),
  })
  .transform((body): LeadPayload => ({
    name: body.name,
    phone: body.phone,
    businessType: body.businessType,
    comment: body.comment,
    productId: body.productId,
    productTitle: body.productTitle,
    source: body.source || "site",
  }));

export const leadUpdateSchema = z.object({
  status: z.enum(leadStatuses).optional(),
  managerComment: optionalText,
}) satisfies z.ZodType<{
  status?: LeadStatus;
  managerComment?: string;
}>;

export function validationMessage(error: z.ZodError) {
  return error.issues[0]?.message || "Проверьте заполненные поля.";
}
