import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  isValidAdminPassword,
} from "@/src/lib/auth/admin";

export async function POST(request: Request) {
  const body = (await request.json()) as { password?: string };

  if (!body.password || !isValidAdminPassword(body.password)) {
    return NextResponse.json({ message: "Неверный пароль." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: await createAdminSessionToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
