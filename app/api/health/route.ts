import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/db/prisma";

export async function GET() {
  try {
    const [products, categories, brands, leads] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.brand.count(),
      prisma.lead.count(),
    ]);

    return NextResponse.json({
      ok: true,
      database: "ok",
      counts: {
        products,
        categories,
        brands,
        leads,
      },
      checkedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        checkedAt: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
