import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// Create a reservation (public). Payment is stubbed: we mark paid=1 to simulate
// a successful 1 AZN charge. Replace with a real provider (Stripe/Paddle) later.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { full_name, phone, email, level, day, time } = body;

  if (!full_name || !phone || !email) {
    return NextResponse.json({ error: "missing_required" }, { status: 400 });
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO reservations (full_name, phone, email, level, day, time, amount, paid, status)
       VALUES (?,?,?,?,?,?,?,?,?)`
    )
    .run(
      String(full_name).trim(),
      String(phone).trim(),
      String(email).trim(),
      level ?? null,
      day ?? null,
      time ?? null,
      1,
      1, // stub: payment succeeded
      "confirmed"
    );

  // NOTE: stub for notification. Integrate email/WhatsApp API here to send the
  // lesson date, time and link automatically once payment is confirmed.
  return NextResponse.json({
    ok: true,
    id: Number(result.lastInsertRowid),
    message: "confirmed",
  });
}

// List reservations (admin only).
export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const db = getDb();
  const rows = db.prepare("SELECT * FROM reservations ORDER BY created_at DESC").all();
  return NextResponse.json({ reservations: rows });
}
