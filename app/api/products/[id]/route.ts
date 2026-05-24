import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { deleteProduct, updateProduct } from "@/src/lib/catalog/store";
import { productPayloadSchema, validationMessage } from "@/src/lib/catalog/validation";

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
  const parsed = productPayloadSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { message: validationMessage(parsed.error) },
      { status: 400 }
    );
  }

  const product = await updateProduct(Number(id), parsed.data);

  if (!product) {
    return NextResponse.json({ message: "Товар не найден." }, { status: 404 });
  }

  return NextResponse.json(product);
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
  const deleted = await deleteProduct(Number(id));

  if (!deleted) {
    return NextResponse.json({ message: "Товар не найден." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
