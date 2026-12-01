import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { DEFAULT_CONTACT_LINKS } from "./constants";
import { getDateStr } from "./formatters";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "hsmusic.db");

function initSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'customer',
      provider TEXT NOT NULL DEFAULT 'email',
      created_at TEXT NOT NULL,
      last_login TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      size_sqm INTEGER NOT NULL,
      price_per_hour INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      badge TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      fallback_image TEXT NOT NULL DEFAULT '',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      equipment_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS private_space_packages (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      badge TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      fallback_image TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS private_space_tiers (
      id TEXT PRIMARY KEY,
      package_id TEXT NOT NULL,
      label TEXT NOT NULL,
      hours INTEGER NOT NULL,
      price INTEGER NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (package_id) REFERENCES private_space_packages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS addons (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      unit TEXT NOT NULL DEFAULT 'ครั้ง',
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      code TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS news (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL DEFAULT 'announcement',
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      youtube_url TEXT NOT NULL DEFAULT '',
      pinned INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      band_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      room_id TEXT NOT NULL,
      room_display_name TEXT NOT NULL,
      date TEXT NOT NULL,
      hours TEXT NOT NULL,
      hours_json TEXT NOT NULL,
      addons_json TEXT NOT NULL DEFAULT '[]',
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      promo_code TEXT NOT NULL DEFAULT '',
      total INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      note TEXT NOT NULL DEFAULT '',
      slip_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);
  try {
    db.exec("ALTER TABLE bookings ADD COLUMN slip_url TEXT NOT NULL DEFAULT ''");
  } catch {
    // Column already exists
  }
}

function seedDatabase(db) {
  const settingsCount = db
    .prepare("SELECT COUNT(*) AS cnt FROM site_settings")
    .get().cnt;

  if (settingsCount === 0) {
    const initialSettings = {
      studioName: "HSmusic studio",
      tagline: "REHEARSAL & PRIVATE SPACE",
      openHours: "เปิดให้บริการทุกวัน 10:00 - 23:00 น.",
      heroTitle: "ซ้อมดนตรีในบรรยากาศอบอุ่น",
      heroSubtitle:
        "ห้องซ้อมดนตรีมาตรฐานอะคูสติก 2 ขนาด (รองรับ 8 คน และ 30 คน) พร้อมโซน Private Space Zone สำหรับถ่ายทำ MV, Live Session และถ่ายทำสินค้า จองคิวออนไลน์ได้ตลอด 24 ชั่วโมง",
      promptpayNumber: "08x-xxx-9999",
      promptpayAccount: "บจก. เอชเอส มิวสิค สตูดิโอ",
      facebook: DEFAULT_CONTACT_LINKS.facebook,
      instagram: DEFAULT_CONTACT_LINKS.instagram,
      tiktok: DEFAULT_CONTACT_LINKS.tiktok,
      youtube: DEFAULT_CONTACT_LINKS.youtube,
      maps: DEFAULT_CONTACT_LINKS.maps,
    };
    const stmt = db.prepare(
      "INSERT INTO site_settings (key, value) VALUES (?, ?)"
    );
    for (const [k, v] of Object.entries(initialSettings)) {
      stmt.run(k, String(v));
    }
  }

  const usersCount = db.prepare("SELECT COUNT(*) AS cnt FROM users").get().cnt;
  if (usersCount === 0) {
    const insertUser = db.prepare(
      "INSERT INTO users (id, name, email, phone, role, provider, created_at, last_login) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    insertUser.run(
      "admin-01",
      "HS Studio Admin",
      "admin@hsmusicstudio.com",
      "080-000-9999",
      "admin",
      "google",
      getDateStr(-30),
      getDateStr(0)
    );
    insertUser.run(
      "cust-demo",
      "นภัทร วงศ์ดนตรี",
      "napat.music@gmail.com",
      "089-123-4567",
      "customer",
      "google",
      getDateStr(-15),
      getDateStr(-1)
    );
    insertUser.run(
      "cust-02",
      "กิตติภพ เสียงดี",
      "kittiphop.band@gmail.com",
      "081-987-6543",
      "customer",
      "google",
      getDateStr(-10),
      getDateStr(0)
    );
    insertUser.run(
      "cust-03",
      "พลอยไพลิน",
      "ploy.acoustic@gmail.com",
      "092-555-8899",
      "customer",
      "email",
      getDateStr(-5),
      getDateStr(-2)
    );
  }

  const roomsCount = db.prepare("SELECT COUNT(*) AS cnt FROM rooms").get().cnt;
  if (roomsCount === 0) {
    const insertRoom = db.prepare(`
      INSERT INTO rooms (id, name, subtitle, capacity, size_sqm, price_per_hour, status, badge, description, image, fallback_image, gallery_json, equipment_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertRoom.run(
      "hs-studio-1",
      "HS Studio 1",
      "Standard Band Rehearsal Room",
      8,
      32,
      350,
      "open",
      "ยอดนิยมสำหรับวงดนตรี",
      "ห้องซ้อมขนาดมาตรฐาน ตกแต่งผนังซับเสียงอะคูสติกโทนอบอุ่น อุปกรณ์ครบครันสำหรับวงดนตรีทั่วไปสูงสุด 8 คน",
      "/IMG_2928.JPG",
      "/IMG_2929.JPG",
      JSON.stringify([
        {
          url: "/IMG_2928.JPG",
          caption: "บรรยากาศรวมภายใน HS Studio 1",
        },
        {
          url: "/IMG_2929.JPG",
          caption: "ชุดกลอง CMC และโซนจังหวะ",
        },
        {
          url: "/IMG_6108.JPG",
          caption: "แอมป์กีตาร์ มิกเซอร์ และไมโครโฟนร้อง",
        },
      ]),
      JSON.stringify([
        "กลองชุด Pearl Export 5 ใบ + ฉาบ Zildjian",
        "แอมป์กีตาร์ Marshall DSL40CR & Fender Twin Reverb",
        "แอมป์เบส Ampeg BA-210",
        "ไมโครโฟน Shure SM58 จำนวน 3 ตัว + มิกเซอร์ 12 Ch",
      ])
    );

    insertRoom.run(
      "hs-studio-2",
      "HS Studio 2",
      "Large Showcase & Big Band Hall",
      30,
      95,
      850,
      "open",
      "ห้องใหญ่ / Showcase / ซ้อมคอนเสิร์ต",
      "ห้องซ้อมขนาดใหญ่พิเศษ รองรับวงออร์เคสตรา วงโยธวาทิต วงดนตรีขนาดใหญ่ การจัด Mini Showcase หรือ Workshop ได้สูงสุด 30 คน",
      "/IMG_6106.JPG",
      "/IMG_6095.JPG",
      JSON.stringify([
        {
          url: "/IMG_6106.JPG",
          caption: "เวทีและพื้นที่กว้างของ HS Studio 2",
        },
        {
          url: "/IMG_6102.JPG",
          caption: "ทางเข้าห้อง HS STUDIO 2",
        },
        {
          url: "/IMG_6095.JPG",
          caption: "ชุดกลองพร้อมแผงกั้นอะคริลิคและโซนพักผ่อน",
        },
      ]),
      JSON.stringify([
        "กลองชุด Tama Starclassic + ฉาบ Sabian HHX",
        "ลำโพง PA Line Array + Subwoofer พร้อมระบบมอนิเตอร์ 4 จุด",
        "Digital Mixer 32 Channel (Behringer X32) + In-Ear Monitor",
        "คีย์บอร์ด Roland RD-2000 + ไมโครโฟนไร้สาย 6 ตัว + ไฟเวที",
      ])
    );
  }

  const psCount = db
    .prepare("SELECT COUNT(*) AS cnt FROM private_space_packages")
    .get().cnt;
  if (psCount === 0) {
    const insertPkg = db.prepare(`
      INSERT INTO private_space_packages (id, code, title, subtitle, badge, description, image, fallback_image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertTier = db.prepare(`
      INSERT INTO private_space_tiers (id, package_id, label, hours, price, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const packages = [
      {
        id: "ps-mv",
        code: "1.1",
        title: "สำหรับถ่ายทำ MV, Live Session, Lipsync",
        subtitle: "Music Video & Live Performance Production",
        badge: "ยอดนิยมสายดนตรี",
        description:
          "พื้นที่ Private Space Zone แบบปิดเสียงรบกวน พร้อมระบบแสงไฟบรรยากาศอบอุ่นและมุมถ่ายทำหลากหลาย เหมาะสำหรับถ่ายทำ MV, Live Session และ Lipsync",
        image:
          "/IMG_6097.JPG",
        fallbackImage:
          "/IMG_6097.JPG",
        tiers: [
          { id: "mv-1h", label: "เริ่มต้น 1 ชม.", hours: 1, price: 700 },
          { id: "mv-4h", label: "แพ็กเกจ 4 ชม.", hours: 4, price: 2500 },
          { id: "mv-6h", label: "แพ็กเกจ 6 ชม.", hours: 6, price: 3500 },
        ],
      },
      {
        id: "ps-product",
        code: "1.2",
        title: "สำหรับถ่ายทำสินค้า / รีวิว / โฆษณา",
        subtitle: "Commercial Product & Content Shooting",
        badge: "สายแบรนด์ & ครีเอเตอร์",
        description:
          "โซนถ่ายทำสินค้าและคอนเทนต์แบบส่วนตัว ควบคุมแสงและเสียงได้เต็มที่ เหมาะสำหรับถ่ายภาพนิ่งสินค้า ถ่ายคลิปโปรโมตแบรนด์ และ Live ขายสินค้า",
        image:
          "/IMG_0428.JPG",
        fallbackImage:
          "/IMG_0428.JPG",
        tiers: [
          { id: "prod-1h", label: "เริ่มต้น 1 ชม.", hours: 1, price: 600 },
          { id: "prod-4h", label: "แพ็กเกจ 4 ชม.", hours: 4, price: 1900 },
          { id: "prod-6h", label: "แพ็กเกจ 6 ชม.", hours: 6, price: 2500 },
        ],
      },
      {
        id: "ps-event",
        code: "1.3",
        title: "สำหรับถ่ายภาพนิ่ง / Podcast / Private Event",
        subtitle: "Portrait, Podcast & Private Gathering",
        badge: "อเนกประสงค์ส่วนตัว",
        description:
          "พื้นที่ส่วนตัวสำหรับถ่ายภาพโปรไฟล์ศิลปิน อัดรายการ Podcast หรือจัดกิจกรรม Workshop และ Meeting แบบเป็นกันเอง",
        image:
          "/IMG_0437.JPG",
        fallbackImage:
          "/IMG_0437.JPG",
        tiers: [
          { id: "evt-1h", label: "เริ่มต้น 1 ชม.", hours: 1, price: 500 },
          { id: "evt-4h", label: "แพ็กเกจ 4 ชม.", hours: 4, price: 1600 },
          { id: "evt-6h", label: "แพ็กเกจ 6 ชม.", hours: 6, price: 2200 },
        ],
      },
    ];

    for (const pkg of packages) {
      insertPkg.run(
        pkg.id,
        pkg.code,
        pkg.title,
        pkg.subtitle,
        pkg.badge,
        pkg.description,
        pkg.image,
        pkg.fallbackImage
      );
      pkg.tiers.forEach((t, idx) => {
        insertTier.run(t.id, pkg.id, t.label, t.hours, t.price, idx);
      });
    }
  }

  const addonsCount = db.prepare("SELECT COUNT(*) AS cnt FROM addons").get().cnt;
  if (addonsCount === 0) {
    const insertAddon = db.prepare(
      "INSERT INTO addons (id, name, price, unit, active) VALUES (?, ?, ?, ?, ?)"
    );
    insertAddon.run("addon-mic", "ไมโครโฟนเสริม (Shure SM58)", 50, "ครั้ง", 1);
    insertAddon.run(
      "addon-guitar",
      "เช่ากีตาร์ไฟฟ้า / เบส (Fender)",
      100,
      "ครั้ง",
      1
    );
    insertAddon.run(
      "addon-keyboard",
      "เช่าคีย์บอร์ด 88 คีย์ (Roland)",
      150,
      "ครั้ง",
      1
    );
    insertAddon.run(
      "addon-rec",
      "บริการอัดเสียงซ้อม Multi-track (รับไฟล์ WAV)",
      300,
      "ครั้ง",
      1
    );
  }

  const promoCount = db
    .prepare("SELECT COUNT(*) AS cnt FROM promo_codes")
    .get().cnt;
  if (promoCount === 0) {
    const insertPromo = db.prepare(
      "INSERT INTO promo_codes (code, type, value, description, active) VALUES (?, ?, ?, ?, ?)"
    );
    insertPromo.run(
      "HSMUSIC10",
      "percent",
      10,
      "ส่วนลดพิเศษ 10% ทุกห้องซ้อมและ Private Space",
      1
    );
    insertPromo.run(
      "NEWBAND",
      "fixed",
      100,
      "ส่วนลด 100 บาท สำหรับวงดนตรีใหม่",
      1
    );
  }

  const newsCount = db.prepare("SELECT COUNT(*) AS cnt FROM news").get().cnt;
  if (newsCount === 0) {
    const insertNews = db.prepare(`
      INSERT INTO news (id, category, title, summary, content, date, image_url, youtube_url, pinned, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertNews.run(
      "NEWS-001",
      "event",
      "เปิดรับสมัครวงดนตรีร่วมงาน HS Acoustic Night Session",
      "เชิญชวนน้องๆ และวงดนตรีอิสระมาร่วมโชว์ฝีมือในบรรยากาศอบอุ่น ณ HS Studio 2 พร้อมบันทึกวิดีโอ Live Session ฟรี!",
      "HSmusic studio ขอเชิญชวนวงดนตรีทุกแนวเข้าร่วมกิจกรรม HS Acoustic Night Session ประจำเดือนนี้ โดยวงที่ได้รับคัดเลือกจะได้ขึ้นแสดงสดในห้อง HS Studio 2 พร้อมทีมงานบันทึกภาพและเสียงคุณภาพระดับสตูดิโอ สามารถสมัครและส่งเดโมได้ทางเพจ Facebook HSmusic studio ตั้งแต่วันนี้เป็นต้นไป",
      getDateStr(0),
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80",
      "https://www.youtube.com/watch?v=9R3HJInvOtk",
      1,
      1
    );
    insertNews.run(
      "NEWS-002",
      "promo",
      "โปรโมชั่นต้อนรับวงใหม่ ใช้โค้ด NEWBAND ลดทันที 100 บาท!",
      "จองห้องซ้อม HS Studio 1 หรือ HS Studio 2 ครบ 2 ชั่วโมงขึ้นไป กรอกโค้ด NEWBAND ลดทันที 100 บาท",
      "พิเศษสำหรับลูกค้าที่จองผ่านเว็บไซต์ HSmusic studio เพียงกรอกโค้ด NEWBAND ในหน้าสรุปรายการจอง รับส่วนลดทันที 100 บาท หรือใช้โค้ด HSMUSIC10 เพื่อรับส่วนลด 10% สำหรับทุกการจองทั้งห้องซ้อมและ Private Space Zone",
      getDateStr(-2),
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80",
      "",
      0,
      1
    );
    insertNews.run(
      "NEWS-003",
      "announcement",
      "เปิดให้บริการโซนใหม่ Private Space Zone สำหรับถ่าย MV และสินค้า",
      "รองรับการถ่ายทำ MV, Live Session, Lipsync และถ่ายทำสินค้าแบบเป็นส่วนตัว เลือกจองได้ทั้ง 1 ชม., 4 ชม. และ 6 ชม.",
      "ขณะนี้ HSmusic studio ได้เปิดให้บริการโซน Private Space Zone อย่างเป็นทางการแล้ว พร้อมระบบไฟสตูดิโอและฉากโทนอบอุ่น สามารถเลือกจองแพ็กเกจได้ทันทีผ่านหน้าจองบนเว็บไซต์ครับ",
      getDateStr(-4),
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80",
      "",
      0,
      1
    );
  }

  const bookingCount = db
    .prepare("SELECT COUNT(*) AS cnt FROM bookings")
    .get().cnt;
  if (bookingCount === 0) {
    const insertBooking = db.prepare(`
      INSERT INTO bookings (id, user_id, user_name, band_name, phone, room_id, room_display_name, date, hours, hours_json, addons_json, subtotal, discount, promo_code, total, status, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertBooking.run(
      "HS-2026-101",
      "cust-demo",
      "นภัทร วงศ์ดนตรี",
      "The Espresso Jazz",
      "089-123-4567",
      "hs-studio-1",
      "HS Studio 1",
      getDateStr(0),
      "13,14",
      JSON.stringify([13, 14]),
      JSON.stringify([
        { id: "addon-mic", name: "ไมโครโฟนเสริม (Shure SM58)", price: 50, qty: 1 },
      ]),
      750,
      75,
      "HSMUSIC10",
      675,
      "confirmed",
      "ขอขาตั้งโน้ตเพิ่ม 2 อันครับ",
      getDateStr(-1)
    );
    insertBooking.run(
      "HS-2026-102",
      "cust-02",
      "กิตติภพ เสียงดี",
      "Midnight Symphony (24 คน)",
      "081-987-6543",
      "hs-studio-2",
      "HS Studio 2",
      getDateStr(0),
      "17,18,19",
      JSON.stringify([17, 18, 19]),
      JSON.stringify([
        {
          id: "addon-rec",
          name: "บริการอัดเสียงซ้อม Multi-track (รับไฟล์ WAV)",
          price: 300,
          qty: 1,
        },
      ]),
      2850,
      0,
      "",
      2850,
      "pending",
      "ซ้อมใหญ่ก่อนขึ้นงานคอนเสิร์ต",
      getDateStr(0)
    );
    insertBooking.run(
      "HS-2026-103",
      "cust-03",
      "พลอยไพลิน",
      "Warm Latte Acoustic",
      "092-555-8899",
      "hs-studio-1",
      "HS Studio 1",
      getDateStr(1),
      "15,16",
      JSON.stringify([15, 16]),
      JSON.stringify([]),
      700,
      100,
      "NEWBAND",
      600,
      "completed",
      "",
      getDateStr(-2)
    );
  }
}

export function getDb() {
  if (!globalThis.__hsMusicDb) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    const db = new DatabaseSync(DB_PATH);
    initSchema(db);
    seedDatabase(db);
    globalThis.__hsMusicDb = db;
  }
  return globalThis.__hsMusicDb;
}

export function getSiteSettingsAndLinks() {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings").all();
  const map = {};
  for (const r of rows) map[r.key] = r.value;

  return {
    siteSettings: {
      studioName: map.studioName || "HSmusic studio",
      tagline: map.tagline || "REHEARSAL & PRIVATE SPACE",
      openHours: map.openHours || "เปิดให้บริการทุกวัน 10:00 - 23:00 น.",
      heroTitle: map.heroTitle || "ซ้อมดนตรีในบรรยากาศอบอุ่น",
      heroSubtitle: map.heroSubtitle || "",
      promptpayNumber: map.promptpayNumber || "08x-xxx-9999",
      promptpayAccount: map.promptpayAccount || "บจก. เอชเอส มิวสิค สตูดิโอ",
    },
    contactLinks: {
      facebook: map.facebook || DEFAULT_CONTACT_LINKS.facebook,
      instagram: map.instagram || DEFAULT_CONTACT_LINKS.instagram,
      tiktok: map.tiktok || DEFAULT_CONTACT_LINKS.tiktok,
      youtube: map.youtube || DEFAULT_CONTACT_LINKS.youtube,
      maps: map.maps || DEFAULT_CONTACT_LINKS.maps,
    },
  };
}

export function getRooms() {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM rooms ORDER BY capacity ASC").all();
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    subtitle: r.subtitle,
    capacity: r.capacity,
    sizeSqm: r.size_sqm,
    pricePerHour: r.price_per_hour,
    status: r.status,
    badge: r.badge,
    description: r.description,
    image: r.image,
    fallbackImage: r.fallback_image,
    gallery: JSON.parse(r.gallery_json || "[]"),
    equipment: JSON.parse(r.equipment_json || "[]"),
  }));
}

export function getPrivateSpacePackages() {
  const db = getDb();
  const pkgs = db
    .prepare("SELECT * FROM private_space_packages ORDER BY code ASC")
    .all();
  const tiers = db
    .prepare("SELECT * FROM private_space_tiers ORDER BY sort_order ASC")
    .all();

  return pkgs.map((p) => ({
    id: p.id,
    code: p.code,
    title: p.title,
    subtitle: p.subtitle,
    badge: p.badge,
    description: p.description,
    image: p.image,
    fallbackImage: p.fallback_image,
    tiers: tiers
      .filter((t) => t.package_id === p.id)
      .map((t) => ({
        id: t.id,
        label: t.label,
        hours: t.hours,
        price: t.price,
      })),
  }));
}

export function getAddons() {
  const db = getDb();
  return db
    .prepare("SELECT * FROM addons")
    .all()
    .map((a) => ({
      id: a.id,
      name: a.name,
      price: a.price,
      unit: a.unit,
      active: Boolean(a.active),
    }));
}

export function getPromoCodes() {
  const db = getDb();
  return db
    .prepare("SELECT * FROM promo_codes")
    .all()
    .map((p) => ({
      code: p.code,
      type: p.type,
      value: p.value,
      description: p.description,
      active: Boolean(p.active),
    }));
}

export function getNews() {
  const db = getDb();
  return db
    .prepare("SELECT * FROM news ORDER BY pinned DESC, date DESC, id DESC")
    .all()
    .map((n) => ({
      id: n.id,
      category: n.category,
      title: n.title,
      summary: n.summary,
      content: n.content,
      date: n.date,
      imageUrl: n.image_url,
      youtubeUrl: n.youtube_url,
      pinned: Boolean(n.pinned),
      active: Boolean(n.active),
    }));
}

export function getBookings() {
  const db = getDb();
  return db
    .prepare("SELECT * FROM bookings ORDER BY created_at DESC, id DESC")
    .all()
    .map((b) => ({
      id: b.id,
      userId: b.user_id,
      userName: b.user_name,
      bandName: b.band_name,
      phone: b.phone,
      roomId: b.room_id,
      roomDisplayName: b.room_display_name,
      date: b.date,
      hours: JSON.parse(b.hours_json || "[]"),
      addons: JSON.parse(b.addons_json || "[]"),
      subtotal: b.subtotal,
      discount: b.discount,
      promoCode: b.promo_code,
      total: b.total,
      status: b.status,
      note: b.note,
      slipUrl: b.slip_url || "",
      createdAt: b.created_at,
    }));
}

export function getUsers() {
  const db = getDb();
  return db
    .prepare("SELECT * FROM users ORDER BY created_at DESC")
    .all()
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      provider: u.provider,
      createdAt: u.created_at,
      lastLogin: u.last_login,
    }));
}

export function generateSqlDump() {
  const db = getDb();
  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    )
    .all()
    .map((r) => r.name);

  let dump = `-- HSmusic studio SQLite Dump\n-- Generated: ${new Date().toISOString()}\n\n`;
  for (const tName of tables) {
    const schemaRow = db
      .prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name = ?")
      .get(tName);
    if (schemaRow?.sql) {
      dump += `${schemaRow.sql};\n`;
    }
    const rows = db.prepare(`SELECT * FROM "${tName}"`).all();
    for (const r of rows) {
      const cols = Object.keys(r).join(", ");
      const vals = Object.values(r)
        .map((v) => {
          if (v === null || v === undefined) return "NULL";
          if (typeof v === "number") return v;
          return `'${String(v).replace(/'/g, "''")}'`;
        })
        .join(", ");
      dump += `INSERT INTO ${tName} (${cols}) VALUES (${vals});\n`;
    }
    dump += "\n";
  }
  return dump;
}
