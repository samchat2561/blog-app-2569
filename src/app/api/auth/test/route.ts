import { NextResponse } from "next/server";
import { signAccessToken, verifyToken } from "@/lib/auth";

export async function GET() {
  const token = await signAccessToken(1, "author");
  const payload = await verifyToken(token);
  const tampered = await verifyToken(token.slice(0, -2) + "xx");
  return NextResponse.json({
    ttlSeconds: payload ? Number(payload.exp) - Number(payload.iat) : null,
    tamperedResult: tampered,
  });
}
