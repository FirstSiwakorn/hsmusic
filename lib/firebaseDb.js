import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { DEFAULT_CONTACT_LINKS, OPERATING_HOURS } from "./constants";
import { firestoreDb, isFirebaseConfigured } from "./firebase";
import { getDateStr } from "./formatters";

function buildInitialSeed() {
  return {
    settings: {
      studioName: "HSmusic studio",
      tagline: "REHEARSAL & PRIVATE SPACE",
      openHours: "เปิดให้บริการทุกวัน 10:00 - 23:00 น.",
      heroTitle: "ซ้อมดนตรีในบรรยากาศอบอุ่น",
      heroSubtitle:
        "ห้องซ้อมดนตรีมาตรฐานอะคูสติก 2 ขนาด (รองรับ 8 คน และ 30 คน) พร้อมโซน Private Space Zone สำหรับถ่ายทำ MV, Live Session และถ่ายทำสินค้า จองคิวออนไลน์ได้ตลอด 24 ชั่วโมง",
      promptpayNumber: "08x-xxx-9999",
      promptpayAccount: "บจก. เอชเอส มิวสิค สตูดิโอ",
      ...DEFAULT_CONTACT_LINKS,
    },
    rooms: [
      {
        id: "hs-studio-1",
        name: "HS Studio 1",
        subtitle: "Standard Band Rehearsal Room",
        capacity: 8,
        sizeSqm: 32,
        pricePerHour: 350,
        status: "open",
        badge: "ยอดนิยมสำหรับวงดนตรี",
        description:
          "ห้องซ้อมขนาดมาตรฐาน ตกแต่งผนังซับเสียงอะคูสติกโทนอบอุ่น อุปกรณ์ครบครันสำหรับวงดนตรีทั่วไปสูงสุด 8 คน",
        image: "/IMG_2928.JPG",
        fallbackImage: "/IMG_2929.JPG",
        gallery: [
          { url: "/IMG_2928.JPG", caption: "บรรยากาศรวมภายใน HS Studio 1" },
          { url: "/IMG_2929.JPG", caption: "ชุดกลอง CMC และโซนจังหวะ" },
          {
            url: "/IMG_6108.JPG",
            caption: "แอมป์กีตาร์ มิกเซอร์ และไมโครโฟนร้อง",
          },
        ],
        equipment: [
          "กลองชุด Pearl Export 5 ใบ + ฉาบ Zildjian",
          "แอมป์กีตาร์ Marshall DSL40CR & Fender Twin Reverb",
          "แอมป์เบส Ampeg BA-210",
          "ไมโครโฟน Shure SM58 จำนวน 3 ตัว + มิกเซอร์ 12 Ch",
        ],
      },
      {
        id: "hs-studio-2",
        name: "HS Studio 2",
        subtitle: "Large Showcase & Big Band Hall",
        capacity: 30,
        sizeSqm: 95,
        pricePerHour: 850,
        status: "open",
        badge: "ห้องใหญ่ / Showcase / ซ้อมคอนเสิร์ต",
        description:
          "ห้องซ้อมขนาดใหญ่พิเศษ รองรับวงออร์เคสตรา วงโยธวาทิต วงดนตรีขนาดใหญ่ การจัด Mini Showcase หรือ Workshop ได้สูงสุด 30 คน",
        image: "/IMG_6106.JPG",
        fallbackImage: "/IMG_6095.JPG",
        gallery: [
          {
            url: "/IMG_6106.JPG",
            caption: "เวทีและพื้นที่กว้างของ HS Studio 2",
          },
          { url: "/IMG_6102.JPG", caption: "ทางเข้าห้อง HS STUDIO 2" },
          {
            url: "/IMG_6095.JPG",
            caption: "ชุดกลองพร้อมแผงกั้นอะคริลิคและโซนพักผ่อน",
          },
        ],
        equipment: [
          "กลองชุด Tama Starclassic + ฉาบ Sabian HHX",
          "ลำโพง PA Line Array + Subwoofer พร้อมระบบมอนิเตอร์ 4 จุด",
          "Digital Mixer 32 Channel (Behringer X32) + In-Ear Monitor",
          "คีย์บอร์ด Roland RD-2000 + ไมโครโฟนไร้สาย 6 ตัว + ไฟเวที",
        ],
      },
    ],
    privateSpacePackages: [
      {
        id: "ps-mv",
        code: "1.1",
        title: "สำหรับถ่ายทำ MV, Live Session, Lipsync",
        subtitle: "Music Video & Live Performance Production",
        badge: "ยอดนิยมสายดนตรี",
        description:
          "พื้นที่ Private Space Zone แบบปิดเสียงรบกวน พร้อมระบบแสงไฟบรรยากาศอบอุ่นและมุมถ่ายทำหลากหลาย เหมาะสำหรับถ่ายทำ MV, Live Session และ Lipsync",
        image: "/IMG_6097.JPG",
        fallbackImage: "/IMG_6097.JPG",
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
        image: "/IMG_0428.JPG",
        fallbackImage: "/IMG_0428.JPG",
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
        image: "/IMG_0437.JPG",
        fallbackImage: "/IMG_0437.JPG",
        tiers: [
          { id: "evt-1h", label: "เริ่มต้น 1 ชม.", hours: 1, price: 500 },
          { id: "evt-4h", label: "แพ็กเกจ 4 ชม.", hours: 4, price: 1600 },
          { id: "evt-6h", label: "แพ็กเกจ 6 ชม.", hours: 6, price: 2200 },
        ],
      },
    ],
    addons: [
      {
        id: "addon-mic",
        name: "ไมโครโฟนเสริม (Shure SM58)",
        price: 50,
        unit: "ครั้ง",
        active: true,
      },
      {
        id: "addon-guitar",
        name: "เช่ากีตาร์ไฟฟ้า / เบส (Fender)",
        price: 100,
        unit: "ครั้ง",
        active: true,
      },
      {
        id: "addon-keyboard",
        name: "เช่าคีย์บอร์ด 88 คีย์ (Roland)",
        price: 150,
        unit: "ครั้ง",
        active: true,
      },
      {
        id: "addon-rec",
        name: "บริการอัดเสียงซ้อม Multi-track (รับไฟล์ WAV)",
        price: 300,
        unit: "ครั้ง",
        active: true,
      },
    ],
    promoCodes: [
      {
        code: "HSMUSIC10",
        type: "percent",
        value: 10,
        description: "ส่วนลดพิเศษ 10% ทุกห้องซ้อมและ Private Space",
        active: true,
      },
      {
        code: "NEWBAND",
        type: "fixed",
        value: 100,
        description: "ส่วนลด 100 บาท สำหรับวงดนตรีใหม่",
        active: true,
      },
    ],
    news: [
      {
        id: "NEWS-001",
        category: "event",
        title: "เปิดรับสมัครวงดนตรีร่วมงาน HS Acoustic Night Session",
        summary:
          "เชิญชวนน้องๆ และวงดนตรีอิสระมาร่วมโชว์ฝีมือในบรรยากาศอบอุ่น ณ HS Studio 2 พร้อมบันทึกวิดีโอ Live Session ฟรี!",
        content:
          "HSmusic studio ขอเชิญชวนวงดนตรีทุกแนวเข้าร่วมกิจกรรม HS Acoustic Night Session ประจำเดือนนี้ โดยวงที่ได้รับคัดเลือกจะได้ขึ้นแสดงสดในห้อง HS Studio 2 พร้อมทีมงานบันทึกภาพและเสียงคุณภาพระดับสตูดิโอ สามารถสมัครและส่งเดโมได้ทางเพจ Facebook HSmusic studio ตั้งแต่วันนี้เป็นต้นไป",
        date: getDateStr(0),
        imageUrl:
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80",
        youtubeUrl: "https://www.youtube.com/watch?v=9R3HJInvOtk",
        pinned: true,
        active: true,
      },
      {
        id: "NEWS-002",
        category: "promo",
        title: "โปรโมชั่นต้อนรับวงใหม่ ใช้โค้ด NEWBAND ลดทันที 100 บาท!",
        summary:
          "จองห้องซ้อม HS Studio 1 หรือ HS Studio 2 ครบ 2 ชั่วโมงขึ้นไป กรอกโค้ด NEWBAND ลดทันที 100 บาท",
        content:
          "พิเศษสำหรับลูกค้าที่จองผ่านเว็บไซต์ HSmusic studio เพียงกรอกโค้ด NEWBAND ในหน้าสรุปรายการจอง รับส่วนลดทันที 100 บาท หรือใช้โค้ด HSMUSIC10 เพื่อรับส่วนลด 10% สำหรับทุกการจองทั้งห้องซ้อมและ Private Space Zone",
        date: getDateStr(-2),
        imageUrl:
          "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80",
        youtubeUrl: "",
        pinned: false,
        active: true,
      },
      {
        id: "NEWS-003",
        category: "announcement",
        title: "เปิดให้บริการโซนใหม่ Private Space Zone สำหรับถ่าย MV และสินค้า",
        summary:
          "รองรับการถ่ายทำ MV, Live Session, Lipsync และถ่ายทำสินค้าแบบเป็นส่วนตัว เลือกจองได้ทั้ง 1 ชม., 4 ชม. และ 6 ชม.",
        content:
          "ขณะนี้ HSmusic studio ได้เปิดให้บริการโซน Private Space Zone อย่างเป็นทางการแล้ว พร้อมระบบไฟสตูดิโอและฉากโทนอบอุ่น สามารถเลือกจองแพ็กเกจได้ทันทีผ่านหน้าจองบนเว็บไซต์ครับ",
        date: getDateStr(-4),
        imageUrl:
          "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80",
        youtubeUrl: "",
        pinned: false,
        active: true,
      },
    ],
  };
}

export async function seedFirestoreIfNeeded() {
  if (!isFirebaseConfigured || !firestoreDb) return;
  const settingsRef = doc(firestoreDb, "settings", "studio");
  const snap = await getDoc(settingsRef);
  if (snap.exists()) return;

  const seed = buildInitialSeed();
  await setDoc(settingsRef, seed.settings);

  for (const r of seed.rooms) {
    await setDoc(doc(firestoreDb, "rooms", r.id), r);
  }
  for (const pkg of seed.privateSpacePackages) {
    await setDoc(doc(firestoreDb, "private_space_packages", pkg.id), pkg);
  }
  for (const a of seed.addons) {
    await setDoc(doc(firestoreDb, "addons", a.id), a);
  }
  for (const p of seed.promoCodes) {
    await setDoc(doc(firestoreDb, "promo_codes", p.code), p);
  }
  for (const n of seed.news) {
    await setDoc(doc(firestoreDb, "news", n.id), n);
  }
}

export async function loadFirestoreBootstrap(currentUser = null) {
  await seedFirestoreIfNeeded();

  const [
    settingsSnap,
    roomsSnap,
    psSnap,
    addonsSnap,
    promosSnap,
    newsSnap,
    bookingsSnap,
    usersSnap,
  ] = await Promise.all([
    getDoc(doc(firestoreDb, "settings", "studio")),
    getDocs(collection(firestoreDb, "rooms")),
    getDocs(collection(firestoreDb, "private_space_packages")),
    getDocs(collection(firestoreDb, "addons")),
    getDocs(collection(firestoreDb, "promo_codes")),
    getDocs(collection(firestoreDb, "news")),
    getDocs(
      query(collection(firestoreDb, "bookings"), orderBy("createdAt", "desc"))
    ),
    currentUser?.role === "admin"
      ? getDocs(collection(firestoreDb, "users"))
      : Promise.resolve(null),
  ]);

  const s = settingsSnap.exists()
    ? settingsSnap.data()
    : buildInitialSeed().settings;

  const siteSettings = {
    studioName: s.studioName,
    tagline: s.tagline,
    openHours: s.openHours,
    heroTitle: s.heroTitle,
    heroSubtitle: s.heroSubtitle,
    promptpayNumber: s.promptpayNumber,
    promptpayAccount: s.promptpayAccount,
  };
  const contactLinks = {
    facebook: s.facebook,
    instagram: s.instagram,
    tiktok: s.tiktok,
    youtube: s.youtube,
    maps: s.maps,
  };

  const rooms = roomsSnap.docs
    .map((d) => d.data())
    .sort((a, b) => (a.capacity || 0) - (b.capacity || 0));

  const privateSpacePackages = psSnap.docs
    .map((d) => d.data())
    .sort((a, b) => String(a.code).localeCompare(String(b.code)));

  const addons = addonsSnap.docs.map((d) => d.data());
  const allPromos = promosSnap.docs.map((d) => d.data());
  const allNews = newsSnap.docs
    .map((d) => d.data())
    .sort(
      (a, b) =>
        (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) ||
        String(b.date).localeCompare(String(a.date))
    );

  const bookings = bookingsSnap.docs.map((d) => {
    const b = d.data();
    const isOwner =
      currentUser &&
      (currentUser.role === "admin" ||
        b.userId === currentUser.id ||
        b.userName === currentUser.name);
    if (isOwner) return b;
    return {
      id: b.id,
      roomId: b.roomId,
      date: b.date,
      hours: b.hours || [],
      status: b.status,
      isPublicSlotOnly: true,
    };
  });

  const users = usersSnap ? usersSnap.docs.map((d) => d.data()) : [];

  return {
    today: getDateStr(0),
    currentUser,
    siteSettings,
    contactLinks,
    rooms,
    privateSpacePackages,
    addons,
    promoCodes:
      currentUser?.role === "admin"
        ? allPromos
        : allPromos.filter((p) => p.active),
    news:
      currentUser?.role === "admin"
        ? allNews
        : allNews.filter((n) => n.active),
    bookings,
    users,
  };
}

export async function createFirestoreBooking(user, payload) {
  const {
    bookingCategory,
    roomId,
    privateTypeId,
    privateTierId,
    date,
    selectedHours,
    addons: addonsMap = {},
    bandName,
    phone,
    note = "",
    promoCode = "",
    slipUrl = "",
  } = payload;

  const sortedHours = [...new Set(selectedHours.map(Number))].sort(
    (a, b) => a - b
  );
  if (
    sortedHours.length === 0 ||
    sortedHours.some((h) => !OPERATING_HOURS.includes(h))
  ) {
    throw new Error("ช่วงเวลาที่เลือกไม่อยู่ในเวลาเปิดทำการ (10:00 - 23:00 น.)");
  }

  const isPrivate = bookingCategory === "private-space";
  const targetRoomId = isPrivate ? "private-space" : roomId;

  let roomDisplayName = "";
  let roomCost = 0;
  let finalNote = String(note || "").trim();

  if (isPrivate) {
    const pkgSnap = await getDoc(
      doc(firestoreDb, "private_space_packages", privateTypeId)
    );
    const pkg = pkgSnap.data();
    const tier = pkg?.tiers?.find((t) => t.id === privateTierId) || pkg?.tiers?.[0];
    if (!pkg || !tier) throw new Error("ไม่พบแพ็กเกจ Private Space ที่เลือก");
    if (sortedHours.length !== tier.hours) {
      throw new Error(`แพ็กเกจนี้ต้องจองต่อเนื่อง ${tier.hours} ชั่วโมง`);
    }
    roomDisplayName = `Private Space Zone (${pkg.title})`;
    roomCost = tier.price;
    finalNote = `[Private Space: ${pkg.title} - ${tier.label}]${
      finalNote ? " " + finalNote : ""
    }`;
  } else {
    const roomSnap = await getDoc(doc(firestoreDb, "rooms", roomId));
    if (!roomSnap.exists()) throw new Error("ไม่พบห้องซ้อมที่เลือก");
    const room = roomSnap.data();
    if (room.status !== "open") throw new Error(`${room.name} ปิดปรับปรุงชั่วคราว`);
    roomDisplayName = room.name;
    roomCost = sortedHours.length * room.pricePerHour;
  }

  const addonsSnap = await getDocs(collection(firestoreDb, "addons"));
  const allAddons = addonsSnap.docs.map((d) => d.data());
  const selectedAddons = [];
  let addonsCost = 0;
  for (const [addonId, qtyRaw] of Object.entries(addonsMap || {})) {
    const qty = Math.max(0, Math.min(5, parseInt(qtyRaw, 10) || 0));
    const found = allAddons.find((a) => a.id === addonId && a.active);
    if (found && qty > 0) {
      selectedAddons.push({
        id: found.id,
        name: found.name,
        price: found.price,
        qty,
      });
      addonsCost += found.price * qty;
    }
  }

  const subtotal = roomCost + addonsCost;
  let discount = 0;
  let appliedCode = "";
  if (promoCode) {
    const promoSnap = await getDoc(
      doc(firestoreDb, "promo_codes", promoCode.trim().toUpperCase())
    );
    if (promoSnap.exists() && promoSnap.data().active) {
      const p = promoSnap.data();
      appliedCode = p.code;
      discount =
        p.type === "percent"
          ? Math.round(subtotal * (p.value / 100))
          : Math.min(subtotal, p.value);
    }
  }
  const total = Math.max(0, subtotal - discount);

  // Check slot collisions
  const existingQ = query(
    collection(firestoreDb, "bookings"),
    where("roomId", "==", targetRoomId),
    where("date", "==", date)
  );
  const existingSnap = await getDocs(existingQ);
  const occupied = new Set();
  existingSnap.docs.forEach((d) => {
    const b = d.data();
    if (b.status !== "cancelled") {
      (b.hours || []).forEach((h) => occupied.add(h));
    }
  });
  const conflict = sortedHours.find((h) => occupied.has(h));
  if (conflict !== undefined) {
    throw new Error(
      `ช่วงเวลา ${String(conflict).padStart(2, "0")}:00 น. มีคิวจองแล้ว กรุณาเลือกเวลาอื่น`
    );
  }

  const newId = `HS-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const bookingDoc = {
    id: newId,
    userId: user.id,
    userName: user.name,
    bandName: bandName.trim(),
    phone: phone.trim(),
    roomId: targetRoomId,
    roomDisplayName,
    date,
    hours: sortedHours,
    addons: selectedAddons,
    subtotal,
    discount,
    promoCode: appliedCode,
    total,
    status: "pending",
    note: finalNote,
    slipUrl: slipUrl || "",
    createdAt: getDateStr(0),
  };

  await runTransaction(firestoreDb, async (tx) => {
    tx.set(doc(firestoreDb, "bookings", newId), bookingDoc);
    tx.set(
      doc(firestoreDb, "users", user.id),
      { phone: phone.trim() },
      { merge: true }
    );
  });

  return bookingDoc;
}

export async function updateFirestoreBookingStatus(id, status) {
  await updateDoc(doc(firestoreDb, "bookings", id), { status });
}

export async function createFirestoreWalkIn(form) {
  const { roomId, date, startHour, duration, bandName, phone } = form;
  const start = parseInt(startHour, 10);
  const dur = Math.max(1, Math.min(8, parseInt(duration, 10) || 1));
  const hours = Array.from({ length: dur }, (_, i) => start + i);
  if (hours.some((h) => !OPERATING_HOURS.includes(h))) {
    throw new Error("ช่วงเวลาเกินเวลาปิดทำการ (23:00 น.)");
  }

  let roomDisplayName = "Private Space Zone";
  let total = 700 * dur;
  if (roomId !== "private-space") {
    const rSnap = await getDoc(doc(firestoreDb, "rooms", roomId));
    if (rSnap.exists()) {
      roomDisplayName = rSnap.data().name;
      total = rSnap.data().pricePerHour * dur;
    }
  }

  const newId = `HS-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  await setDoc(doc(firestoreDb, "bookings", newId), {
    id: newId,
    userId: "walk-in",
    userName: bandName.trim(),
    bandName: bandName.trim(),
    phone: phone.trim(),
    roomId,
    roomDisplayName,
    date,
    hours,
    addons: [],
    subtotal: total,
    discount: 0,
    promoCode: "",
    total,
    status: "confirmed",
    note: "Walk-in โดย Admin",
    createdAt: getDateStr(0),
  });
  return newId;
}

export async function toggleFirestoreRoomStatus(roomId, currentStatus) {
  const next = currentStatus === "open" ? "maintenance" : "open";
  await updateDoc(doc(firestoreDb, "rooms", roomId), { status: next });
  return next;
}

export async function saveFirestoreRoomDetails(roomId, data) {
  await updateDoc(doc(firestoreDb, "rooms", roomId), {
    name: data.name,
    subtitle: data.subtitle,
    capacity: Number(data.capacity),
    sizeSqm: Number(data.sizeSqm),
    pricePerHour: Number(data.pricePerHour),
    image: data.image,
    description: data.description,
  });
}

export async function updateFirestorePrivateTierPrice(
  privateSpacePackages,
  tierId,
  price
) {
  const numPrice = parseInt(price, 10);
  if (isNaN(numPrice) || numPrice <= 0) throw new Error("ราคาไม่ถูกต้อง");
  for (const pkg of privateSpacePackages) {
    const hasTier = pkg.tiers.some((t) => t.id === tierId);
    if (hasTier) {
      const updatedTiers = pkg.tiers.map((t) =>
        t.id === tierId ? { ...t, price: numPrice } : t
      );
      await updateDoc(doc(firestoreDb, "private_space_packages", pkg.id), {
        tiers: updatedTiers,
      });
      break;
    }
  }
}

export async function saveFirestoreSiteSettings(settingsForm) {
  await setDoc(doc(firestoreDb, "settings", "studio"), settingsForm, {
    merge: true,
  });
}

export async function saveFirestoreNews(form, editId) {
  const id = editId || `NEWS-${String(Date.now()).slice(-4)}`;
  await setDoc(
    doc(firestoreDb, "news", id),
    {
      id,
      category: form.category || "announcement",
      title: form.title.trim(),
      summary: form.summary.trim(),
      content: (form.content || "").trim(),
      date: form.date || getDateStr(0),
      imageUrl: (form.imageUrl || "").trim(),
      youtubeUrl: (form.youtubeUrl || "").trim(),
      pinned: Boolean(form.pinned),
      active: true,
    },
    { merge: true }
  );
  return id;
}

export async function toggleFirestoreNewsField(id, field, currentVal) {
  await updateDoc(doc(firestoreDb, "news", id), { [field]: !currentVal });
}

export async function deleteFirestoreNews(id) {
  await deleteDoc(doc(firestoreDb, "news", id));
}

export async function createFirestorePromo(promo) {
  const code = promo.code.trim().toUpperCase();
  const value = parseFloat(promo.value);
  if (!code || isNaN(value) || value <= 0) {
    throw new Error("กรุณากรอกข้อมูลโค้ดส่วนลดให้ครบถ้วน");
  }
  await setDoc(doc(firestoreDb, "promo_codes", code), {
    code,
    type: promo.type === "fixed" ? "fixed" : "percent",
    value,
    description: promo.description?.trim() || `ส่วนลดพิเศษ ${code}`,
    active: true,
  });
}

export async function toggleFirestorePromo(code, currentActive) {
  await updateDoc(doc(firestoreDb, "promo_codes", code), {
    active: !currentActive,
  });
}
