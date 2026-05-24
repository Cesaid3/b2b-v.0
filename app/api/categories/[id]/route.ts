import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { deleteCategory, updateCategory } from "@/src/lib/catalog/store";
import { categoryPayloadSchema, validationMessage } from "@/src/lib/catalog/validation";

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
  const parsed = categoryPayloadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { message: validationMessage(parsed.error) },
      { status: 400 }
    );
  }

  const category = await updateCategory(Number(id), parsed.data);
  if (!category) {
    return NextResponse.json({ message: "Категория не найдена." }, { status: 404 });
  }

  return NextResponse.json(category);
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
  const result = await deleteCategory(Number(id));

  if (!result.ok && result.reason === "in-use") {
    return NextResponse.json(
      { message: "Нельзя удалить категорию, пока к ней привязаны товары." },
      { status: 409 }
    );
  }

  if (!result.ok) {
    return NextResponse.json({ message: "Категория не найдена." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
