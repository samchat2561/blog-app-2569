// app/api/auth/token/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  signAccessToken,
  signRefreshToken,
  ACCESS_MAX_AGE,
  REFRESH_MAX_AGE,
} from "@/lib/auth";

const isProd = process.env.NODE_ENV === "production";

export async function POST(req: Request) {
  const { email } = await req.json();
  // เฉพาะการทดสอบ: ยังไม่ตรวจรหัสผ่าน (ทำในหน่วยที่ 6)
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user)
    return NextResponse.json({ error: "ไม่พบผู้ใช้" }, { status: 401 });

  const accessToken = await signAccessToken(user.id, user.role);
  const refreshToken = await signRefreshToken(user.id);

  const res = NextResponse.json({ ok: true });
  res.cookies.set("access_token", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });
  res.cookies.set("refresh_token", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_MAX_AGE,
  });
  return res;
}
