import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  AdminSessionPayload,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "./auth-token";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getCurrentAdmin(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

export async function requireAdminApi(): Promise<
  | { session: AdminSessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getCurrentAdmin();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: "Требуется авторизация администратора." },
        { status: 401 }
      ),
    };
  }
  return { session };
}
