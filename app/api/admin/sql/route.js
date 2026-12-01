import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateSqlDump, getDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 }
    );
  }
  return NextResponse.json({ dump: generateSqlDump() });
}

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
    const raw = String(body?.query || "").trim();
    if (!raw) {
      return NextResponse.json(
        { error: "กรุณาพิมพ์คำสั่ง SQL" },
        { status: 400 }
      );
    }

    const clean = raw.replace(/;+\s*$/, "").trim();
    const db = getDb();

    if (/^\s*(DROP|ALTER|TRUNCATE|ATTACH|DETACH|VACUUM|PRAGMA)\b/i.test(clean)) {
      return NextResponse.json(
        { error: "ไม่อนุญาตให้รันคำสั่งเปลี่ยนโครงสร้างหรือลบตารางในโหมดนี้" },
        { status: 400 }
      );
    }

    if (/^SHOW\s+TABLES$/i.test(clean)) {
      const tableNames = db
        .prepare(
          "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
        )
        .all()
        .map((r) => r.name);
      const rows = tableNames.map((t) => ({
        table_name: t,
        row_count: db.prepare(`SELECT COUNT(*) AS c FROM "${t}"`).get().c,
      }));
      return NextResponse.json({
        columns: ["table_name", "row_count"],
        rows,
        message: `พบทั้งหมด ${rows.length} ตารางในฐานข้อมูล SQLite`,
      });
    }

    const descMatch = clean.match(/^(?:DESCRIBE|DESC)\s+(\w+)$/i);
    if (descMatch) {
      const tName = descMatch[1];
      const exists = db
        .prepare(
          "SELECT name FROM sqlite_master WHERE type='table' AND name = ?"
        )
        .get(tName);
      if (!exists) {
        return NextResponse.json(
          { error: `ไม่พบตาราง '${tName}'` },
          { status: 404 }
        );
      }
      const cols = db.prepare(`PRAGMA table_info("${tName}")`).all();
      const rows = cols.map((c) => ({
        column_name: c.name,
        data_type: c.type,
        not_null: c.notnull ? "YES" : "NO",
        primary_key: c.pk ? "YES" : "NO",
      }));
      return NextResponse.json({
        columns: ["column_name", "data_type", "not_null", "primary_key"],
        rows,
        message: `โครงสร้างตาราง ${tName}`,
      });
    }

    if (/^SELECT\b/i.test(clean)) {
      const rows = db.prepare(clean).all();
      const normalizedRows = rows.map((r) => ({ ...r }));
      const columns =
        normalizedRows.length > 0 ? Object.keys(normalizedRows[0]) : ["result"];
      return NextResponse.json({
        columns,
        rows: normalizedRows,
        message: `ดึงข้อมูลสำเร็จ ${normalizedRows.length} แถว จาก SQLite`,
      });
    }

    if (/^DELETE\b/i.test(clean) && !/\bWHERE\b/i.test(clean)) {
      return NextResponse.json(
        { error: "เพื่อความปลอดภัย กรุณาระบุเงื่อนไข WHERE ก่อน DELETE" },
        { status: 400 }
      );
    }

    if (/^(INSERT|UPDATE|DELETE)\b/i.test(clean)) {
      const info = db.prepare(clean).run();
      return NextResponse.json({
        columns: ["changes", "lastInsertRowid"],
        rows: [
          {
            changes: Number(info.changes ?? 0),
            lastInsertRowid: Number(info.lastInsertRowid ?? 0),
          },
        ],
        message: `รันคำสั่งสำเร็จ (${Number(info.changes ?? 0)} แถวที่เปลี่ยนแปลง)`,
      });
    }

    return NextResponse.json(
      {
        error:
          "รองรับคำสั่ง SELECT, INSERT, UPDATE, DELETE, SHOW TABLES และ DESCRIBE เท่านั้น",
      },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "เกิดข้อผิดพลาดในการรัน SQL" },
      { status: 400 }
    );
  }
}
