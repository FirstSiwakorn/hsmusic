import { Inter, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: "HSmusic studio - ระบบจองห้องซ้อมดนตรี & Private Space Zone",
  description:
    "ห้องซ้อมดนตรีมาตรฐานอะคูสติก 2 ขนาด และโซน Private Space Zone จองคิวออนไลน์ได้ตลอด 24 ชั่วโมง",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className={`${inter.variable} ${notoThai.variable}`}>
      <body className="min-h-screen flex flex-col font-sans antialiased selection:bg-brown-600 selection:text-cream-50">
        {children}
      </body>
    </html>
  );
}
