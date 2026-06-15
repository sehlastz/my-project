import { NextRequest, NextResponse } from "next/server";
import { getDb, hashPassword } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT u.id, u.username, u.name, u.points, u.group_id, g.name AS group_name,
              (SELECT COUNT(*) FROM completions c WHERE c.user_id = u.id) AS completed
       FROM users u LEFT JOIN groups g ON g.id = u.group_id
       WHERE u.role = 'student' ORDER BY u.created_at DESC`
    )
    .all();
  return NextResponse.json({ students: rows });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { name, username, password, group_id } = await req.json().catch(() => ({}));
  if (!name || !username || !password) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }
  const db = getDb();
  const exists = db.prepare("SELECT id FROM users WHERE username = ?").get(String(username).trim());
  if (exists) return NextResponse.json({ error: "username_taken" }, { status: 409 });

  const { hash, salt } = hashPassword(String(password));
  const result = db
    .prepare(
      "INSERT INTO users (username, name, password_hash, salt, role, group_id) VALUES (?,?,?,?,'student',?)"
    )
    .run(String(username).trim(), String(name).trim(), hash, salt, group_id ? Number(group_id) : null);
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) });
}
