import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getDateStr } from "@/lib/formatters";

export async function POST(request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const title = String(body?.title || "").trim();
  const summary = String(body?.summary || "").trim();
  if (!title || !summary) {
    return NextResponse.json(
      { error: "กรุณากรอกหัวข้อข่าวและสรุปย่อ" },
      { status: 400 }
    );
  }

  const db = getDb();
  const cnt = db.prepare("SELECT COUNT(*) AS cnt FROM news").get().cnt;
  let newId = `NEWS-${String(cnt + 1).padStart(3, "0")}`;
  while (db.prepare("SELECT id FROM news WHERE id = ?").get(newId)) {
    newId = `NEWS-${Date.now().toString().slice(-4)}`;
  }

  db.prepare(
    `INSERT INTO news (id, category, title, summary, content, date, image_url, youtube_url, pinned, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    newId,
    body.category || "announcement",
    title,
    summary,
    String(body.content || "").trim(),
    body.date || getDateStr(0),
    String(body.imageUrl || "").trim(),
    String(body.youtubeUrl || "").trim(),
    body.pinned ? 1 : 0
  );

  return NextResponse.json({ ok: true, id: newId }, { status: 201 });
}
