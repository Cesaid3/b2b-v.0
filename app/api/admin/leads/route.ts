import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { listLeads } from "@/src/lib/catalog/store";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { message: "Требуется вход администратора." },
      { status: 401 }
    );
  }

  const leads = await listLeads();
  return NextResponse.json({ leads });
}
