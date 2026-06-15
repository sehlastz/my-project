import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const POINTS_PER_MATERIAL = 10;

// Toggle a material as completed for the current student.
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { material_id } = await req.json().catch(() => ({}));
  if (!material_id) return NextResponse.json({ error: "missing" }, { status: 400 });

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM completions WHERE user_id = ? AND material_id = ?")
    .get(user.id, Number(material_id));

  let done: boolean;
  if (existing) {
    db.prepare("DELETE FROM completions WHERE user_id = ? AND material_id = ?").run(
      user.id,
      Number(material_id)
    );
    db.prepare("UPDATE users SET points = MAX(0, points - ?) WHERE id = ?").run(
      POINTS_PER_MATERIAL,
      user.id
    );
    done = false;
  } else {
    db.prepare("INSERT INTO completions (user_id, material_id) VALUES (?,?)").run(
      user.id,
      Number(material_id)
    );
    db.prepare("UPDATE users SET points = points + ? WHERE id = ?").run(
      POINTS_PER_MATERIAL,
      user.id
    );
    done = true;
  }

  return NextResponse.json({ ok: true, done });
}
