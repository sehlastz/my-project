import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const db = getDb();

  const totalRow = db.prepare("SELECT COUNT(*) AS c FROM materials").get() as { c: number };
  const completedRows = db
    .prepare("SELECT material_id FROM completions WHERE user_id = ?")
    .all(user.id) as { material_id: number }[];
  const pointsRow = db.prepare("SELECT points FROM users WHERE id = ?").get(user.id) as {
    points: number;
  };

  const total = totalRow.c;
  const completed = completedRows.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const points = pointsRow?.points ?? 0;

  // Badge thresholds (by completed materials count).
  const badgeDefs = [
    { id: "starter", icon: "🌱", name: "Starter", at: 1 },
    { id: "reader", icon: "📖", name: "Reader", at: 3 },
    { id: "listener", icon: "🎧", name: "Listener", at: 5 },
    { id: "speaker", icon: "🗣️", name: "Speaker", at: 8 },
    { id: "achiever", icon: "🏆", name: "Achiever", at: 12 },
    { id: "master", icon: "👑", name: "Master", at: 20 },
  ];
  const badges = badgeDefs.map((b) => ({ ...b, earned: completed >= b.at }));

  return NextResponse.json({
    total,
    completed,
    percent,
    points,
    completedIds: completedRows.map((r) => r.material_id),
    badges,
  });
}
