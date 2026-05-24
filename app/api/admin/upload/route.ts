import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

function sanitizeName(value: string) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9а-я]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: "Требуется вход администратора." }, { status: 401 });
  }

  const formData = await request.formData();
  const files = formData.getAll("files").filter((file): file is File => file instanceof File);

  if (!files.length) {
    return NextResponse.json({ message: "Выберите хотя бы один файл." }, { status: 400 });
  }

  const target = formData.get("target") === "brands" ? "brands" : "products";
  const uploadDir = path.join(process.cwd(), "public", "uploads", target);
  await fs.mkdir(uploadDir, { recursive: true });

  const uploaded = [];

  for (const file of files) {
    const extension = ALLOWED_TYPES.get(file.type);

    if (!extension) {
      return NextResponse.json(
        { message: `Файл ${file.name} должен быть изображением JPG, PNG, WEBP или GIF.` },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: `Файл ${file.name} больше 5 МБ.` },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = `${Date.now()}-${sanitizeName(file.name) || "image"}-${randomUUID()}.${extension}`;
    const fullPath = path.join(uploadDir, filename);

    await fs.writeFile(fullPath, buffer);
    uploaded.push({
      name: file.name,
      url: `/uploads/${target}/${filename}`,
      size: file.size,
      type: file.type,
    });
  }

  return NextResponse.json({ files: uploaded });
}
