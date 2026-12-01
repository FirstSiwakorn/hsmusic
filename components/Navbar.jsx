"use client";

import { useState } from "react";
import { LogIn, LogOut, MapPin, Menu, Music, Shield, X } from "lucide-react";

export default function Navbar({
  siteSettings,
  currentView,
  currentUser,
  onNavigate,
  onScrollToSection,
  onOpenContact,
  onOpenAdminQuickAccess,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view, roomId = null, category = null) => {
    setMobileMenuOpen(false);
    onNavigate(view, roomId, category);
  };

  return (
    <header className="sticky top-0 z-40 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          onClick={() => handleNav("home")}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brown-700 to-brown-900 text-cream-50 flex items-center justify-center shadow-warm group-hover:scale-105 transition">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base sm:text-lg text-brown-900 leading-none">
              {siteSettings.studioName}
            </div>
            <div className="text-[10px] text-brown-600 font-medium tracking-wide">
              {siteSettings.tagline}
            </div>
          </div>
        </button>

        {/* Desktop Menu */}
        <nav className="hidden lg:flex items-center gap-2">
          <button
            onClick={() => handleNav("home")}
            className={`px-4 py-2 rounded-full text-xs font-semibold text-brown-900 ${
              currentView === "home" ? "droplet-btn-active" : "droplet-btn"
            }`}
          >
            หน้าหลัก
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onScrollToSection("news-section");
            }}
            className="px-4 py-2 rounded-full text-xs font-semibold text-brown-900 droplet-btn"
          >
            ข่าวสาร & กิจกรรม
          </button>
          <button
            onClick={() => handleNav("booking")}
            className={`px-4 py-2 rounded-full text-xs font-semibold text-brown-900 ${
              currentView === "booking" ? "droplet-btn-active" : "droplet-btn"
            }`}
          >
            จองห้องซ้อม
          </button>
          <button
            onClick={() => handleNav("booking", null, "private-space")}
            className="px-4 py-2 rounded-full text-xs font-semibold text-brown-900 droplet-btn"
          >
            Private Space
          </button>
          <button
            onClick={onOpenContact}
            className="px-4 py-2 rounded-full text-xs font-semibold text-brown-900 droplet-btn flex items-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5" /> ข้อมูลติดต่อ
          </button>
          {currentUser && (
            <button
              onClick={() => handleNav("my-bookings")}
              className={`px-4 py-2 rounded-full text-xs font-semibold text-brown-900 ${
                currentView === "my-bookings"
                  ? "droplet-btn-active"
                  : "droplet-btn"
              }`}
            >
              การจองของฉัน
            </button>
          )}
          <button
            onClick={onOpenAdminQuickAccess}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1 ${
              currentView === "admin"
                ? "droplet-btn-active"
                : "bg-amber-400/85 text-brown-900 border border-amber-200 hover:bg-amber-300 shadow-sm transition"
            }`}
          >
            <Shield className="w-3.5 h-3.5" /> Admin Dashboard
          </button>
        </nav>

        {/* Right Auth + Mobile Toggle */}
        <div className="flex items-center gap-2">
          {currentUser ? (
            <div className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1 rounded-full droplet-btn">
              <div className="w-7 h-7 rounded-full bg-brown-700 text-cream-50 text-xs font-bold flex items-center justify-center">
                {currentUser.name.charAt(0)}
              </div>
              <span className="text-xs font-semibold text-brown-900 max-w-[110px] truncate">
                {currentUser.name}
              </span>
              <button
                onClick={onLogout}
                title="ออกจากระบบ"
                className="text-brown-500 hover:text-red-600 transition ml-1"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleNav("login")}
              className="px-4 py-2 rounded-full text-xs font-semibold droplet-btn-active flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" /> เข้าสู่ระบบ
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2.5 rounded-full droplet-btn text-brown-900"
            aria-label="เมนู"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-4 pb-4 pt-2 border-t border-white/40 bg-cream-50/90 backdrop-blur-xl space-y-2 animate-fade-in">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleNav("home")}
              className="py-2.5 rounded-full text-xs font-semibold droplet-btn text-brown-900"
            >
              หน้าหลัก
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onScrollToSection("news-section");
              }}
              className="py-2.5 rounded-full text-xs font-semibold droplet-btn text-brown-900"
            >
              ข่าวสาร & กิจกรรม
            </button>
            <button
              onClick={() => handleNav("booking")}
              className="py-2.5 rounded-full text-xs font-semibold droplet-btn text-brown-900"
            >
              จองห้องซ้อม
            </button>
            <button
              onClick={() => handleNav("booking", null, "private-space")}
              className="py-2.5 rounded-full text-xs font-semibold droplet-btn text-brown-900"
            >
              Private Space
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="py-2.5 rounded-full text-xs font-semibold droplet-btn text-brown-900"
            >
              ข้อมูลติดต่อ & แผนที่
            </button>
            {currentUser ? (
              <button
                onClick={() => handleNav("my-bookings")}
                className="py-2.5 rounded-full text-xs font-semibold droplet-btn text-brown-900"
              >
                การจองของฉัน
              </button>
            ) : (
              <button
                onClick={() => handleNav("login")}
                className="py-2.5 rounded-full text-xs font-semibold droplet-btn-active"
              >
                เข้าสู่ระบบ
              </button>
            )}
          </div>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAdminQuickAccess();
            }}
            className="w-full py-2.5 rounded-full bg-amber-400 text-brown-900 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Shield className="w-3.5 h-3.5" /> เข้าสู่หน้า Admin Dashboard
          </button>
          {currentUser && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onLogout();
              }}
              className="w-full py-2 rounded-full border border-red-200 text-red-700 text-xs font-semibold"
            >
              ออกจากระบบ ({currentUser.name})
            </button>
          )}
        </div>
      )}
    </header>
  );
}
