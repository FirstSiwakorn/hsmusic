"use client";

import { Ticket } from "lucide-react";
import {
  formatHoursList,
  formatTHB,
  formatThaiDate,
} from "@/lib/formatters";
import { StatusBadge } from "./Badges";

export default function MyBookingsView({
  currentUser,
  bookings,
  rooms,
  onNavigate,
  onOpenTicket,
  onCancelBooking,
}) {
  if (!currentUser) {
    return (
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="text-center max-w-md bg-white p-8 rounded-3xl border border-cream-200 shadow-warm">
          <h2 className="text-xl font-bold text-brown-900 mb-2">
            กรุณาเข้าสู่ระบบ
          </h2>
          <p className="text-sm text-brown-600 mb-5">
            เข้าสู่ระบบเพื่อดูประวัติการจองและบัตร E-Ticket ของคุณ
          </p>
          <button
            onClick={() => onNavigate("login")}
            className="px-6 py-3 rounded-full bg-brown-700 text-cream-50 font-semibold text-sm"
          >
            ไปหน้าเข้าสู่ระบบ
          </button>
        </div>
      </main>
    );
  }

  const getRoomLabel = (b) => {
    if (b.roomDisplayName) return b.roomDisplayName;
    if (b.roomId === "private-space") return "Private Space Zone";
    const found = rooms.find((r) => r.id === b.roomId);
    return found ? found.name : b.roomId;
  };

  const myList = bookings.filter(
    (b) =>
      !b.isPublicSlotOnly &&
      (currentUser.role === "admin" ||
        b.userId === currentUser.id ||
        b.userName === currentUser.name)
  );

  return (
    <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-brown-900">การจองของฉัน</h1>
          <p className="text-sm text-brown-600">
            ตรวจสอบสถานะและเปิดบัตร E-Ticket สำหรับแสดงหน้าเคาน์เตอร์
          </p>
        </div>
        <button
          onClick={() => onNavigate("booking")}
          className="px-5 py-2.5 rounded-full bg-brown-700 text-cream-50 text-sm font-semibold hover:bg-brown-800 shadow-warm self-start sm:self-auto"
        >
          + จองเพิ่ม
        </button>
      </div>

      <div className="space-y-4">
        {myList.length === 0 ? (
          <div className="bg-white rounded-3xl border border-cream-200 p-12 text-center">
            <p className="text-brown-600 text-sm mb-4">
              คุณยังไม่มีรายการจองห้องซ้อมในขณะนี้
            </p>
            <button
              onClick={() => onNavigate("booking")}
              className="px-6 py-2.5 rounded-full bg-brown-700 text-cream-50 text-sm font-semibold"
            >
              เริ่มจองห้องซ้อมเลย
            </button>
          </div>
        ) : (
          myList.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-cream-200 p-5 shadow-warm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brown-700 bg-cream-100 px-2.5 py-0.5 rounded-full">
                    {b.id}
                  </span>
                  <StatusBadge status={b.status} />
                </div>
                <div className="font-bold text-base text-brown-900">
                  {getRoomLabel(b)}
                </div>
                <div className="text-xs text-brown-600">
                  {formatThaiDate(b.date)} • {formatHoursList(b.hours)} • ผู้จอง:{" "}
                  {b.bandName}
                </div>
              </div>
              <div className="flex items-center gap-3 self-end sm:self-center">
                <div className="text-right mr-2">
                  <div className="text-[11px] text-brown-500">ยอดชำระ</div>
                  <div className="text-lg font-bold text-brown-900">
                    {formatTHB(b.total)}
                  </div>
                </div>
                <button
                  onClick={() => onOpenTicket(b)}
                  className="px-4 py-2 rounded-full bg-cream-200 hover:bg-cream-300 text-brown-900 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Ticket className="w-4 h-4" /> E-Ticket
                </button>
                {b.status === "pending" && (
                  <button
                    onClick={() => onCancelBooking(b.id)}
                    className="px-3.5 py-2 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold"
                  >
                    ยกเลิก
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
