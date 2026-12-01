"use client";

import { useState } from "react";
import {
  CalendarClock,
  Database,
  Download,
  Eye,
  EyeOff,
  LayoutDashboard,
  Newspaper,
  Pencil,
  Pin,
  Play,
  Plus,
  Search,
  Sliders,
  Tag,
  Ticket,
  Trash2,
  UserPlus,
} from "lucide-react";
import { SQL_PRESETS } from "@/lib/constants";
import {
  formatHoursList,
  formatTHB,
  formatThaiDate,
} from "@/lib/formatters";
import { NewsCategoryBadge, StatusBadge } from "./Badges";

export default function AdminDashboard({
  todayStr,
  siteSettings,
  contactLinks,
  rooms,
  privateSpacePackages,
  bookings,
  news,
  promoCodes,
  users,
  onOpenWalkIn,
  onOpenNewsEditor,
  onOpenTicket,
  onUpdateBookingStatus,
  onToggleRoomStatus,
  onSaveRoomDetails,
  onUpdatePrivateTierPrice,
  onSaveSiteSettings,
  onToggleNewsPin,
  onToggleNewsActive,
  onDeleteNews,
  onTogglePromo,
  onAddPromo,
  onExecuteSql,
  onOpenSqlDump,
  sqlState,
  setSqlState,
}) {
  const [adminTab, setAdminTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");

  // Local editable room forms state
  const [roomDrafts, setRoomDrafts] = useState(() =>
    Object.fromEntries(rooms.map((r) => [r.id, { ...r }]))
  );
  const [tierPrices, setTierPrices] = useState(() => {
    const map = {};
    privateSpacePackages.forEach((p) =>
      p.tiers.forEach((t) => {
        map[t.id] = t.price;
      })
    );
    return map;
  });

  // Site settings draft
  const [settingsForm, setSettingsForm] = useState({
    ...siteSettings,
    ...contactLinks,
  });

  // New promo draft
  const [newPromo, setNewPromo] = useState({
    code: "",
    type: "percent",
    value: "",
    description: "",
  });

  const totalRevenue = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((s, b) => s + (b.total || 0), 0);
  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const todayBookings = bookings.filter(
    (b) => b.date === todayStr && b.status !== "cancelled"
  );

  const getRoomLabel = (b) => {
    if (b.roomDisplayName) return b.roomDisplayName;
    if (b.roomId === "private-space") return "Private Space Zone";
    const found = rooms.find((r) => r.id === b.roomId);
    return found ? found.name : b.roomId;
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    if (roomFilter !== "all" && b.roomId !== roomFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${b.id} ${b.bandName} ${b.phone} ${b.userName} ${getRoomLabel(
        b
      )}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const menuItems = [
    { id: "overview", label: "ภาพรวมระบบ", Icon: LayoutDashboard },
    {
      id: "bookings",
      label: "รายการจองสมาชิก",
      Icon: CalendarClock,
      badge: pendingCount,
    },
    { id: "rooms", label: "จัดการห้อง & ข้อมูลเว็บ", Icon: Sliders },
    { id: "news", label: "ข่าวสาร & กิจกรรม", Icon: Newspaper },
    { id: "promos", label: "โค้ดส่วนลด", Icon: Tag },
    { id: "sql", label: "SQL ฐานข้อมูล", Icon: Database },
  ];

  const handlePromoSubmit = async (e) => {
    e.preventDefault();
    const ok = await onAddPromo(newPromo);
    if (ok) {
      setNewPromo({ code: "", type: "percent", value: "", description: "" });
    }
  };

  return (
    <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-1">
            ADMIN MANAGEMENT CONSOLE (SQLite)
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-brown-900">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {menuItems.map(({ id, label, Icon, badge }) => (
            <button
              key={id}
              onClick={() => setAdminTab(id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                adminTab === id
                  ? "bg-brown-800 text-cream-50 shadow-warm"
                  : "bg-white border border-cream-200 text-brown-800 hover:bg-cream-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
              {badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-brown-900 text-[10px] font-bold leading-none">
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {adminTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-cream-200 p-5 shadow-warm">
              <div className="text-xs text-brown-500 font-medium">
                รายได้รวมทั้งหมด
              </div>
              <div className="text-2xl font-bold text-brown-900 mt-1">
                {formatTHB(totalRevenue)}
              </div>
              <div className="text-[11px] text-emerald-700 mt-1">
                ไม่รวมรายการยกเลิก
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-cream-200 p-5 shadow-warm">
              <div className="text-xs text-brown-500 font-medium">
                คิวจองวันนี้
              </div>
              <div className="text-2xl font-bold text-brown-900 mt-1">
                {todayBookings.length} คิว
              </div>
              <div className="text-[11px] text-brown-500 mt-1">
                {formatThaiDate(todayStr)}
              </div>
            </div>
            <div className="bg-amber-50/50 rounded-2xl border border-amber-200 p-5 shadow-warm">
              <div className="text-xs text-amber-800 font-medium">
                รอตรวจสอบสลิป
              </div>
              <div className="text-2xl font-bold text-amber-900 mt-1">
                {pendingCount} รายการ
              </div>
              <button
                onClick={() => {
                  setAdminTab("bookings");
                  setStatusFilter("pending");
                }}
                className="text-[11px] font-semibold text-amber-700 underline mt-1"
              >
                ดูรายการรออนุมัติ →
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-cream-200 p-5 shadow-warm">
              <div className="text-xs text-brown-500 font-medium">
                สมาชิกในระบบ (SQLite)
              </div>
              <div className="text-2xl font-bold text-brown-900 mt-1">
                {users.length} บัญชี
              </div>
              <button
                onClick={() => {
                  setAdminTab("sql");
                  onExecuteSql("SELECT * FROM users;");
                }}
                className="text-[11px] font-semibold text-brown-600 underline mt-1"
              >
                ดูตาราง users →
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-cream-200 p-5 shadow-warm flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-brown-900">
                คำสั่งด่วนสำหรับผู้ดูแลระบบ
              </h3>
              <p className="text-xs text-brown-500">
                บันทึกคิวจองหน้าร้าน เพิ่มข่าวสาร หรือส่งออกฐานข้อมูล SQLite
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={onOpenWalkIn}
                className="px-4 py-2 rounded-full bg-brown-700 hover:bg-brown-800 text-cream-50 text-xs font-semibold flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" /> เพิ่มคิว Walk-in
              </button>
              <button
                onClick={() => onOpenNewsEditor(null)}
                className="px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-brown-900 text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> เพิ่มข่าวสาร / วิดีโอ
              </button>
              <button
                onClick={onOpenSqlDump}
                className="px-4 py-2 rounded-full border border-cream-300 hover:bg-cream-100 text-brown-800 text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Export SQL Dump
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-cream-200 p-6 shadow-warm">
            <h3 className="font-bold text-base text-brown-900 mb-4">
              ตารางคิววันนี้ ({formatThaiDate(todayStr)})
            </h3>
            {todayBookings.length === 0 ? (
              <p className="text-sm text-brown-500 py-4">
                ยังไม่มีคิวจองสำหรับวันนี้
              </p>
            ) : (
              <div className="space-y-3">
                {todayBookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-cream-50 border border-cream-200"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brown-700">
                          {b.id}
                        </span>
                        <StatusBadge status={b.status} />
                      </div>
                      <div className="font-bold text-sm text-brown-900 mt-1">
                        {getRoomLabel(b)} • {b.bandName}
                      </div>
                      <div className="text-xs text-brown-600">
                        เวลา {formatHoursList(b.hours)} • โทร {b.phone}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-brown-900 text-sm mr-2">
                        {formatTHB(b.total)}
                      </span>
                      <select
                        value={b.status}
                        onChange={(e) =>
                          onUpdateBookingStatus(b.id, e.target.value)
                        }
                        className="px-3 py-1.5 rounded-xl border border-cream-300 bg-white text-xs font-semibold text-brown-800"
                      >
                        <option value="pending">รอตรวจสอบสลิป</option>
                        <option value="confirmed">ยืนยันแล้ว</option>
                        <option value="completed">เข้าใช้งานแล้ว</option>
                        <option value="cancelled">ยกเลิก</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BOOKINGS */}
      {adminTab === "bookings" && (
        <div className="bg-white rounded-2xl border border-cream-200 p-6 shadow-warm space-y-5">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-brown-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหารหัสจอง, ชื่อวง, เบอร์โทร..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:border-brown-600"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-cream-300 bg-white text-xs font-semibold"
              >
                <option value="all">ทุกสถานะ</option>
                <option value="pending">รอตรวจสอบสลิป</option>
                <option value="confirmed">ยืนยันแล้ว</option>
                <option value="completed">เข้าใช้งานแล้ว</option>
                <option value="cancelled">ยกเลิก</option>
              </select>
              <select
                value={roomFilter}
                onChange={(e) => setRoomFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-cream-300 bg-white text-xs font-semibold"
              >
                <option value="all">ทุกห้อง / โซน</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
                <option value="private-space">Private Space Zone</option>
              </select>
              <button
                onClick={onOpenWalkIn}
                className="px-4 py-2 rounded-xl bg-brown-700 text-cream-50 text-xs font-semibold hover:bg-brown-800 flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" /> + Walk-in
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-cream-200 text-brown-500 uppercase">
                  <th className="py-3 px-2">รหัสจอง</th>
                  <th className="py-3 px-2">ลูกค้า / วง</th>
                  <th className="py-3 px-2">ห้อง / โซน</th>
                  <th className="py-3 px-2">วันที่ & เวลา</th>
                  <th className="py-3 px-2">ยอดสุทธิ</th>
                  <th className="py-3 px-2">สถานะ</th>
                  <th className="py-3 px-2 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-8 text-brown-500 text-sm"
                    >
                      ไม่พบรายการจองที่ตรงกับเงื่อนไข
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-cream-50/70">
                      <td className="py-3 px-2 font-mono font-bold text-brown-800">
                        {b.id}
                      </td>
                      <td className="py-3 px-2">
                        <div className="font-semibold text-brown-900">
                          {b.bandName}
                        </div>
                        <div className="text-brown-500">{b.phone}</div>
                      </td>
                      <td className="py-3 px-2 font-medium text-brown-800">
                        {getRoomLabel(b)}
                      </td>
                      <td className="py-3 px-2">
                        <div>{formatThaiDate(b.date)}</div>
                        <div className="text-brown-500">
                          {formatHoursList(b.hours)}
                        </div>
                      </td>
                      <td className="py-3 px-2 font-bold text-brown-900">
                        {formatTHB(b.total)}
                      </td>
                      <td className="py-3 px-2">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="py-3 px-2 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <select
                            value={b.status}
                            onChange={(e) =>
                              onUpdateBookingStatus(b.id, e.target.value)
                            }
                            className="px-2.5 py-1 rounded-lg border border-cream-300 bg-white text-xs font-medium"
                          >
                            <option value="pending">รอตรวจสอบ</option>
                            <option value="confirmed">ยืนยันแล้ว</option>
                            <option value="completed">เข้าใช้งานแล้ว</option>
                            <option value="cancelled">ยกเลิก</option>
                          </select>
                          <button
                            onClick={() => onOpenTicket(b)}
                            title="ดู E-Ticket"
                            className="p-1.5 rounded-lg bg-cream-200 text-brown-800 hover:bg-cream-300"
                          >
                            <Ticket className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ROOMS, PRIVATE SPACE & SITE SETTINGS */}
      {adminTab === "rooms" && (
        <div className="space-y-6">
          {/* Rooms Editor */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {rooms.map((r) => {
              const d = roomDrafts[r.id] || r;
              return (
                <form
                  key={r.id}
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSaveRoomDetails(r.id, d);
                  }}
                  className="bg-white rounded-2xl border border-cream-200 p-6 shadow-warm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg text-brown-900">
                      {r.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onToggleRoomStatus(r.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        r.status === "open"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {r.status === "open"
                        ? "เปิดใช้งาน (คลิกเพื่อปิดปรับปรุง)"
                        : "ปิดปรับปรุง (คลิกเพื่อเปิด)"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-brown-700 mb-1">
                        ชื่อห้อง
                      </label>
                      <input
                        type="text"
                        value={d.name}
                        onChange={(e) =>
                          setRoomDrafts((prev) => ({
                            ...prev,
                            [r.id]: { ...d, name: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-cream-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brown-700 mb-1">
                        ราคา/ชม. (บาท)
                      </label>
                      <input
                        type="number"
                        value={d.pricePerHour}
                        onChange={(e) =>
                          setRoomDrafts((prev) => ({
                            ...prev,
                            [r.id]: {
                              ...d,
                              pricePerHour: Number(e.target.value),
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-cream-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brown-700 mb-1">
                        ความจุ (คน)
                      </label>
                      <input
                        type="number"
                        value={d.capacity}
                        onChange={(e) =>
                          setRoomDrafts((prev) => ({
                            ...prev,
                            [r.id]: { ...d, capacity: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-cream-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brown-700 mb-1">
                        พื้นที่ (ตร.ม.)
                      </label>
                      <input
                        type="number"
                        value={d.sizeSqm}
                        onChange={(e) =>
                          setRoomDrafts((prev) => ({
                            ...prev,
                            [r.id]: { ...d, sizeSqm: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-cream-300 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brown-700 mb-1">
                      คำโปรยสั้น (Subtitle)
                    </label>
                    <input
                      type="text"
                      value={d.subtitle}
                      onChange={(e) =>
                        setRoomDrafts((prev) => ({
                          ...prev,
                          [r.id]: { ...d, subtitle: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-cream-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brown-700 mb-1">
                      URL รูปภาพหลัก
                    </label>
                    <input
                      type="text"
                      value={d.image}
                      onChange={(e) =>
                        setRoomDrafts((prev) => ({
                          ...prev,
                          [r.id]: { ...d, image: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-cream-300 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brown-700 mb-1">
                      รายละเอียดห้อง
                    </label>
                    <textarea
                      rows={2}
                      value={d.description}
                      onChange={(e) =>
                        setRoomDrafts((prev) => ({
                          ...prev,
                          [r.id]: { ...d, description: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-cream-300 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-full bg-brown-700 hover:bg-brown-800 text-cream-50 text-xs font-semibold"
                  >
                    บันทึกข้อมูล {r.name}
                  </button>
                </form>
              );
            })}
          </div>

          {/* Private Space Tier Prices */}
          <div className="bg-white rounded-2xl border border-cream-200 p-6 shadow-warm">
            <h3 className="font-bold text-base text-brown-900 mb-4">
              ปรับราคาแพ็กเกจ Private Space Zone
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {privateSpacePackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-3"
                >
                  <div className="font-bold text-xs text-brown-900">
                    {pkg.code} {pkg.title}
                  </div>
                  {pkg.tiers.map((tier) => (
                    <div
                      key={tier.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-brown-700">{tier.label}</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={tierPrices[tier.id] ?? tier.price}
                          onChange={(e) =>
                            setTierPrices((prev) => ({
                              ...prev,
                              [tier.id]: e.target.value,
                            }))
                          }
                          className="w-24 px-2.5 py-1 rounded-lg border border-cream-300 bg-white text-right font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePrivateTierPrice(
                              tier.id,
                              tierPrices[tier.id]
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-brown-700 text-cream-50 font-semibold hover:bg-brown-800"
                        >
                          บันทึก
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Site Settings & Contact Links */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveSiteSettings(settingsForm);
            }}
            className="bg-white rounded-2xl border border-cream-200 p-6 shadow-warm space-y-4"
          >
            <h3 className="font-bold text-base text-brown-900">
              ตั้งค่าข้อมูลเว็บไซต์ PromptPay และช่องทางติดต่อ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  ชื่อสตูดิโอ
                </label>
                <input
                  type="text"
                  value={settingsForm.studioName}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, studioName: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  เวลาเปิดให้บริการ
                </label>
                <input
                  type="text"
                  value={settingsForm.openHours}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, openHours: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  หัวข้อ Hero
                </label>
                <input
                  type="text"
                  value={settingsForm.heroTitle}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, heroTitle: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  คำอธิบาย Hero
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.heroSubtitle}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      heroSubtitle: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  หมายเลขพร้อมเพย์
                </label>
                <input
                  type="text"
                  value={settingsForm.promptpayNumber}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      promptpayNumber: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  ชื่อบัญชีพร้อมเพย์
                </label>
                <input
                  type="text"
                  value={settingsForm.promptpayAccount}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      promptpayAccount: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  Facebook URL
                </label>
                <input
                  type="text"
                  value={settingsForm.facebook}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, facebook: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  Instagram URL
                </label>
                <input
                  type="text"
                  value={settingsForm.instagram}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, instagram: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  TikTok URL
                </label>
                <input
                  type="text"
                  value={settingsForm.tiktok}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, tiktok: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  YouTube URL
                </label>
                <input
                  type="text"
                  value={settingsForm.youtube}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, youtube: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  Google Maps URL
                </label>
                <input
                  type="text"
                  value={settingsForm.maps}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, maps: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-xs"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-brown-700 hover:bg-brown-800 text-cream-50 text-sm font-semibold shadow-warm"
            >
              บันทึกการตั้งค่าเว็บไซต์
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: NEWS & ACTIVITIES */}
      {adminTab === "news" && (
        <div className="bg-white rounded-2xl border border-cream-200 p-6 shadow-warm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-brown-900">
                จัดการข่าวสาร กิจกรรม และโปรโมชั่น
              </h3>
              <p className="text-xs text-brown-500">
                รองรับรูปภาพประกอบและวิดีโอ YouTube
              </p>
            </div>
            <button
              onClick={() => onOpenNewsEditor(null)}
              className="px-4 py-2 rounded-full bg-brown-700 hover:bg-brown-800 text-cream-50 text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> เพิ่มข่าวสารใหม่
            </button>
          </div>

          <div className="space-y-3">
            {news.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  n.active
                    ? "bg-cream-50 border-cream-200"
                    : "bg-cream-100/50 border-cream-200 opacity-60"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <NewsCategoryBadge category={n.category} />
                    {n.pinned && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                        ปักหมุด
                      </span>
                    )}
                    <span className="text-xs text-brown-400">
                      {formatThaiDate(n.date)}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-brown-900">
                    {n.title}
                  </div>
                  <div className="text-xs text-brown-600 line-clamp-1">
                    {n.summary}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onToggleNewsPin(n.id)}
                    title="ปักหมุด"
                    className={`p-2 rounded-xl border text-xs ${
                      n.pinned
                        ? "bg-amber-100 border-amber-300 text-amber-800"
                        : "bg-white border-cream-300 text-brown-600"
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onToggleNewsActive(n.id)}
                    title={n.active ? "ซ่อนข่าว" : "แสดงข่าว"}
                    className="p-2 rounded-xl border border-cream-300 bg-white text-brown-700 hover:bg-cream-100"
                  >
                    {n.active ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => onOpenNewsEditor(n)}
                    title="แก้ไข"
                    className="p-2 rounded-xl border border-cream-300 bg-white text-brown-700 hover:bg-cream-100"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteNews(n.id)}
                    title="ลบ"
                    className="p-2 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PROMO CODES */}
      {adminTab === "promos" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handlePromoSubmit}
            className="bg-white rounded-2xl border border-cream-200 p-6 shadow-warm space-y-4 h-fit"
          >
            <h3 className="font-bold text-base text-brown-900">
              สร้างโค้ดส่วนลดใหม่
            </h3>
            <div>
              <label className="block text-xs font-semibold text-brown-700 mb-1">
                รหัสโค้ด *
              </label>
              <input
                type="text"
                required
                value={newPromo.code}
                onChange={(e) =>
                  setNewPromo((p) => ({
                    ...p,
                    code: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="เช่น SUMMER20"
                className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  ประเภท
                </label>
                <select
                  value={newPromo.type}
                  onChange={(e) =>
                    setNewPromo((p) => ({ ...p, type: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-cream-300 text-sm"
                >
                  <option value="percent">เปอร์เซ็นต์ (%)</option>
                  <option value="fixed">ลดคงที่ (บาท)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown-700 mb-1">
                  มูลค่า *
                </label>
                <input
                  type="number"
                  required
                  value={newPromo.value}
                  onChange={(e) =>
                    setNewPromo((p) => ({ ...p, value: e.target.value }))
                  }
                  placeholder="10"
                  className="w-full px-3 py-2 rounded-xl border border-cream-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown-700 mb-1">
                คำอธิบาย
              </label>
              <input
                type="text"
                value={newPromo.description}
                onChange={(e) =>
                  setNewPromo((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="รายละเอียดส่วนลด"
                className="w-full px-3.5 py-2 rounded-xl border border-cream-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-brown-700 hover:bg-brown-800 text-cream-50 text-sm font-semibold"
            >
              + สร้างโค้ดส่วนลด
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-cream-200 p-6 shadow-warm space-y-3">
            <h3 className="font-bold text-base text-brown-900 mb-2">
              โค้ดส่วนลดทั้งหมด ({promoCodes.length})
            </h3>
            {promoCodes.map((p) => (
              <div
                key={p.code}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-cream-50 border border-cream-200"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-brown-900 bg-white px-3 py-0.5 rounded-lg border border-cream-300">
                      {p.code}
                    </span>
                    <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                      {p.type === "percent"
                        ? `ลด ${p.value}%`
                        : `ลด ${formatTHB(p.value)}`}
                    </span>
                  </div>
                  <div className="text-xs text-brown-600 mt-1">
                    {p.description}
                  </div>
                </div>
                <button
                  onClick={() => onTogglePromo(p.code)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                    p.active
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-cream-200 text-brown-500"
                  }`}
                >
                  {p.active ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: REAL SQLITE CONSOLE */}
      {adminTab === "sql" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-cream-200 p-6 shadow-warm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-base text-brown-900 flex items-center gap-2">
                  <Database className="w-4 h-4 text-brown-600" />
                  SQLite Live Query Console (data/hsmusic.db)
                </h3>
                <p className="text-xs text-brown-500">
                  รันคำสั่ง SQL จริงกับฐานข้อมูล SQLite ของระบบ (รองรับ SELECT,
                  INSERT, UPDATE, DELETE, SHOW TABLES, DESCRIBE)
                </p>
              </div>
              <button
                onClick={onOpenSqlDump}
                className="px-4 py-2 rounded-full bg-cream-200 hover:bg-cream-300 text-brown-900 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Download className="w-3.5 h-3.5" /> Export .sql Dump
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {SQL_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => {
                    setSqlState((s) => ({ ...s, query: preset.sql }));
                    onExecuteSql(preset.sql);
                  }}
                  className="px-3 py-1.5 rounded-full bg-cream-100 hover:bg-cream-200 border border-cream-300 text-xs font-medium text-brown-800 transition"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              value={sqlState.query}
              onChange={(e) =>
                setSqlState((s) => ({ ...s, query: e.target.value }))
              }
              className="w-full p-4 rounded-2xl bg-brown-900 text-amber-200 font-mono text-xs focus:outline-none"
            />

            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-brown-500">
                ตารางที่มี: users, rooms, private_space_packages,
                private_space_tiers, bookings, addons, promo_codes, news,
                site_settings
              </div>
              <button
                onClick={() => onExecuteSql(sqlState.query)}
                className="px-5 py-2.5 rounded-full bg-brown-700 hover:bg-brown-800 text-cream-50 text-xs font-bold flex items-center gap-1.5 shadow-warm shrink-0"
              >
                <Play className="w-3.5 h-3.5" /> Run SQL
              </button>
            </div>

            {sqlState.error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {sqlState.error}
              </div>
            )}

            {sqlState.result && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-emerald-700">
                  {sqlState.result.message}
                </div>
                <div className="overflow-x-auto border border-cream-200 rounded-2xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-cream-100 text-brown-800">
                      <tr>
                        {sqlState.result.columns.map((col) => (
                          <th key={col} className="py-2.5 px-3 font-mono">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-100">
                      {sqlState.result.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={sqlState.result.columns.length}
                            className="py-6 text-center text-brown-500"
                          >
                            ไม่พบข้อมูล (0 rows)
                          </td>
                        </tr>
                      ) : (
                        sqlState.result.rows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-cream-50">
                            {sqlState.result.columns.map((col) => (
                              <td
                                key={col}
                                className="py-2 px-3 font-mono text-[11px] text-brown-800 max-w-xs truncate"
                              >
                                {String(row[col] ?? "")}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
