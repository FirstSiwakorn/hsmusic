"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
  Newspaper,
  Pencil,
  PlayCircle,
  QrCode,
  Ticket,
} from "lucide-react";
import { OPERATING_HOURS } from "@/lib/constants";
import { uploadFileToFirebaseStorage } from "@/lib/firebaseStorage";
import {
  extractYouTubeId,
  formatHoursList,
  formatTHB,
  formatThaiDate,
} from "@/lib/formatters";
import {
  ModalCloseButton,
  ModalShell,
  NewsCategoryBadge,
  StatusBadge,
} from "./Badges";

export function ContactModal({ open, onClose, siteSettings, contactLinks }) {
  return (
    <ModalShell open={open} onClose={onClose} maxWidthClass="max-w-md">
      <div className="p-6 sm:p-7">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-brown-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-brown-600" />
              ข้อมูลติดต่อ & แผนที่ร้าน
            </h3>
            <p className="text-xs text-brown-500 mt-0.5">
              {siteSettings.studioName} • {siteSettings.openHours}
            </p>
          </div>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="space-y-2.5">
          <a
            href={contactLinks.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-cream-200 hover:border-blue-400 hover:bg-blue-50/40 transition group"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                f
              </span>
              <div>
                <div className="font-semibold text-sm text-brown-900">
                  Facebook
                </div>
                <div className="text-xs text-brown-500">
                  HSmusic studio (hsmusic4519)
                </div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-brown-400 group-hover:text-blue-600" />
          </a>

          <a
            href={contactLinks.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-cream-200 hover:border-pink-400 hover:bg-pink-50/40 transition group"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white flex items-center justify-center shadow-sm">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </span>
              <div>
                <div className="font-semibold text-sm text-brown-900">
                  Instagram
                </div>
                <div className="text-xs text-brown-500">@Hsmusic_studio</div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-brown-400 group-hover:text-pink-600" />
          </a>

          <a
            href={contactLinks.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-cream-200 hover:border-brown-700 hover:bg-cream-100/70 transition group"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                TT
              </span>
              <div>
                <div className="font-semibold text-sm text-brown-900">
                  TikTok
                </div>
                <div className="text-xs text-brown-500">@hsmusic_studio</div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-brown-400 group-hover:text-brown-900" />
          </a>

          <a
            href={contactLinks.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-cream-200 hover:border-red-400 hover:bg-red-50/40 transition group"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow-sm">
                <PlayCircle className="w-5 h-5" />
              </span>
              <div>
                <div className="font-semibold text-sm text-brown-900">
                  YouTube
                </div>
                <div className="text-xs text-brown-500">@hschoncha4014</div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-brown-400 group-hover:text-red-600" />
          </a>

          <a
            href={contactLinks.maps}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-4 rounded-2xl bg-brown-800 text-cream-50 hover:bg-brown-900 shadow-warm transition mt-2"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-amber-400 text-brown-900 flex items-center justify-center shadow-sm">
                <Navigation className="w-5 h-5" />
              </span>
              <div>
                <div className="font-bold text-sm">
                  เปิดโลเคชั่นร้านบน Google Maps
                </div>
                <div className="text-xs text-cream-200">
                  นำทางมายัง {siteSettings.studioName}
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-amber-300" />
          </a>
        </div>
      </div>
    </ModalShell>
  );
}

export function GoogleChooserModal({
  open,
  onClose,
  siteSettings,
  onChooseRole,
}) {
  return (
    <ModalShell open={open} onClose={onClose} maxWidthClass="max-w-md">
      <div className="p-6 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            <div>
              <h3 className="text-base font-bold text-brown-900">
                เลือกบัญชี Google
              </h3>
              <p className="text-xs text-brown-500">
                เพื่อดำเนินการต่อเข้าสู่ {siteSettings.studioName}
              </p>
            </div>
          </div>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="space-y-2.5">
          <button
            onClick={() => onChooseRole("customer")}
            className="w-full p-3.5 rounded-2xl bg-white border border-cream-200 hover:border-brown-500 hover:bg-cream-100/60 transition flex items-center gap-3.5 text-left"
          >
            <div className="w-10 h-10 rounded-full bg-brown-700 text-cream-50 font-bold flex items-center justify-center shrink-0">
              น
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-brown-900 truncate">
                นภัทร วงศ์ดนตรี
              </div>
              <div className="text-xs text-brown-500 truncate">
                napat.music@gmail.com
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-cream-200 text-brown-800 text-[11px] font-semibold">
              ลูกค้าทั่วไป
            </span>
          </button>

          <button
            onClick={() => onChooseRole("admin")}
            className="w-full p-3.5 rounded-2xl bg-white border border-amber-300 hover:border-brown-700 hover:bg-amber-50/70 transition flex items-center gap-3.5 text-left"
          >
            <div className="w-10 h-10 rounded-full bg-amber-600 text-white font-bold flex items-center justify-center shrink-0">
              A
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-brown-900 truncate">
                HS Studio Admin
              </div>
              <div className="text-xs text-brown-500 truncate">
                admin@hsmusicstudio.com
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold border border-amber-300">
              Admin
            </span>
          </button>
        </div>

        <p className="text-[11px] text-brown-500 mt-4 text-center">
          ข้อมูลผู้ใช้งานจะถูกบันทึกเข้าสู่ตาราง{" "}
          <code className="font-mono bg-cream-200 px-1 rounded">users</code>{" "}
          ในฐานข้อมูล SQLite จริง
        </p>
      </div>
    </ModalShell>
  );
}

export function PaymentModal({
  open,
  onClose,
  siteSettings,
  draft,
  summary,
  onConfirm,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [slipFile, setSlipFile] = useState(null);
  const [slipPreview, setSlipPreview] = useState("");

  if (!open || !summary) return null;

  const spaceLabel = summary.isPrivate
    ? `Private Space Zone (${summary.privatePkg.title} • ${summary.privateTier.label})`
    : summary.room?.name;

  const handleSlipSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlipFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setSlipPreview(String(ev.target?.result || ""));
    reader.readAsDataURL(file);
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      let slipUrl = "";
      if (slipFile) {
        slipUrl = await uploadFileToFirebaseStorage(slipFile, "slips");
      }
      await onConfirm(slipUrl);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell open={open} onClose={onClose} maxWidthClass="max-w-md">
      <div className="p-6 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-brown-900 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-brown-600" />
            ชำระเงินผ่าน PromptPay QR
          </h3>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="bg-white rounded-2xl border border-cream-200 p-5 text-center mb-5">
          <div className="text-xs text-brown-500 mb-1">ยอดชำระทั้งหมด</div>
          <div className="text-3xl font-bold text-brown-800 mb-4">
            {formatTHB(summary.total)}
          </div>
          <div className="w-44 h-44 mx-auto rounded-2xl bg-cream-100 border-2 border-dashed border-brown-400 flex flex-col items-center justify-center p-4">
            <QrCode className="w-24 h-24 text-brown-900" />
            <span className="text-[11px] font-semibold text-brown-600 mt-1">
              {siteSettings.studioName}
            </span>
          </div>
          <div className="text-xs text-brown-500 mt-3">
            พร้อมเพย์: {siteSettings.promptpayNumber} (
            {siteSettings.promptpayAccount})
          </div>
        </div>

        <div className="bg-cream-100 rounded-xl p-3.5 text-xs text-brown-700 space-y-1 mb-4">
          <div>
            <strong>โซน/ห้อง:</strong> {spaceLabel}
          </div>
          <div>
            <strong>วันที่:</strong> {formatThaiDate(draft.date)}
          </div>
          <div>
            <strong>เวลา:</strong> {formatHoursList(draft.selectedHours)}
          </div>
          <div>
            <strong>ผู้จอง:</strong> {draft.bandName} ({draft.phone})
          </div>
        </div>

        <div className="mb-5 p-3.5 rounded-xl bg-white border border-cream-200 space-y-2">
          <label className="block text-xs font-semibold text-brown-800">
            แนบสลิปโอนเงิน (ไม่บังคับ — อัปโหลดเข้า Firebase Storage)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleSlipSelect}
            className="text-xs text-brown-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brown-700 file:text-cream-50 hover:file:bg-brown-800"
          />
          {slipPreview && (
            <img
              src={slipPreview}
              alt="สลิปโอนเงิน"
              className="w-full h-32 object-contain rounded-xl bg-cream-50 border border-cream-200"
            />
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="px-5 py-3 rounded-full border border-cream-300 text-brown-700 text-sm font-medium hover:bg-cream-200 transition"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="flex-1 py-3 rounded-full bg-brown-700 text-cream-50 text-sm font-semibold hover:bg-brown-800 disabled:opacity-60 shadow-warm transition"
          >
            {submitting ? "กำลังบันทึก..." : "แจ้งโอนเงินและรับ E-Ticket"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function ETicketModal({
  booking,
  onClose,
  siteSettings,
  rooms,
  onCopy,
}) {
  if (!booking) return null;

  const roomLabel =
    booking.roomDisplayName ||
    (booking.roomId === "private-space"
      ? "Private Space Zone"
      : rooms.find((r) => r.id === booking.roomId)?.name || booking.roomId);

  return (
    <ModalShell open={!!booking} onClose={onClose} maxWidthClass="max-w-md">
      <div className="p-6 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-brown-600" />
            <h3 className="text-lg font-bold text-brown-900">
              E-Ticket เข้าใช้งานสตูดิโอ
            </h3>
          </div>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="bg-white rounded-2xl border-2 border-dashed border-brown-400 overflow-hidden shadow-sm">
          <div className="bg-brown-800 text-cream-50 p-4 flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] text-cream-200 uppercase tracking-wider">
                {siteSettings.studioName}
              </div>
              <div className="font-bold text-base sm:text-lg leading-snug">
                {roomLabel}
              </div>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-white/15 border border-white/20 shrink-0">
              {booking.id}
            </span>
          </div>
          <div className="p-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-brown-500">ชื่อวง / ผู้จอง</span>
              <span className="font-semibold text-brown-900">
                {booking.bandName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brown-500">วันที่</span>
              <span className="font-semibold text-brown-900">
                {formatThaiDate(booking.date)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brown-500">ช่วงเวลา</span>
              <span className="font-semibold text-brown-900">
                {formatHoursList(booking.hours)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brown-500">ยอดชำระ</span>
              <span className="font-bold text-brown-800">
                {formatTHB(booking.total)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-brown-500">สถานะ</span>
              <StatusBadge status={booking.status} />
            </div>
            {booking.note && (
              <div className="pt-2 border-t border-cream-200 text-xs text-brown-600">
                <strong>หมายเหตุ:</strong> {booking.note}
              </div>
            )}
            {booking.slipUrl && (
              <div className="pt-2 border-t border-cream-200">
                <div className="text-xs font-semibold text-brown-700 mb-1.5">
                  หลักฐานการโอนเงิน
                </div>
                <img
                  src={booking.slipUrl}
                  alt="สลิปโอนเงิน"
                  className="w-full max-h-40 object-contain rounded-xl bg-cream-50 border border-cream-200"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            onClick={() =>
              onCopy(booking.id, `คัดลอกรหัสการจอง ${booking.id} แล้ว`)
            }
            className="flex-1 py-2.5 rounded-full border border-cream-300 text-brown-800 text-sm font-medium hover:bg-cream-200 transition flex items-center justify-center gap-1.5"
          >
            <Copy className="w-4 h-4" /> คัดลอกรหัสจอง
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-brown-700 text-cream-50 text-sm font-semibold hover:bg-brown-800 transition"
          >
            ตกลง
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function NewsDetailModal({
  item,
  onClose,
  isAdmin,
  onEdit,
}) {
  if (!item) return null;
  const ytId = extractYouTubeId(item.youtubeUrl);

  return (
    <ModalShell open={!!item} onClose={onClose} maxWidthClass="max-w-2xl">
      <div className="overflow-hidden rounded-3xl">
        {item.imageUrl ? (
          <div className="relative h-56 sm:h-64 bg-brown-900">
            <img
              src={item.imageUrl}
              alt={item.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  "https://placehold.co/900x500/59331D/FDFBF7?text=HSmusic+studio+News";
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3">
              <ModalCloseButton onClick={onClose} dark />
            </div>
          </div>
        ) : (
          <div className="p-5 pb-0 flex justify-end">
            <ModalCloseButton onClick={onClose} />
          </div>
        )}

        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <NewsCategoryBadge category={item.category} />
            {item.pinned && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500 text-white">
                ปักหมุด
              </span>
            )}
            <span className="text-xs text-brown-500">
              {formatThaiDate(item.date)}
            </span>
          </div>
          <h3 className="text-xl font-bold text-brown-900 mb-3">
            {item.title}
          </h3>
          <p className="text-sm text-brown-700 leading-relaxed whitespace-pre-line mb-5">
            {item.content || item.summary}
          </p>

          {ytId && (
            <div className="mb-5">
              <div className="text-xs font-semibold text-brown-700 mb-2 flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-red-600" /> วิดีโอประกอบจาก
                YouTube
              </div>
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-cream-200">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${ytId}`}
                  title="YouTube video player"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-cream-200">
            {isAdmin ? (
              <button
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
                className="px-4 py-2 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold hover:bg-amber-200 transition flex items-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" /> แก้ไขข่าวนี้ (Admin)
              </button>
            ) : (
              <span />
            )}
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-brown-700 text-cream-50 text-sm font-semibold hover:bg-brown-800 transition"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

export function NewsEditorModal({ open, todayStr, item, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    category: item?.category || "announcement",
    date: item?.date || todayStr || "",
    title: item?.title || "",
    summary: item?.summary || "",
    content: item?.content || "",
    imageUrl: item?.imageUrl || "",
    youtubeUrl: item?.youtubeUrl || "",
    pinned: Boolean(item?.pinned),
  }));

  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFileToFirebaseStorage(file, "news");
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave(form, item?.id || null);
  };

  return (
    <ModalShell open={open} onClose={onClose} maxWidthClass="max-w-xl">
      <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-brown-900 flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-brown-600" />
            {item ? "แก้ไขข่าวสาร / กิจกรรม" : "เพิ่มข่าวสาร / กิจกรรมใหม่"}
          </h3>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              หมวดหมู่
            </label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm((p) => ({ ...p, category: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
            >
              <option value="announcement">ประกาศ</option>
              <option value="event">กิจกรรม</option>
              <option value="promo">โปรโมชั่น</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              วันที่เผยแพร่
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-brown-700 mb-1">
            หัวข้อข่าว *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="เช่น เปิดรับสมัครวงดนตรีร่วมงาน Acoustic Night"
            className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-brown-700 mb-1">
            สรุปย่อ *
          </label>
          <textarea
            rows={2}
            required
            value={form.summary}
            onChange={(e) =>
              setForm((p) => ({ ...p, summary: e.target.value }))
            }
            placeholder="ข้อความสั้นๆ ที่แสดงบนการ์ดหน้าหลัก"
            className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-brown-700 mb-1">
            เนื้อหาฉบับเต็ม
          </label>
          <textarea
            rows={3}
            value={form.content}
            onChange={(e) =>
              setForm((p) => ({ ...p, content: e.target.value }))
            }
            placeholder="รายละเอียดเพิ่มเติมทั้งหมด..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
          />
        </div>

        <div className="p-3.5 rounded-2xl bg-cream-100 border border-cream-200 space-y-2.5">
          <label className="block text-xs font-semibold text-brown-800">
            รูปภาพประกอบ (ใส่ลิงก์ URL หรืออัปโหลดไฟล์)
          </label>
          <input
            type="text"
            value={form.imageUrl}
            onChange={(e) =>
              setForm((p) => ({ ...p, imageUrl: e.target.value }))
            }
            placeholder="https://..."
            className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-white text-xs"
          />
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={handleFileUpload}
            className="text-xs text-brown-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brown-700 file:text-cream-50 hover:file:bg-brown-800"
          />
          {uploading && (
            <div className="text-[11px] text-amber-700 font-semibold">
              กำลังอัปโหลดรูปภาพ...
            </div>
          )}
          {form.imageUrl && (
            <img
              src={form.imageUrl}
              alt="Preview"
              className="w-full h-32 object-cover rounded-xl border border-cream-300"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-brown-700 mb-1">
            ลิงก์วิดีโอ YouTube (ถ้ามี)
          </label>
          <input
            type="text"
            value={form.youtubeUrl}
            onChange={(e) =>
              setForm((p) => ({ ...p, youtubeUrl: e.target.value }))
            }
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-brown-800 cursor-pointer">
          <input
            type="checkbox"
            checked={form.pinned}
            onChange={(e) =>
              setForm((p) => ({ ...p, pinned: e.target.checked }))
            }
            className="rounded text-brown-700"
          />
          ปักหมุดข่าวนี้ไว้ด้านบนสุด
        </label>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-cream-300 text-brown-700 text-sm font-medium hover:bg-cream-200"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-full bg-brown-700 text-cream-50 text-sm font-semibold hover:bg-brown-800 shadow-warm"
          >
            บันทึกข่าวสาร
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function LightboxModal({ photo, onClose }) {
  if (!photo) return null;
  return (
    <ModalShell open={!!photo} onClose={onClose} maxWidthClass="max-w-4xl">
      <div className="bg-brown-900 text-cream-50 overflow-hidden rounded-3xl">
        <div className="relative">
          <img
            src={photo.url}
            alt={photo.caption}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = photo.fallback;
            }}
            className="w-full max-h-[75vh] object-contain bg-black"
          />
          <div className="absolute top-3 right-3">
            <ModalCloseButton onClick={onClose} dark />
          </div>
        </div>
        <div className="p-4 flex items-center justify-between">
          <div className="text-sm font-semibold">{photo.caption}</div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function WalkInModal({ open, todayStr, onClose, rooms, onSubmit }) {
  const [form, setForm] = useState({
    roomId: rooms[0]?.id || "hs-studio-1",
    date: todayStr || "",
    startHour: 13,
    duration: 2,
    bandName: "",
    phone: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <ModalShell open={open} onClose={onClose} maxWidthClass="max-w-lg">
      <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-brown-900">
            เพิ่มคิวจอง Walk-in / โทรจอง
          </h3>
          <ModalCloseButton onClick={onClose} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              ห้อง / โซน
            </label>
            <select
              value={form.roomId}
              onChange={(e) =>
                setForm((p) => ({ ...p, roomId: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({formatTHB(r.pricePerHour)}/ชม.)
                </option>
              ))}
              <option value="private-space">Private Space Zone</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              วันที่
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              เวลาเริ่ม (ชม.)
            </label>
            <select
              value={form.startHour}
              onChange={(e) =>
                setForm((p) => ({ ...p, startHour: Number(e.target.value) }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
            >
              {OPERATING_HOURS.map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, "0")}:00 น.
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              จำนวนชั่วโมง
            </label>
            <input
              type="number"
              min={1}
              max={6}
              value={form.duration}
              onChange={(e) =>
                setForm((p) => ({ ...p, duration: Number(e.target.value) }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              ชื่อวง / ลูกค้า *
            </label>
            <input
              type="text"
              required
              value={form.bandName}
              onChange={(e) =>
                setForm((p) => ({ ...p, bandName: e.target.value }))
              }
              placeholder="ชื่อลูกค้า Walk-in"
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              เบอร์โทร *
            </label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, phone: e.target.value }))
              }
              placeholder="08x-xxx-xxxx"
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm"
            />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-cream-300 text-brown-700 text-sm"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-full bg-brown-700 text-cream-50 text-sm font-semibold hover:bg-brown-800"
          >
            บันทึกคิวจอง
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function SqlDumpModal({ dump, onClose, onCopy }) {
  if (!dump) return null;
  return (
    <ModalShell open={!!dump} onClose={onClose} maxWidthClass="max-w-3xl">
      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-brown-900">
            SQLite Dump (.sql)
          </h3>
          <ModalCloseButton onClick={onClose} />
        </div>
        <textarea
          readOnly
          rows={14}
          value={dump}
          className="w-full p-3.5 rounded-2xl bg-brown-900 text-cream-100 font-mono text-xs"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={() =>
              onCopy(dump, "คัดลอกสคริปต์ SQL Dump เรียบร้อยแล้ว")
            }
            className="px-5 py-2.5 rounded-full bg-brown-700 text-cream-50 text-sm font-semibold hover:bg-brown-800 flex items-center gap-1.5"
          >
            <Copy className="w-4 h-4" /> คัดลอก SQL ทั้งหมด
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
