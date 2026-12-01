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
  const db = getDb();

  const existing = db.prepare("SELECT * FROM rooms WHERE id = ?").get(id);
  if (!existing) {
    return NextResponse.json({ error: "ไม่พบห้องซ้อม" }, { status: 404 });
  }

  if (body.toggleStatus) {
    const nextStatus = existing.status === "open" ? "maintenance" : "open";
    db.prepare("UPDATE rooms SET status = ? WHERE id = ?").run(nextStatus, id);
    return NextResponse.json({ ok: true, id, status: nextStatus });
  }

  const name = String(body.name || existing.name).trim();
  const subtitle = String(body.subtitle || existing.subtitle).trim();
  const capacity = parseInt(body.capacity, 10) || existing.capacity;
  const sizeSqm = parseInt(body.sizeSqm, 10) || existing.size_sqm;
  const pricePerHour =
    parseInt(body.pricePerHour, 10) || existing.price_per_hour;
  const image = String(body.image || existing.image).trim();
  const description = String(body.description || existing.description).trim();

  db.prepare(
    `UPDATE rooms
     SET name = ?, subtitle = ?, capacity = ?, size_sqm = ?, price_per_hour = ?, image = ?, description = ?
     WHERE id = ?`
  ).run(name, subtitle, capacity, sizeSqm, pricePerHour, image, description, id);

  return NextResponse.json({ ok: true, id });
}
