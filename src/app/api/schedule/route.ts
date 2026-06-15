import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const db = getDb();
  const rows = db.prepare("SELECT * FROM schedule ORDER BY created_at DESC").all();
  return NextResponse.json({ schedule: rows });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { title, day, time, type } = await req.json().catch(() => ({}));
  if (!title) return NextResponse.json({ error: "missing" }, { status: 400 });
  const db = getDb();
  const result = db
    .prepare("INSERT INTO schedule (title, day, time, type) VALUES (?,?,?,?)")
    .run(String(title).trim(), day ?? null, time ?? null, type ?? null);
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) });
}
