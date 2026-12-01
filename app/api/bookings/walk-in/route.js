import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { OPERATING_HOURS } from "@/lib/constants";
import { getDb, getRooms } from "@/lib/db";
import { getDateStr } from "@/lib/formatters";

export async function POST(request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { roomId, date, startHour, duration, bandName, phone } = body || {};
    const start = parseInt(startHour, 10);
    const dur = Math.max(1, Math.min(8, parseInt(duration, 10) || 1));

    if (!bandName?.trim() || !phone?.trim() || !date || isNaN(start)) {
      return NextResponse.json(
        { error: "กรุณากรอกข้อมูล Walk-in ให้ครบถ้วน" },
        { status: 400 }
      );
    }

    const hours = Array.from({ length: dur }, (_, i) => start + i);
    if (hours.some((h) => !OPERATING_HOURS.includes(h))) {
      return NextResponse.json(
        { error: "ช่วงเวลาเกินเวลาปิดทำการ (23:00 น.)" },
        { status: 400 }
      );
    }

    const rooms = getRooms();
    const room = rooms.find((r) => r.id === roomId);
    const total = room ? room.pricePerHour * dur : 700 * dur;
    const roomDisplayName = room ? room.name : "Private Space Zone";

    const db = getDb();
    const existingRows = db
      .prepare(
        "SELECT hours_json FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled'"
      )
      .all(roomId, date);
    const occupied = new Set();
    for (const r of existingRows) {
      for (const h of JSON.parse(r.hours_json || "[]")) occupied.add(h);
    }
    const conflict = hours.find((h) => occupied.has(h));
    if (conflict !== undefined) {
      return NextResponse.json(
        { error: `เวลา ${String(conflict).padStart(2, "0")}:00 น. มีคิวจองแล้ว` },
        { status: 409 }
      );
    }

    const cnt = db.prepare("SELECT COUNT(*) AS cnt FROM bookings").get().cnt;
    const newId = `HS-2026-${String(101 + cnt).padStart(3, "0")}`;
    const createdAt = getDateStr(0);

    db.prepare(
      `INSERT INTO bookings (
        id, user_id, user_name, band_name, phone, room_id, room_display_name,
        date, hours, hours_json, addons_json, subtotal, discount, promo_code,
        total, status, note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId,
      "walk-in",
      bandName.trim(),
      bandName.trim(),
      phone.trim(),
      roomId,
      roomDisplayName,
      date,
      hours.join(","),
      JSON.stringify(hours),
      "[]",
      total,
      0,
      "",
      total,
      "confirmed",
      "Walk-in โดย Admin",
      createdAt
    );

    return NextResponse.json({ ok: true, id: newId }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "ไม่สามารถเพิ่มคิว Walk-in ได้" },
      { status: 500 }
    );
  }
}
