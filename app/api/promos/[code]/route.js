import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(_request, context) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 }
    );
  }

  const { code } = await context.params;
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM promo_codes WHERE UPPER(code) = ?")
    .get(String(code).toUpperCase());

  if (!existing) {
    return NextResponse.json(
      { error: "ไม่พบโค้ดส่วนลดนี้" },
      { status: 404 }
    );
  }

  db.prepare("UPDATE promo_codes SET active = ? WHERE code = ?").run(
    existing.active ? 0 : 1,
    existing.code
  );
  return NextResponse.json({ ok: true, active: !existing.active });
}
