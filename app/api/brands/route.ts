import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { createBrand, readCatalog } from "@/src/lib/catalog/store";
import { brandPayloadSchema, validationMessage } from "@/src/lib/catalog/validation";

export async function GET() {
  const data = await readCatalog();
  return NextResponse.json({ brands: data.brands });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { message: "Требуется вход администратора." },
      { status: 401 }
    );
  }

  const parsed = brandPayloadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { message: validationMessage(parsed.error) },
      { status: 400 }
    );
  }

  const brand = await createBrand(parsed.data);
  return NextResponse.json(brand, { status: 201 });
}
