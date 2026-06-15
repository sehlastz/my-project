import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";

const SECRET = process.env.AUTH_SECRET || "dev-secret-change-me-in-production";
export const SESSION_COOKIE = "lingua_session";

export type SessionUser = {
  id: number;
  username: string;
  name: string;
  role: "admin" | "student";
  group_id: number | null;
};

function b64url(input: Buffer | string) {
  return Buffer.from(input).toString("base64url");
}

export function signToken(payload: object): string {
  const body = b64url(JSON.stringify({ ...payload, iat: Date.now() }));
  const sig = createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyToken(token: string): Record<string, unknown> | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", SECRET).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString());
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const data = verifyToken(token);
  if (!data || typeof data.uid !== "number") return null;
  const db = getDb();
  const row = db
    .prepare("SELECT id, username, name, role, group_id FROM users WHERE id = ?")
    .get(data.uid) as SessionUser | undefined;
  return row ?? null;
}
