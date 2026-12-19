import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { getDb } from "./db";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "development-only-change-this-secret-now");
export type SessionUser = { id: string; name: string; email: string; role: "admin" | "employee" };

export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secret);
  cookies().set("stock_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function getSession(): Promise<SessionUser | null> {
  const token = cookies().get("stock_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (!payload.id || !payload.email || !payload.role) return null;
    return { id: String(payload.id), name: String(payload.name || ""), email: String(payload.email), role: payload.role as "admin" | "employee" };
  } catch { return null; }
}
export async function requireUser() {
  const user = await getSession();
  if (!user) throw new Error("UNAUTHORIZED");
  const db = await getDb();
  const current = await db.collection("users").findOne({ _id: new ObjectId(user.id), active: true });
  if (!current) throw new Error("UNAUTHORIZED");
  return user;
}
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}