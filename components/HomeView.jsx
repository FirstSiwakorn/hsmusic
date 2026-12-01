"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  PlayCircle,
  Plus,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { HERO_SLIDES } from "@/lib/constants";
import {
  extractYouTubeId,
  formatTHB,
  formatThaiDate,
} from "@/lib/formatters";
import { NewsCategoryBadge } from "./Badges";

export default function HomeView({
  siteSettings,
  rooms,
  privateSpacePackages,
  news,
  currentUser,
  onNavigate,
  onOpenContact,
  onOpenNewsDetail,
  onOpenNewsEditor,
}) {
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [newsFilter, setNewsFilter] = useState("all");

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const visibleNews = news
    .filter(
      (n) => n.active && (newsFilter === "all" || n.category === newsFilter)
    )
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <main className="flex-1 animate-fade-in">
      {/* Hero Section with 3-Image Sliding Background */}
      <section className="relative overflow-hidden bg-brown-900 text-cream-50 min-h-[500px] sm:min-h-[560px] flex items-center">
        <div className="absolute inset-0">
          {HERO_SLIDES.map((s, idx) => (
            <img
              key={s.label}
              src={s.url}
              alt={s.label}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = s.fallback;
              }}
              style={{
                opacity: idx === heroSlideIndex ? 1 : 0,
                transition: "opacity 0.8s ease-in-out",
              }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-brown-900/90 via-brown-900/70 to-brown-900/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-brown-900/80 via-transparent to-brown-900/25" />
        </div>

        <button
          onClick={() =>
            setHeroSlideIndex(
              (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
            )
          }
          aria-label="ภาพก่อนหน้า"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full droplet-btn-dark text-white items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() =>
            setHeroSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
          }
          aria-label="ภาพถัดไป"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full droplet-btn-dark text-white items-center justify-center"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full droplet-btn-dark text-amber-200 text-xs font-semibold mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {siteSettings.openHours}
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight text-white drop-shadow">
              {siteSettings.heroTitle}
              <br />
              <span className="text-amber-300">{siteSettings.studioName}</span>
            </h1>
            <p className="text-sm sm:text-base text-cream-100/90 mt-4 leading-relaxed max-w-xl">
              {siteSettings.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-7">
              <button
                onClick={() => onNavigate("booking")}
                className="px-6 py-3.5 rounded-full droplet-btn-dark-active text-white font-bold text-sm flex items-center gap-2"
              >
                <CalendarCheck className="w-4 h-4" /> จองห้องซ้อมเลย
              </button>
              <button
                onClick={() => onNavigate("booking", null, "private-space")}
                className="px-5 py-3.5 rounded-full droplet-btn-dark text-cream-50 font-semibold text-sm flex items-center gap-2"
              >
                <Video className="w-4 h-4 text-amber-300" /> จอง Private Space
              </button>
              <button
                onClick={onOpenContact}
                className="px-5 py-3.5 rounded-full droplet-btn-dark text-cream-50 font-semibold text-sm flex items-center gap-2"
              >
                <MapPin className="w-4 h-4 text-amber-300" /> ข้อมูลติดต่อ & แผนที่
              </button>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.label}
                  onClick={() => setHeroSlideIndex(idx)}
                  aria-label={`สไลด์ ${idx + 1}`}
                  className={`${
                    idx === heroSlideIndex
                      ? "h-2 w-7 rounded-full bg-amber-300"
                      : "h-2 w-2 rounded-full bg-white/45 hover:bg-white/75"
                  } transition-all duration-300`}
                />
              ))}
            </div>
            <div className="text-xs text-cream-200/90 bg-black/35 backdrop-blur-sm px-3 py-1 rounded-full border border-white/15">
              {HERO_SLIDES[heroSlideIndex].label}
            </div>
          </div>
        </div>
      </section>

      {/* News & Activities Section */}
      <section
        id="news-section"
        className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-brown-500 mb-1">
              NEWS & ACTIVITIES
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-brown-900">
              ข่าวสาร กิจกรรม และโปรโมชั่น
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: "ทั้งหมด" },
              { id: "announcement", label: "ประกาศ" },
              { id: "event", label: "กิจกรรม" },
              { id: "promo", label: "โปรโมชั่น" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setNewsFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                  newsFilter === tab.id
                    ? "bg-brown-700 text-cream-50 shadow-sm"
                    : "bg-cream-200/80 text-brown-800 hover:bg-cream-300/70"
                }`}
              >
                {tab.label}
              </button>
            ))}
            {currentUser?.role === "admin" && (
              <button
                onClick={() => onOpenNewsEditor(null)}
                className="px-4 py-1.5 rounded-full text-xs font-semibold bg-amber-400 text-brown-900 hover:bg-amber-300 flex items-center gap-1 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> เพิ่มข่าว (Admin)
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleNews.length === 0 ? (
            <div className="md:col-span-3 text-center py-12 bg-white rounded-2xl border border-cream-200 text-brown-500 text-sm">
              ยังไม่มีข่าวสารในหมวดหมู่นี้
            </div>
          ) : (
            visibleNews.map((item) => {
              const hasYt = !!extractYouTubeId(item.youtubeUrl);
              return (
                <article
                  key={item.id}
                  onClick={() => onOpenNewsDetail(item.id)}
                  className="bg-white rounded-3xl border border-cream-200 overflow-hidden shadow-warm hover:shadow-warm-lg transition cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-44 bg-brown-900 overflow-hidden">
                      <img
                        src={
                          item.imageUrl ||
                          "https://placehold.co/800x500/59331D/FDFBF7?text=HSmusic+studio"
                        }
                        alt={item.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            "https://placehold.co/800x500/59331D/FDFBF7?text=HSmusic+studio";
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <NewsCategoryBadge category={item.category} />
                        {item.pinned && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow">
                            แนะนำ
                          </span>
                        )}
                      </div>
                      {hasYt && (
                        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-red-600/95 text-white text-[11px] font-semibold flex items-center gap-1 shadow">
                          <PlayCircle className="w-3.5 h-3.5" /> วิดีโอ YouTube
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <div className="text-[11px] text-brown-400 mb-1.5">
                        {formatThaiDate(item.date)}
                      </div>
                      <h3 className="font-bold text-base text-brown-900 leading-snug group-hover:text-brown-600 transition line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-brown-600 mt-2 leading-relaxed line-clamp-3">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-4 pt-2 flex items-center justify-between text-xs font-semibold text-brown-700">
                    <span>อ่านรายละเอียดเพิ่มเติม</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Studio Rooms Showcase */}
      <section
        id="rooms-section"
        className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="text-xs font-bold uppercase tracking-wider text-brown-500 mb-1">
            REHEARSAL ROOMS
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-brown-900">
            ห้องซ้อมดนตรี 2 ขนาด ตอบโจทย์ทุกวง
          </h2>
          <p className="text-sm text-brown-600 mt-2">
            คัดสรรเครื่องดนตรีและระบบเสียงคุณภาพ พร้อมพื้นที่ซ้อมที่ออกแบบอะคูสติกอย่างพิถีพิถัน
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-3xl border border-cream-200 overflow-hidden shadow-warm hover:shadow-warm-lg transition flex flex-col justify-between"
            >
              <div>
                <div className="relative h-60 sm:h-64 bg-brown-900 overflow-hidden group">
                  <img
                    src={room.image}
                    alt={room.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = room.fallbackImage;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brown-900/80 via-brown-900/20 to-transparent" />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full droplet-btn-dark text-amber-200 text-xs font-semibold">
                      {room.badge}
                    </span>
                    {room.status !== "open" && (
                      <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-semibold">
                        ปิดปรับปรุง
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <h3 className="text-2xl font-bold">{room.name}</h3>
                      <p className="text-xs text-cream-200">{room.subtitle}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-brown-900 text-xs font-bold">
                        <Users className="w-3.5 h-3.5" /> รองรับ {room.capacity} คน
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <p className="text-sm text-brown-600 leading-relaxed mb-4">
                    {room.description}
                  </p>
                  <div className="text-xs font-bold text-brown-800 uppercase tracking-wider mb-2.5">
                    อุปกรณ์มาตรฐานภายในห้อง ({room.sizeSqm} ตร.ม.)
                  </div>
                  <ul className="space-y-1.5 text-xs text-brown-700 mb-5">
                    {room.equipment.map((eq) => (
                      <li key={eq} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-brown-500 shrink-0 mt-0.5" />
                        <span>{eq}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-6 pb-6">
                <div className="pt-5 border-t border-cream-200 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-brown-500">อัตราค่าบริการ</div>
                    <div className="text-2xl font-bold text-brown-900">
                      {formatTHB(room.pricePerHour)}{" "}
                      <span className="text-sm font-normal text-brown-500">
                        / ชั่วโมง
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigate("booking", room.id)}
                    disabled={room.status !== "open"}
                    className={`px-6 py-3 rounded-full font-semibold text-sm transition flex items-center gap-2 ${
                      room.status === "open"
                        ? "bg-brown-700 text-cream-50 hover:bg-brown-800 shadow-warm"
                        : "bg-cream-200 text-brown-400 cursor-not-allowed"
                    }`}
                  >
                    <span>
                      {room.status === "open" ? "จองห้องนี้" : "ไม่พร้อมใช้งาน"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Private Space Zone Showcase */}
      <section
        id="private-space-section"
        className="pb-14 sm:pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-gradient-to-br from-brown-900 via-brown-800 to-brown-900 rounded-3xl p-6 sm:p-10 text-cream-50 shadow-warm-lg border border-brown-700">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                PRIVATE SPACE ZONE
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                โซนพื้นที่ส่วนตัว (Private Space Zone)
              </h2>
              <p className="text-sm text-cream-200/85 mt-1.5">
                แบ่งบริการเป็น 3 รูปแบบ พร้อมแพ็กเกจช่วงเวลา 1 ชม., 4 ชม. และ 6 ชม. สำหรับงานถ่ายทำและกิจกรรมส่วนตัว
              </p>
            </div>
            <button
              onClick={() => onNavigate("booking", null, "private-space")}
              className="px-5 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-brown-900 font-bold text-sm shadow-warm transition flex items-center gap-2 self-start md:self-auto shrink-0"
            >
              <Video className="w-4 h-4" />
              จอง Private Space Zone
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {privateSpacePackages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 overflow-hidden flex flex-col justify-between hover:border-amber-300/50 transition group"
              >
                <div>
                  <div className="relative h-44 bg-brown-900 overflow-hidden">
                    <img
                      src={pkg.image}
                      alt={pkg.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = pkg.fallbackImage;
                      }}
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brown-900/90 via-brown-900/30 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 rounded-full droplet-btn-dark text-xs font-semibold text-amber-200">
                        แบบที่ {pkg.code} • {pkg.badge}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-4 right-4">
                      <h3 className="text-lg font-bold text-white leading-snug">
                        {pkg.title}
                      </h3>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-cream-200/85 leading-relaxed mb-4">
                      {pkg.description}
                    </p>
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        แพ็กเกจช่วงเวลา (3 ช่วง)
                      </div>
                      {pkg.tiers.map((t, i) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-black/25 border border-white/10 text-xs"
                        >
                          <span className="text-cream-100 font-medium">
                            {i + 1}. {t.label}
                          </span>
                          <span className="font-bold text-amber-300 text-sm">
                            {formatTHB(t.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <button
                    onClick={() =>
                      onNavigate("booking", pkg.id, "private-space")
                    }
                    className="w-full py-2.5 rounded-full droplet-btn-dark-active text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-1.5"
                  >
                    <span>เลือกจองรูปแบบนี้</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
