"use client";

import { useState } from "react";
import { Music } from "lucide-react";

export default function LoginView({
  siteSettings,
  onOpenGoogleChooser,
  onEmailLogin,
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onEmailLogin({ name, email });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4 sm:p-8 animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl border border-cream-200 shadow-warm-lg p-7 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-brown-800 text-cream-50 flex items-center justify-center shadow-warm mb-3">
            <Music className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-brown-900">
            เข้าสู่ระบบ {siteSettings.studioName}
          </h1>
          <p className="text-xs text-brown-500 mt-1">
            จองห้องซ้อมดนตรีและ Private Space Zone ได้อย่างรวดเร็ว
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenGoogleChooser}
          className="w-full py-3 px-4 rounded-full bg-white border-2 border-cream-300 hover:border-brown-500 hover:bg-cream-50 text-brown-900 font-semibold text-sm flex items-center justify-center gap-3 shadow-sm transition"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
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
          <span>Continue with Google</span>
        </button>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-cream-200" />
          </div>
          <span className="relative bg-white px-3 text-xs text-brown-400">
            หรือเข้าสู่ระบบด้วยอีเมล
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              ชื่อผู้ใช้งาน / ชื่อวง
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น นภัทร"
              className="w-full px-4 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:border-brown-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              อีเมล *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com (ใส่ admin@... เพื่อเข้า Admin)"
              className="w-full px-4 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:border-brown-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brown-700 mb-1">
              รหัสผ่าน
            </label>
            <input
              type="password"
              defaultValue="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:outline-none focus:border-brown-600"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-brown-700 hover:bg-brown-800 disabled:opacity-60 text-cream-50 font-semibold text-sm shadow-warm transition"
          >
            {submitting ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>

        <div className="mt-5 p-3 rounded-2xl bg-cream-100 text-[11px] text-brown-600 text-center">
          กดปุ่ม <strong>Continue with Google</strong> ด้านบน
          เพื่อทดสอบสลับเข้าใช้งานได้ทันทีทั้งบทบาท <strong>ลูกค้า</strong> และ{" "}
          <strong>Admin</strong>
        </div>
      </div>
    </main>
  );
}
