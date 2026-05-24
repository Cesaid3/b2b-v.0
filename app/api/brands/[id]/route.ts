import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { deleteBrand, updateBrand } from "@/src/lib/catalog/store";
import { brandPayloadSchema, validationMessage } from "@/src/lib/catalog/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { message: "Требуется вход администратора." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const parsed = brandPayloadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { message: validationMessage(parsed.error) },
      { status: 400 }
    );
  }

  const brand = await updateBrand(Number(id), parsed.data);
  if (!brand) {
    return NextResponse.json({ message: "Бренд не найден." }, { status: 404 });
  }

  return NextResponse.json(brand);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { message: "Требуется вход администратора." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const result = await deleteBrand(Number(id));

  if (!result.ok && result.reason === "in-use") {
    return NextResponse.json(
      { message: "Нельзя удалить бренд, пока к нему привязаны товары." },
      { status: 409 }
    );
  }

  if (!result.ok) {
    return NextResponse.json({ message: "Бренд не найден." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
