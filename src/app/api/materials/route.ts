import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

// List materials, optionally filtered by ?section= and ?category= / ?level=.
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const section = searchParams.get("section");
  const db = getDb();

  let rows;
  if (section) {
    rows = db
      .prepare("SELECT * FROM materials WHERE section = ? ORDER BY created_at DESC")
      .all(section);
  } else {
    rows = db.prepare("SELECT * FROM materials ORDER BY created_at DESC").all();
  }
  return NextResponse.json({ materials: rows });
}

// Create a material (admin only). Supports multipart file upload or a link.
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const form = await req.formData();
  const section = String(form.get("section") || "");
  const title = String(form.get("title") || "").trim();
  if (!section || !title) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }

  const category = (form.get("category") as string) || null;
  const level = (form.get("level") as string) || null;
  const description = (form.get("description") as string) || null;
  const link = (form.get("link") as string) || null;

  let filePath: string | null = null;
  let fileName: string | null = null;

  const file = form.get("file");
  if (file && file instanceof File && file.size > 0) {
    await mkdir(UPLOAD_DIR, { recursive: true });
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const unique = `${randomUUID().slice(0, 8)}-${safe}`;
    const buf = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(UPLOAD_DIR, unique), buf);
    filePath = `/uploads/${unique}`;
    fileName = file.name;
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO materials (section, category, level, title, description, file_path, file_name, link)
       VALUES (?,?,?,?,?,?,?,?)`
    )
    .run(section, category, level, title, description, filePath, fileName, link);

  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) });
}
