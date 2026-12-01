import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const ALLOWED_SETTING_KEYS = [
  "studioName",
  "tagline",
  "openHours",
  "heroTitle",
  "heroSubtitle",
  "promptpayNumber",
  "promptpayAccount",
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
  "maps",
];

export async function PATCH(request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );

  for (const key of ALLOWED_SETTING_KEYS) {
    if (body[key] !== undefined && String(body[key]).trim() !== "") {
      stmt.run(key, String(body[key]).trim());
    }
  }

  return NextResponse.json({ ok: true });
}
