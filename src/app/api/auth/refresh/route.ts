import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyToken, signAccessToken, ACCESS_MAX_AGE } from "@/lib/auth";

const isProd = process.env.NODE_ENV === "production";

// ตอบ 401 และลบ Cookie ทั้งสอง (maxAge: 0)
function unauthorized() {
  const res = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  res.cookies.set("access_token", "", { path: "/", maxAge: 0 });
  res.cookies.set("refresh_token", "", { path: "/", maxAge: 0 });
  return res;
}

export async function POST() {
  const refresh = (await cookies()).get("refresh_token")?.value;
  const payload = refresh ? await verifyToken(refresh) : null;

  if (!payload?.sub || !/^\d+$/.test(payload.sub)) {
    return unauthorized();
  }

  // ค้นผู้ใช้เพื่อดึง role ล่าสุด
  // id เป็น BigInt จึงใช้ BigInt(...) ไม่ใช่ Number(...) ตามโครงใบงาน
  const user = await prisma.user.findUnique({
    where: { id: BigInt(payload.sub) },
  });
  if (!user) return unauthorized();

  const accessToken = await signAccessToken(user.id, user.role);
  const res = NextResponse.json({ ok: true });
  res.cookies.set("access_token", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });
  return res;
}
