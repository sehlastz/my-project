import { NextRequest, NextResponse } from "next/server";
import { getDb, verifyPassword } from "@/lib/db";
import { signToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json().catch(() => ({}));
  if (!username || !password) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }

  const db = getDb();
  const user = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(String(username).trim()) as
    | { id: number; password_hash: string; salt: string; role: string; name: string; username: string }
    | undefined;

  if (!user || !verifyPassword(String(password), user.password_hash, user.salt)) {
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  }

  const token = signToken({ uid: user.id, role: user.role });
  const res = NextResponse.json({
    ok: true,
    user: { id: user.id, name: user.name, username: user.username, role: user.role },
  });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
