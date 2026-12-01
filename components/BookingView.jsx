"use client";

import {
  Check,
  Clock,
  Image as ImageIcon,
  Maximize2,
  Music,
  QrCode,
  Receipt,
  Video,
  ZoomIn,
} from "lucide-react";
import { OPERATING_HOURS } from "@/lib/constants";
import {
  formatHoursList,
  formatTHB,
  formatThaiDate,
} from "@/lib/formatters";

export default function BookingView({
  todayStr,
  rooms,
  privateSpacePackages,
  addons,
  promoCodes,
  bookings,
  draft,
  setDraft,
  onSelectRoom,
  onOpenLightbox,
  onProceedPayment,
  showToast,
}) {
  const isPrivate = draft.bookingCategory === "private-space";
  const room = rooms.find((r) => r.id === draft.roomId) || rooms[0];
  const privatePkg =
    privateSpacePackages.find((p) => p.id === draft.privateTypeId) ||
    privateSpacePackages[0];
  const privateTier =
    privatePkg?.tiers.find((t) => t.id === draft.privateTierId) ||
    privatePkg?.tiers[0];

  const targetRoomId = isPrivate ? "private-space" : room?.id;
  const bookedHours = new Set();
  bookings.forEach((b) => {
    if (
      b.roomId === targetRoomId &&
      b.date === draft.date &&
      b.status !== "cancelled"
    ) {
      b.hours.forEach((h) => bookedHours.add(h));
    }
  });

  const activeRoomGallery =
    room?.gallery?.length > 0
      ? room.gallery
      : [{ url: room?.image, caption: room?.name }];
  const safeGalleryIdx = Math.min(
    draft.activeGalleryIndex || 0,
    activeRoomGallery.length - 1
  );
  const currentPhoto = activeRoomGallery[safeGalleryIdx];
  const activeAddons = addons.filter((a) => a.active);

  const hoursCount = draft.selectedHours.length;
  const roomCost = isPrivate
    ? hoursCount === privateTier?.hours
      ? privateTier.price
      : 0
    : hoursCount * (room?.pricePerHour || 0);

  const selectedAddons = [];
  let addonsCost = 0;
  Object.entries(draft.addons || {}).forEach(([id, qty]) => {
    const a = addons.find((x) => x.id === id && x.active);
    if (a && qty > 0) {
      selectedAddons.push({ ...a, qty });
      addonsCost += a.price * qty;
    }
  });

  const subtotal = roomCost + addonsCost;
  let discount = 0;
  if (draft.appliedPromo && subtotal > 0) {
    discount =
      draft.appliedPromo.type === "percent"
        ? Math.round(subtotal * (draft.appliedPromo.value / 100))
        : Math.min(subtotal, draft.appliedPromo.value);
  }
  const total = Math.max(0, subtotal - discount);

  const toggleHour = (hour) => {
    if (isPrivate) {
      const needed = privateTier.hours;
      if (draft.selectedHours.length > 0 && draft.selectedHours[0] === hour) {
        setDraft((prev) => ({ ...prev, selectedHours: [] }));
        return;
      }
      const block = [];
      for (let i = 0; i < needed; i++) {
        const h = hour + i;
        if (!OPERATING_HOURS.includes(h)) {
          showToast(
            `แพ็กเกจ ${needed} ชม. เกินเวลาเปิดทำการ (23:00 น.) กรุณาเลือกเวลาเริ่มที่เร็วขึ้น`,
            "error"
          );
          return;
        }
        if (bookedHours.has(h)) {
          showToast(
            `ช่วงเวลา ${String(h).padStart(
              2,
              "0"
            )}:00 น. มีคิวจองแล้ว ไม่สามารถจองต่อเนื่อง ${needed} ชม. ได้`,
            "error"
          );
          return;
        }
        block.push(h);
      }
      setDraft((prev) => ({ ...prev, selectedHours: block }));
      return;
    }

    if (bookedHours.has(hour)) return;
    setDraft((prev) => {
      const exists = prev.selectedHours.includes(hour);
      const next = exists
        ? prev.selectedHours.filter((h) => h !== hour)
        : [...prev.selectedHours, hour].sort((a, b) => a - b);
      return { ...prev, selectedHours: next };
    });
  };

  const updateAddonQty = (addonId, delta) => {
    setDraft((prev) => {
      const current = prev.addons[addonId] || 0;
      const nextVal = Math.max(0, Math.min(5, current + delta));
      const nextAddons = { ...prev.addons };
      if (nextVal === 0) delete nextAddons[addonId];
      else nextAddons[addonId] = nextVal;
      return { ...prev, addons: nextAddons };
    });
  };

  const applyPromoCode = () => {
    const code = (draft.promoInput || "").trim().toUpperCase();
    if (!code) {
      showToast("กรุณากรอกโค้ดส่วนลด", "error");
      return;
    }
    const promo = promoCodes.find(
      (p) => p.code.toUpperCase() === code && p.active
    );
    if (!promo) {
      showToast("ไม่พบโค้ดส่วนลดนี้ หรือโค้ดหมดอายุแล้ว", "error");
      return;
    }
    setDraft((prev) => ({ ...prev, appliedPromo: promo }));
    showToast(`ใช้โค้ดส่วนลด ${promo.code} สำเร็จ!`, "success");
  };

  return (
    <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-brown-900">
            จองห้องซ้อม & Private Space Zone
          </h1>
          <p className="text-sm text-brown-600 mt-1">
            เลือกประเภทพื้นที่ วันเวลาที่สะดวก และอุปกรณ์เสริมที่ต้องการ
          </p>
        </div>

        <div className="inline-flex p-1.5 rounded-full bg-cream-200/80 border border-cream-300 self-start md:self-auto">
          <button
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                bookingCategory: "studio",
                selectedHours: [],
              }))
            }
            className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 ${
              !isPrivate
                ? "bg-brown-700 text-cream-50 shadow-sm"
                : "text-brown-800 hover:bg-white/60"
            }`}
          >
            <Music className="w-4 h-4" /> ห้องซ้อมดนตรี (Studio 1 & 2)
          </button>
          <button
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                bookingCategory: "private-space",
                selectedHours: [],
              }))
            }
            className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 ${
              isPrivate
                ? "bg-brown-700 text-cream-50 shadow-sm"
                : "text-brown-800 hover:bg-white/60"
            }`}
          >
            <Video className="w-4 h-4" /> Private Space Zone
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          {isPrivate ? (
            <section className="bg-white rounded-2xl border border-cream-200 p-5 sm:p-6 shadow-warm">
              <h2 className="text-base font-bold text-brown-900 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-brown-700 text-cream-50 text-xs flex items-center justify-center">
                  1
                </span>
                เลือกประเภทการใช้งาน Private Space Zone (3 รูปแบบ)
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {privateSpacePackages.map((pkg) => {
                  const isSelected = draft.privateTypeId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          privateTypeId: pkg.id,
                          privateTierId: pkg.tiers[0].id,
                          selectedHours: [],
                        }))
                      }
                      className={`text-left rounded-2xl border-2 overflow-hidden transition flex flex-col ${
                        isSelected
                          ? "border-brown-700 bg-cream-100/80 shadow-sm"
                          : "border-cream-200 hover:border-brown-400 bg-cream-50/40"
                      }`}
                    >
                      <div className="relative h-28 w-full bg-brown-900 overflow-hidden">
                        <img
                          src={pkg.image}
                          alt={pkg.title}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = pkg.fallbackImage;
                          }}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-brown-900/85 via-brown-900/20 to-transparent" />
                        <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-amber-200 text-[10px] font-semibold">
                          แบบที่ {pkg.code}
                        </span>
                        {isSelected && (
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-brown-700 text-cream-50 flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between">
                        <div className="font-bold text-xs sm:text-sm text-brown-900 leading-snug">
                          {pkg.title}
                        </div>
                        <div className="text-[11px] text-brown-500 mt-1.5">
                          เริ่มต้น {formatTHB(pkg.tiers[0].price)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 pt-5 border-t border-cream-200">
                <div className="text-xs font-bold text-brown-800 mb-3 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-brown-600" />
                  เลือกแพ็กเกจช่วงเวลาสำหรับ &quot;{privatePkg.title}&quot; (3 ช่วง)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {privatePkg.tiers.map((tier, idx) => {
                    const activeTier = draft.privateTierId === tier.id;
                    return (
                      <button
                        key={tier.id}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            privateTierId: tier.id,
                            selectedHours: [],
                          }))
                        }
                        className={`p-4 rounded-2xl border-2 text-left transition ${
                          activeTier
                            ? "border-brown-700 bg-brown-800 text-cream-50 shadow-warm"
                            : "border-cream-200 bg-cream-50/70 text-brown-900 hover:border-brown-400"
                        }`}
                      >
                        <div
                          className={`flex items-center justify-between text-xs ${
                            activeTier ? "text-amber-300" : "text-brown-500"
                          } font-semibold`}
                        >
                          <span>ช่วงที่ {idx + 1}</span>
                          <span>{tier.hours} ชั่วโมง</span>
                        </div>
                        <div className="text-base font-bold mt-1">
                          {tier.label}
                        </div>
                        <div
                          className={`text-xl font-bold mt-2 ${
                            activeTier ? "text-white" : "text-brown-700"
                          }`}
                        >
                          {formatTHB(tier.price)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : (
            <section className="bg-white rounded-2xl border border-cream-200 p-5 sm:p-6 shadow-warm">
              <h2 className="text-base font-bold text-brown-900 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-brown-700 text-cream-50 text-xs flex items-center justify-center">
                  1
                </span>
                เลือกห้องซ้อมดนตรี
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {rooms.map((r) => {
                  const isSelected = draft.roomId === r.id;
                  const isClosed = r.status !== "open";
                  return (
                    <button
                      key={r.id}
                      onClick={() => onSelectRoom(r.id)}
                      className={`text-left rounded-2xl border-2 overflow-hidden transition relative flex flex-col ${
                        isSelected
                          ? "border-brown-700 bg-cream-100/70 shadow-sm"
                          : "border-cream-200 hover:border-brown-400 bg-cream-50/40"
                      } ${isClosed ? "opacity-60 cursor-not-allowed" : ""}`}
                    >
                      <div className="relative w-full h-36 bg-brown-900 overflow-hidden">
                        <img
                          src={r.image}
                          alt={r.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = r.fallbackImage;
                          }}
                          className={`w-full h-full object-cover transition duration-300 ${
                            isSelected ? "scale-105" : "hover:scale-105"
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-brown-900/75 via-brown-900/15 to-transparent" />
                        <div className="absolute top-2.5 right-2.5">
                          {isSelected ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brown-700 text-cream-50 text-[11px] font-semibold shadow">
                              <Check className="w-3.5 h-3.5" /> เลือกอยู่
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-sm text-cream-50 text-[11px]">
                              {r.capacity} คน
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-cream-50">
                          <div className="font-bold text-base leading-tight drop-shadow">
                            {r.name}
                          </div>
                          <div className="text-xs font-semibold bg-black/40 backdrop-blur-sm px-2.5 py-0.5 rounded-full">
                            {formatTHB(r.pricePerHour)}/ชม.
                          </div>
                        </div>
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between w-full">
                        <div className="text-xs text-brown-600 flex items-center justify-between gap-2">
                          <span>
                            รองรับสูงสุด <strong>{r.capacity} คน</strong> •{" "}
                            {r.sizeSqm} ตร.ม.
                          </span>
                          {isClosed ? (
                            <span className="text-red-600 font-medium">
                              ปิดปรับปรุง
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-medium">
                              ว่างให้จอง
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Room Sample Photo Gallery */}
              {room && (
                <div className="mt-5 pt-5 border-t border-cream-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-brown-600 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-brown-500" />
                      ภาพตัวอย่างบรรยากาศห้อง {room.name}
                    </div>
                    <button
                      onClick={() =>
                        onOpenLightbox({
                          url: currentPhoto.url,
                          caption: currentPhoto.caption,
                          fallback: room.fallbackImage,
                        })
                      }
                      className="text-xs text-brown-600 hover:text-brown-900 font-medium flex items-center gap-1 transition"
                    >
                      <Maximize2 className="w-3.5 h-3.5" /> ขยายภาพใหญ่
                    </button>
                  </div>

                  <div
                    className="relative rounded-2xl overflow-hidden bg-brown-900 border border-cream-200 group cursor-pointer"
                    onClick={() =>
                      onOpenLightbox({
                        url: currentPhoto.url,
                        caption: currentPhoto.caption,
                        fallback: room.fallbackImage,
                      })
                    }
                  >
                    <img
                      src={currentPhoto.url}
                      alt={currentPhoto.caption}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = room.fallbackImage;
                      }}
                      className="w-full h-56 sm:h-72 object-cover transition duration-500 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brown-900/85 via-brown-900/40 to-transparent p-4 flex items-end justify-between gap-3">
                      <div>
                        <div className="text-cream-50 font-semibold text-sm">
                          {currentPhoto.caption}
                        </div>
                        <div className="text-cream-200 text-xs mt-0.5">
                          {room.subtitle} • พื้นที่ {room.sizeSqm} ตร.ม.
                        </div>
                      </div>
                      <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full droplet-btn-dark text-cream-50 text-xs shrink-0">
                        <ZoomIn className="w-3.5 h-3.5" /> ดูภาพเต็ม
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 mt-3">
                    {activeRoomGallery.map((item, idx) => (
                      <button
                        key={item.caption + idx}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            activeGalleryIndex: idx,
                          }))
                        }
                        className={`relative rounded-xl overflow-hidden h-16 sm:h-20 border-2 transition ${
                          idx === safeGalleryIdx
                            ? "border-brown-700 ring-2 ring-brown-400/40"
                            : "border-cream-200 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={item.url}
                          alt={item.caption}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = room.fallbackImage;
                          }}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-brown-900/60 text-cream-50 text-[10px] px-1.5 py-0.5 truncate text-left">
                          มุมที่ {idx + 1}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Step 2: Select Date & Time Slots */}
          <section className="bg-white rounded-2xl border border-cream-200 p-5 sm:p-6 shadow-warm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-brown-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-brown-700 text-cream-50 text-xs flex items-center justify-center">
                  2
                </span>
                {isPrivate
                  ? `เลือกวันที่และเวลาเริ่มต้น (ระบบจะล็อกต่อเนื่อง ${privateTier.hours} ชม.)`
                  : "เลือกวันที่และช่วงเวลาซ้อม"}
              </h2>
              <input
                type="date"
                value={draft.date}
                min={todayStr || undefined}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    date: e.target.value,
                    selectedHours: [],
                  }))
                }
                className="px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50 text-sm font-medium text-brown-900 focus:outline-none focus:border-brown-600"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {OPERATING_HOURS.map((h) => {
                const isBooked = bookedHours.has(h);
                const isSelected = draft.selectedHours.includes(h);
                return (
                  <button
                    key={h}
                    onClick={() => toggleHour(h)}
                    disabled={isBooked}
                    className={`py-3 px-2 rounded-xl text-xs font-semibold border transition flex flex-col items-center justify-center ${
                      isBooked
                        ? "bg-cream-200/70 border-cream-300 text-brown-400 cursor-not-allowed line-through"
                        : isSelected
                        ? "bg-brown-700 border-brown-800 text-cream-50 shadow-sm"
                        : "bg-cream-50 border-cream-200 text-brown-800 hover:border-brown-500 hover:bg-cream-100"
                    }`}
                  >
                    <span>
                      {String(h).padStart(2, "0")}:00 -{" "}
                      {String(h + 1).padStart(2, "0")}:00
                    </span>
                    <span
                      className={`text-[10px] font-normal mt-0.5 ${
                        isSelected ? "text-amber-200" : "text-brown-400"
                      }`}
                    >
                      {isBooked
                        ? "ไม่ว่าง"
                        : isSelected
                        ? "เลือกแล้ว"
                        : "ว่าง"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Add-ons */}
          <section className="bg-white rounded-2xl border border-cream-200 p-5 sm:p-6 shadow-warm">
            <h2 className="text-base font-bold text-brown-900 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brown-700 text-cream-50 text-xs flex items-center justify-center">
                3
              </span>
              เช่าอุปกรณ์เสริม & บริการอัดเสียง (ไม่บังคับ)
            </h2>
            <div className="space-y-2.5">
              {activeAddons.map((a) => {
                const qty = draft.addons[a.id] || 0;
                return (
                  <div
                    key={a.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                      qty > 0
                        ? "border-brown-500 bg-cream-100/60"
                        : "border-cream-200 bg-cream-50/40"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-brown-900">
                        {a.name}
                      </div>
                      <div className="text-xs text-brown-500">
                        {formatTHB(a.price)} / {a.unit}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateAddonQty(a.id, -1)}
                        className="w-8 h-8 rounded-full border border-cream-300 bg-white text-brown-800 flex items-center justify-center hover:bg-cream-200"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-brown-900">
                        {qty}
                      </span>
                      <button
                        onClick={() => updateAddonQty(a.id, 1)}
                        className="w-8 h-8 rounded-full bg-brown-700 text-cream-50 flex items-center justify-center hover:bg-brown-800"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Step 4: Customer Info */}
          <section className="bg-white rounded-2xl border border-cream-200 p-5 sm:p-6 shadow-warm">
            <h2 className="text-base font-bold text-brown-900 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brown-700 text-cream-50 text-xs flex items-center justify-center">
                4
              </span>
              ข้อมูลผู้จอง
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  ชื่อวงดนตรี / ชื่อผู้จอง *
                </label>
                <input
                  type="text"
                  value={draft.bandName}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, bandName: e.target.value }))
                  }
                  placeholder="เช่น The Espresso Jazz"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:border-brown-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  เบอร์โทรศัพท์ติดต่อ *
                </label>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="08x-xxx-xxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:border-brown-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  หมายเหตุเพิ่มเติม (ถ้ามี)
                </label>
                <input
                  type="text"
                  value={draft.note}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, note: e.target.value }))
                  }
                  placeholder="เช่น ขอขาตั้งโน้ตเพิ่ม, ขอเตรียมปลั๊กพ่วง"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:border-brown-600"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Booking Summary */}
        <div className="lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-cream-200 shadow-warm-lg p-6">
            <h3 className="text-lg font-bold text-brown-900 pb-4 border-b border-cream-200 flex items-center justify-between">
              <span>สรุปรายการจอง</span>
              <Receipt className="w-5 h-5 text-brown-500" />
            </h3>

            <div className="py-4 space-y-3 text-sm border-b border-cream-200">
              {isPrivate ? (
                <>
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-brown-500 shrink-0">โซนบริการ</span>
                    <span className="font-bold text-brown-900 text-right">
                      Private Space Zone
                    </span>
                  </div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-brown-500 shrink-0">รูปแบบงาน</span>
                    <span className="font-medium text-brown-800 text-right text-xs">
                      {privatePkg.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brown-500">แพ็กเกจ</span>
                    <span className="font-semibold text-brown-900">
                      {privateTier.label}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-brown-500">ห้องซ้อม</span>
                    <span className="font-bold text-brown-900">
                      {room?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brown-500">ความจุ</span>
                    <span className="text-brown-800">
                      สูงสุด {room?.capacity} คน
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between">
                <span className="text-brown-500">วันที่ใช้งาน</span>
                <span className="font-medium text-brown-900">
                  {formatThaiDate(draft.date)}
                </span>
              </div>
              <div className="flex justify-between items-start gap-2">
                <span className="text-brown-500 shrink-0">ช่วงเวลา</span>
                <span className="font-medium text-brown-900 text-right">
                  {formatHoursList(draft.selectedHours)}
                </span>
              </div>
            </div>

            <div className="py-4 space-y-2.5 text-sm border-b border-cream-200">
              <div className="flex justify-between">
                <span className="text-brown-600">
                  {isPrivate
                    ? `ค่าแพ็กเกจ (${privateTier.label})`
                    : `ค่าห้อง (${hoursCount} ชม. × ${formatTHB(
                        room?.pricePerHour || 0
                      )})`}
                </span>
                <span className="font-medium text-brown-900">
                  {formatTHB(roomCost)}
                </span>
              </div>
              {selectedAddons.map((a) => (
                <div
                  key={a.id}
                  className="flex justify-between text-xs text-brown-600"
                >
                  <span>
                    + {a.name} (x{a.qty})
                  </span>
                  <span>{formatTHB(a.price * a.qty)}</span>
                </div>
              ))}

              <div className="pt-2">
                {draft.appliedPromo ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    <span>
                      โค้ด <strong>{draft.appliedPromo.code}</strong> (-
                      {formatTHB(discount)})
                    </span>
                    <button
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          appliedPromo: null,
                          promoInput: "",
                        }))
                      }
                      className="text-emerald-700 hover:text-red-600 font-bold"
                    >
                      ลบ
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={draft.promoInput}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          promoInput: e.target.value,
                        }))
                      }
                      placeholder="โค้ดส่วนลด (เช่น HSMUSIC10)"
                      className="flex-1 px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs focus:outline-none focus:border-brown-600"
                    />
                    <button
                      onClick={applyPromoCode}
                      className="px-3.5 py-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-brown-900 text-xs font-semibold transition"
                    >
                      ใช้โค้ด
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="py-4 flex items-center justify-between">
              <span className="font-bold text-brown-900">ยอดสุทธิ</span>
              <span className="text-2xl font-bold text-brown-800">
                {formatTHB(total)}
              </span>
            </div>

            <button
              onClick={() =>
                onProceedPayment({
                  isPrivate,
                  room,
                  privatePkg,
                  privateTier,
                  roomCost,
                  selectedAddons,
                  subtotal,
                  discount,
                  total,
                })
              }
              className="w-full py-3.5 rounded-full bg-brown-700 hover:bg-brown-800 text-cream-50 font-bold text-sm shadow-warm transition flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              ดำเนินการชำระเงิน
            </button>
            <p className="text-[11px] text-center text-brown-500 mt-3">
              ลองใช้โค้ด{" "}
              <span className="font-mono font-bold text-brown-700">
                HSMUSIC10
              </span>{" "}
              หรือ{" "}
              <span className="font-mono font-bold text-brown-700">NEWBAND</span>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
