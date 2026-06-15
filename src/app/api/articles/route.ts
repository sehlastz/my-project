import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// Public: list of articles (without full body).
export async function GET() {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, title, category, excerpt, created_at FROM articles ORDER BY created_at DESC"
    )
    .all();
  return NextResponse.json({ articles: rows });
}

// Admin: create an article.
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { title, category, excerpt, content } = await req.json().catch(() => ({}));
  if (!title || !content) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }
  const db = getDb();
  const result = db
    .prepare("INSERT INTO articles (title, category, excerpt, content) VALUES (?,?,?,?)")
    .run(
      String(title).trim(),
      (category as string)?.trim() || null,
      (excerpt as string)?.trim() || null,
      String(content)
    );
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) });
}
