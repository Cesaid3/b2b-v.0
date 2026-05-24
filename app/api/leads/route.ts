import { NextResponse } from "next/server";
import { createLead } from "@/src/lib/catalog/store";
import { leadPayloadSchema, validationMessage } from "@/src/lib/catalog/validation";

export async function POST(request: Request) {
  const parsed = leadPayloadSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { message: validationMessage(parsed.error) },
      { status: 400 }
    );
  }

  const lead = await createLead(parsed.data);
  return NextResponse.json(lead, { status: 201 });
}
