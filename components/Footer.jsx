"use client";

import { MapPin, Music } from "lucide-react";

export default function Footer({
  siteSettings,
  onNavigate,
  onOpenContact,
}) {
  return (
    <footer className="bg-brown-900 text-cream-200 border-t border-brown-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-amber-400 text-brown-900 flex items-center justify-center">
            <Music className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-sm text-white">
              {siteSettings.studioName}
            </div>
            <div className="text-xs text-cream-300/80">
              {siteSettings.openHours}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <button
            onClick={() => onNavigate("booking")}
            className="hover:text-amber-300 transition"
          >
            จองห้องซ้อม
          </button>
          <span className="text-brown-700">•</span>
          <button
            onClick={() => onNavigate("booking", null, "private-space")}
            className="hover:text-amber-300 transition"
          >
            Private Space Zone
          </button>
          <span className="text-brown-700">•</span>
          <button
            onClick={onOpenContact}
            className="hover:text-amber-300 transition inline-flex items-center gap-1"
          >
            <MapPin className="w-3.5 h-3.5" /> ติดต่อร้าน
          </button>
        </div>
      </div>
    </footer>
  );
}
