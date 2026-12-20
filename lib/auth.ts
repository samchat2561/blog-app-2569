// lib/auth.ts
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

export const ACCESS_MAX_AGE = 60 * 15; // 900 วินาที
export const REFRESH_MAX_AGE = 60 * 60 * 24 * 7; // 604800 วินาที

export async function signToken(payload: JWTPayload, expiresIn: string) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null; // ลายเซ็นไม่ถูกต้อง หรือ Token หมดอายุ
  }
}

export const signAccessToken = (userId: number | bigint, role: string) =>
  signToken({ sub: String(userId), role }, "15m");

export const signRefreshToken = (userId: number | bigint) =>
  signToken({ sub: String(userId) }, "7d");
