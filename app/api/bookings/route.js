import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { OPERATING_HOURS } from "@/lib/constants";
import {
  getAddons,
  getBookings,
  getDb,
  getPrivateSpacePackages,
  getPromoCodes,
  getRooms,
} from "@/lib/db";
import { getDateStr } from "@/lib/formatters";

export async function GET() {
  const user = await getSessionUser();
  const all = getBookings();
  if (user?.role === "admin") {
    return NextResponse.json({ bookings: all });
  }
  const filtered = all.map((b) => {
    const isOwner = user && (b.userId === user.id || b.userName === user.name);
    if (isOwner) return b;
    return {
      id: b.id,
      roomId: b.roomId,
      date: b.date,
      hours: b.hours,
      status: b.status,
      isPublicSlotOnly: true,
    };
  });
  return NextResponse.json({ bookings: filtered });
}

export async function POST(request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "กรุณาเข้าสู่ระบบก่อนยืนยันการจอง" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const {
      bookingCategory,
      roomId,
      privateTypeId,
      privateTierId,
      date,
      selectedHours,
      addons: addonsMap = {},
      bandName,
      phone,
      note = "",
      promoCode = "",
      slipUrl = "",
    } = body || {};

    if (!date || !Array.isArray(selectedHours) || selectedHours.length === 0) {
      return NextResponse.json(
        { error: "กรุณาเลือกวันที่และช่วงเวลาที่ต้องการจอง" },
        { status: 400 }
      );
    }

    if (!String(bandName || "").trim() || !String(phone || "").trim()) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อวง/ผู้จอง และเบอร์โทรศัพท์ติดต่อ" },
        { status: 400 }
      );
    }

    const sortedHours = [...new Set(selectedHours.map(Number))].sort(
      (a, b) => a - b
    );
    if (
      sortedHours.some((h) => !OPERATING_HOURS.includes(h)) ||
      sortedHours.length === 0
    ) {
      return NextResponse.json(
        { error: "ช่วงเวลาที่เลือกไม่อยู่ในเวลาเปิดทำการ (10:00 - 23:00 น.)" },
        { status: 400 }
      );
    }

    const isPrivate = bookingCategory === "private-space";
    const targetRoomId = isPrivate ? "private-space" : roomId;

    let roomDisplayName = "";
    let roomCost = 0;
    let finalNote = String(note || "").trim();

    if (isPrivate) {
      const pkgs = getPrivateSpacePackages();
      const pkg = pkgs.find((p) => p.id === privateTypeId) || pkgs[0];
      const tier =
        pkg?.tiers.find((t) => t.id === privateTierId) || pkg?.tiers[0];
      if (!pkg || !tier) {
        return NextResponse.json(
          { error: "ไม่พบแพ็กเกจ Private Space ที่เลือก" },
          { status: 400 }
        );
      }
      if (sortedHours.length !== tier.hours) {
        return NextResponse.json(
          { error: `แพ็กเกจนี้ต้องจองต่อเนื่อง ${tier.hours} ชั่วโมง` },
          { status: 400 }
        );
      }
      roomDisplayName = `Private Space Zone (${pkg.title})`;
      roomCost = tier.price;
      finalNote = `[Private Space: ${pkg.title} - ${tier.label}]${
        finalNote ? " " + finalNote : ""
      }`;
    } else {
      const rooms = getRooms();
      const room = rooms.find((r) => r.id === roomId);
      if (!room) {
        return NextResponse.json(
          { error: "ไม่พบห้องซ้อมที่เลือก" },
          { status: 404 }
        );
      }
      if (room.status !== "open") {
        return NextResponse.json(
          { error: `${room.name} ปิดปรับปรุงชั่วคราว` },
          { status: 409 }
        );
      }
      roomDisplayName = room.name;
      roomCost = sortedHours.length * room.pricePerHour;
    }

    const allAddons = getAddons();
    const selectedAddons = [];
    let addonsCost = 0;
    for (const [addonId, qtyRaw] of Object.entries(addonsMap || {})) {
      const qty = Math.max(0, Math.min(5, parseInt(qtyRaw, 10) || 0));
      const found = allAddons.find((a) => a.id === addonId && a.active);
      if (found && qty > 0) {
        selectedAddons.push({
          id: found.id,
          name: found.name,
          price: found.price,
          qty,
        });
        addonsCost += found.price * qty;
      }
    }

    const subtotal = roomCost + addonsCost;
    let discount = 0;
    let appliedCode = "";

    if (promoCode) {
      const cleanCode = String(promoCode).trim().toUpperCase();
      const promo = getPromoCodes().find(
        (p) => p.code.toUpperCase() === cleanCode && p.active
      );
      if (promo) {
        appliedCode = promo.code;
        discount =
          promo.type === "percent"
            ? Math.round(subtotal * (promo.value / 100))
            : Math.min(subtotal, promo.value);
      }
    }

    const total = Math.max(0, subtotal - discount);
    const db = getDb();

    // Check slot collision inside immediate transaction
    const existingRows = db
      .prepare(
        "SELECT hours_json FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled'"
      )
      .all(targetRoomId, date);

    const occupied = new Set();
    for (const r of existingRows) {
      for (const h of JSON.parse(r.hours_json || "[]")) {
        occupied.add(h);
      }
    }
    const conflict = sortedHours.find((h) => occupied.has(h));
    if (conflict !== undefined) {
      return NextResponse.json(
        {
          error: `ช่วงเวลา ${String(conflict).padStart(
            2,
            "0"
          )}:00 น. มีคิวจองแล้ว กรุณาเลือกเวลาอื่น`,
        },
        { status: 409 }
      );
    }

    const totalCount = db
      .prepare("SELECT COUNT(*) AS cnt FROM bookings")
      .get().cnt;
    let newId = `HS-2026-${String(101 + totalCount).padStart(3, "0")}`;
    while (db.prepare("SELECT id FROM bookings WHERE id = ?").get(newId)) {
      newId = `HS-2026-${String(
        101 + totalCount + Math.floor(Math.random() * 900)
      )}`;
    }

    const createdAt = getDateStr(0);

    db.prepare(
      `INSERT INTO bookings (
        id, user_id, user_name, band_name, phone, room_id, room_display_name,
        date, hours, hours_json, addons_json, subtotal, discount, promo_code,
        total, status, note, slip_url, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId,
      user.id,
      user.name,
      String(bandName).trim(),
      String(phone).trim(),
      targetRoomId,
      roomDisplayName,
      date,
      sortedHours.join(","),
      JSON.stringify(sortedHours),
      JSON.stringify(selectedAddons),
      subtotal,
      discount,
      appliedCode,
      total,
      "pending",
      finalNote,
      String(slipUrl || ""),
      createdAt
    );

    // Sync user phone into users table
    db.prepare("UPDATE users SET phone = ? WHERE id = ?").run(
      String(phone).trim(),
      user.id
    );

    return NextResponse.json(
      {
        booking: {
          id: newId,
          userId: user.id,
          userName: user.name,
          bandName: String(bandName).trim(),
          phone: String(phone).trim(),
          roomId: targetRoomId,
          roomDisplayName,
          date,
          hours: sortedHours,
          addons: selectedAddons,
          subtotal,
          discount,
          promoCode: appliedCode,
          total,
          status: "pending",
          note: finalNote,
          slipUrl: String(slipUrl || ""),
          createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "ไม่สามารถสร้างการจองได้" },
      { status: 500 }
    );
  }
}
