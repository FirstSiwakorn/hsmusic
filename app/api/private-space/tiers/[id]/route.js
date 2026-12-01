import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(request, context) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = await request.json();
  const price = parseInt(body?.price, 10);

  if (isNaN(price) || price <= 0) {
    return NextResponse.json(
      { error: "กรุณาระบุราคาที่ถูกต้อง" },
      { status: 400 }
    );
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM private_space_tiers WHERE id = ?")
    .get(id);
  if (!existing) {
    return NextResponse.json({ error: "ไม่พบแพ็กเกจ" }, { status: 404 });
  }

  db.prepare("UPDATE private_space_tiers SET price = ? WHERE id = ?").run(
    price,
    id
  );
  return NextResponse.json({ ok: true, id, price });
}
