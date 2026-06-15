import { NextRequest, NextResponse } from "next/server";
import { getDb, PRICE_KEYS } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// Public: current course prices as a { key: value } map.
export async function GET() {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM settings").all() as {
    key: string;
    value: string;
  }[];
  const prices: Record<string, string> = {};
  for (const r of rows) if (r.key.startsWith("price_")) prices[r.key] = r.value;
  return NextResponse.json({ prices });
}

// Admin: update one or more course prices.
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const db = getDb();
  const upsert = db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  for (const key of PRICE_KEYS) {
    if (body[key] !== undefined && body[key] !== null && String(body[key]).trim() !== "") {
      // Keep digits only (AZN amount).
      const clean = String(body[key]).replace(/[^\d]/g, "");
      if (clean) upsert.run(key, clean);
    }
  }
  return NextResponse.json({ ok: true });
}
