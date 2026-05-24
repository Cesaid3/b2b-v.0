import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { createCategory, readCatalog } from "@/src/lib/catalog/store";
import { categoryPayloadSchema, validationMessage } from "@/src/lib/catalog/validation";

export async function GET() {
  const data = await readCatalog();
  return NextResponse.json({ categories: data.categories });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { message: "Требуется вход администратора." },
      { status: 401 }
    );
  }

  const parsed = categoryPayloadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { message: validationMessage(parsed.error) },
      { status: 400 }
    );
  }

  const category = await createCategory(parsed.data);
  return NextResponse.json(category, { status: 201 });
}
