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
  const existing = db.prepare("SELECT * FROM news WHERE id = ?").get(id);
  if (!existing) {
    return NextResponse.json({ error: "ไม่พบข่าวสาร" }, { status: 404 });
  }

  if (body.togglePin) {
    db.prepare("UPDATE news SET pinned = ? WHERE id = ?").run(
      existing.pinned ? 0 : 1,
      id
    );
    return NextResponse.json({ ok: true });
  }

  if (body.toggleActive) {
    db.prepare("UPDATE news SET active = ? WHERE id = ?").run(
      existing.active ? 0 : 1,
      id
    );
    return NextResponse.json({ ok: true });
  }

  db.prepare(
    `UPDATE news
     SET category = ?, title = ?, summary = ?, content = ?, date = ?, image_url = ?, youtube_url = ?, pinned = ?
     WHERE id = ?`
  ).run(
    body.category || existing.category,
    String(body.title || existing.title).trim(),
    String(body.summary || existing.summary).trim(),
    String(body.content ?? existing.content).trim(),
    body.date || existing.date,
    String(body.imageUrl ?? existing.image_url).trim(),
    String(body.youtubeUrl ?? existing.youtube_url).trim(),
    body.pinned !== undefined ? (body.pinned ? 1 : 0) : existing.pinned,
    id
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(_request, context) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM news WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
