import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const ALLOWED_STATUSES = new Set([
  "pending",
  "confirmed",
  "completed",
  "cancelled",
]);

export async function PATCH(request, context) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const nextStatus = body?.status;

  if (!ALLOWED_STATUSES.has(nextStatus)) {
    return NextResponse.json({ error: "สถานะไม่ถูกต้อง" }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
  if (!existing) {
    return NextResponse.json(
      { error: "ไม่พบรายการจองนี้" },
      { status: 404 }
    );
  }

  const isAdmin = user.role === "admin";
  const isOwner = existing.user_id === user.id || existing.user_name === user.name;

  if (!isAdmin) {
    if (!isOwner || nextStatus !== "cancelled" || existing.status !== "pending") {
      return NextResponse.json(
        { error: "ไม่มีสิทธิ์แก้ไขสถานะรายการจองนี้" },
        { status: 403 }
      );
    }
  }

  db.prepare("UPDATE bookings SET status = ? WHERE id = ?").run(nextStatus, id);
  return NextResponse.json({ ok: true, id, status: nextStatus });
}
