export function getDateStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatTHB(amount) {
  return "฿" + Number(amount || 0).toLocaleString("th-TH");
}

export function formatThaiDate(dateStr) {
  if (!dateStr) return "-";
  const parts = String(dateStr).split("-");
  if (parts.length !== 3) return dateStr;
  const months = [
    "ม.ค.",
    "ก.พ.",
    "มี.ค.",
    "เม.ย.",
    "พ.ค.",
    "มิ.ย.",
    "ก.ค.",
    "ส.ค.",
    "ก.ย.",
    "ต.ค.",
    "พ.ย.",
    "ธ.ค.",
  ];
  const d = parseInt(parts[2], 10);
  const m = months[parseInt(parts[1], 10) - 1] || "";
  const y = parseInt(parts[0], 10) + 543;
  return `${d} ${m} ${y}`;
}

export function formatHoursList(hours) {
  if (!hours || hours.length === 0) return "ยังไม่เลือกเวลา";
  const sorted = [...hours].sort((a, b) => a - b);
  const ranges = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i <= sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      ranges.push(
        `${String(start).padStart(2, "0")}:00 - ${String(prev + 1).padStart(2, "0")}:00`
      );
      start = sorted[i];
      prev = sorted[i];
    }
  }
  return `${ranges.join(", ")} (${sorted.length} ชม.)`;
}

export function extractYouTubeId(url) {
  if (!url) return null;
  const regExp =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = String(url).trim().match(regExp);
  return match ? match[1] : null;
}

export const STATUS_META = {
  pending: {
    label: "รอตรวจสอบสลิป",
    className:
      "bg-amber-100 text-amber-800 border border-amber-200",
  },
  confirmed: {
    label: "ยืนยันแล้ว",
    className:
      "bg-emerald-100 text-emerald-800 border border-emerald-200",
  },
  completed: {
    label: "เข้าใช้งานแล้ว",
    className:
      "bg-blue-100 text-blue-800 border border-blue-200",
  },
  cancelled: {
    label: "ยกเลิก",
    className:
      "bg-red-100 text-red-700 border border-red-200",
  },
};

export const NEWS_CATEGORY_META = {
  announcement: {
    label: "ประกาศ",
    className: "bg-cream-200 text-brown-800 border border-cream-300",
  },
  event: {
    label: "กิจกรรม",
    className: "bg-amber-100 text-amber-800 border border-amber-200",
  },
  promo: {
    label: "โปรโมชั่น",
    className: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  },
};
