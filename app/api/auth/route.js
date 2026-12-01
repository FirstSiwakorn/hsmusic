import { NextResponse } from "next/server";
import {
  createSessionToken,
  getClearSessionCookieConfig,
  getSessionCookieConfig,
  getSessionUser,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getDateStr } from "@/lib/formatters";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { mode, role, email, name } = body || {};
    const db = getDb();
    const today = getDateStr(0);

    let user = null;

    if (mode === "google") {
      const targetEmail =
        role === "admin"
          ? "admin@hsmusicstudio.com"
          : "napat.music@gmail.com";
      const existing = db
        .prepare("SELECT * FROM users WHERE email = ?")
        .get(targetEmail);

      if (existing) {
        db.prepare("UPDATE users SET last_login = ? WHERE id = ?").run(
          today,
          existing.id
        );
        user = {
          id: existing.id,
          name: existing.name,
          email: existing.email,
          phone: existing.phone || "",
          role: existing.role,
          provider: "google",
        };
      } else {
        const newId = role === "admin" ? "admin-01" : "cust-demo";
        const newName =
          role === "admin" ? "HS Studio Admin" : "นภัทร วงศ์ดนตรี";
        const newPhone = role === "admin" ? "080-000-9999" : "089-123-4567";
        db.prepare(
          "INSERT INTO users (id, name, email, phone, role, provider, created_at, last_login) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        ).run(
          newId,
          newName,
          targetEmail,
          newPhone,
          role === "admin" ? "admin" : "customer",
          "google",
          today,
          today
        );
        user = {
          id: newId,
          name: newName,
          email: targetEmail,
          phone: newPhone,
          role: role === "admin" ? "admin" : "customer",
          provider: "google",
        };
      }
    } else {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!cleanEmail) {
        return NextResponse.json(
          { error: "กรุณากรอกอีเมลเพื่อเข้าสู่ระบบ" },
          { status: 400 }
        );
      }

      const existing = db
        .prepare("SELECT * FROM users WHERE LOWER(email) = ?")
        .get(cleanEmail);

      if (existing) {
        const updatedName = String(name || "").trim() || existing.name;
        db.prepare(
          "UPDATE users SET name = ?, last_login = ? WHERE id = ?"
        ).run(updatedName, today, existing.id);
        user = {
          id: existing.id,
          name: updatedName,
          email: existing.email,
          phone: existing.phone || "",
          role: existing.role,
          provider: existing.provider,
        };
      } else {
        const isAdmin = cleanEmail.includes("admin");
        const displayName =
          String(name || "").trim() || cleanEmail.split("@")[0];
        const newId = isAdmin
          ? `admin-${Date.now().toString().slice(-4)}`
          : `cust-${Date.now().toString().slice(-4)}`;
        db.prepare(
          "INSERT INTO users (id, name, email, phone, role, provider, created_at, last_login) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        ).run(
          newId,
          isAdmin ? "HS Studio Admin" : displayName,
          cleanEmail,
          "",
          isAdmin ? "admin" : "customer",
          "email",
          today,
          today
        );
        user = {
          id: newId,
          name: isAdmin ? "HS Studio Admin" : displayName,
          email: cleanEmail,
          phone: "",
          role: isAdmin ? "admin" : "customer",
          provider: "email",
        };
      }
    }

    const token = createSessionToken(user);
    const response = NextResponse.json({ user });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "ไม่สามารถเข้าสู่ระบบได้" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(getClearSessionCookieConfig());
  return response;
}
