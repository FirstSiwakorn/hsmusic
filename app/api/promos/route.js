import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const code = String(body?.code || "")
    .trim()
    .toUpperCase();
  const type = body?.type === "fixed" ? "fixed" : "percent";
  const value = parseFloat(body?.value);
  const description = String(body?.description || "").trim();

  if (!code || isNaN(value) || value <= 0) {
    return NextResponse.json(
      { error: "กรุณากรอกข้อมูลโค้ดส่วนลดให้ครบถ้วน" },
      { status: 400 }
    );
  }

  const db = getDb();
  const exists = db
    .prepare("SELECT code FROM promo_codes WHERE UPPER(code) = ?")
    .get(code);
  if (exists) {
    return NextResponse.json(
      { error: `มีโค้ด ${code} อยู่ในระบบแล้ว` },
      { status: 409 }
    );
  }

  db.prepare(
    "INSERT INTO promo_codes (code, type, value, description, active) VALUES (?, ?, ?, ?, 1)"
  ).run(code, type, value, description || `ส่วนลดพิเศษ ${code}`);

  return NextResponse.json({ ok: true, code }, { status: 201 });
}
