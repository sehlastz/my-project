import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT g.*, (SELECT COUNT(*) FROM users u WHERE u.group_id = g.id) AS members
       FROM groups g ORDER BY g.created_at DESC`
    )
    .all();
  return NextResponse.json({ groups: rows });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { name } = await req.json().catch(() => ({}));
  if (!name) return NextResponse.json({ error: "missing" }, { status: 400 });
  const db = getDb();
  const result = db.prepare("INSERT INTO groups (name) VALUES (?)").run(String(name).trim());
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) });
}
