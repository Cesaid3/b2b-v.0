import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { deleteLead, updateLead } from "@/src/lib/catalog/store";
import { leadUpdateSchema, validationMessage } from "@/src/lib/catalog/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { message: "Требуется вход администратора." },
      { status: 401 }
    );
  }

  const { id } = await params;
  const parsed = leadUpdateSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { message: validationMessage(parsed.error) },
      { status: 400 }
    );
  }

  const lead = await updateLead(Number(id), parsed.data);

  if (!lead) {
    return NextResponse.json({ message: "Заявка не найдена." }, { status: 404 });
  }

  return NextResponse.json(lead);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { message: "Требуется вход администратора." },
      { status: 401 }
    );
  }

  const { id } = await params;
  const deleted = await deleteLead(Number(id));

  if (!deleted) {
    return NextResponse.json({ message: "Заявка не найдена." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
