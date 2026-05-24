import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { createProduct, listProducts } from "@/src/lib/catalog/store";
import type { Product } from "@/src/lib/catalog/types";
import {
  productPayloadSchema,
  productStatuses,
  validationMessage,
} from "@/src/lib/catalog/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") as Product["status"] | null;
  const brand = searchParams.get("brand");

  const data = await listProducts({
    search: searchParams.get("search") || undefined,
    category: searchParams.get("category") || undefined,
    brandId: brand ? Number(brand) : undefined,
    status: status && productStatuses.includes(status) ? status : undefined,
    includeDrafts: searchParams.get("includeDrafts") === "true",
  });

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { message: "Требуется вход администратора." },
      { status: 401 }
    );
  }

  const parsed = productPayloadSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { message: validationMessage(parsed.error) },
      { status: 400 }
    );
  }

  const product = await createProduct(parsed.data);
  return NextResponse.json(product, { status: 201 });
}
