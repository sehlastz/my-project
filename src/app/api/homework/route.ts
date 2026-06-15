import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// GET: admin sees all; student sees homework targeted to all / their group / them.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const db = getDb();

  if (user.role === "admin") {
    const rows = db.prepare("SELECT * FROM homework ORDER BY created_at DESC").all();
    return NextResponse.json({ homework: rows });
  }

  const rows = db
    .prepare(
      `SELECT * FROM homework
       WHERE target_type = 'all'
          OR (target_type = 'student' AND target_id = ?)
          OR (target_type = 'group' AND target_id = ?)
       ORDER BY created_at DESC`
    )
    .all(user.id, user.group_id ?? -1);
  return NextResponse.json({ homework: rows });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { title, description, target_type, target_id, due_date } = await req
    .json()
    .catch(() => ({}));
  if (!title) return NextResponse.json({ error: "missing" }, { status: 400 });

  const db = getDb();
  const result = db
    .prepare(
      "INSERT INTO homework (title, description, target_type, target_id, due_date) VALUES (?,?,?,?,?)"
    )
    .run(
      String(title).trim(),
      description ?? null,
      target_type || "all",
      target_id ? Number(target_id) : null,
      due_date ?? null
    );
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) });
}
