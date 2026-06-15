import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const db = getDb();
  db.prepare("DELETE FROM materials WHERE id = ?").run(Number(params.id));
  db.prepare("DELETE FROM completions WHERE material_id = ?").run(Number(params.id));
  return NextResponse.json({ ok: true });
}
