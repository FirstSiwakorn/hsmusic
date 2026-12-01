export const OPERATING_HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]; // 10:00 - 23:00

export const DEFAULT_CONTACT_LINKS = {
  facebook: "https://www.facebook.com/hsmusic4519",
  instagram:
    "https://www.instagram.com/Hsmusic_studio?fbclid=IwY2xjawV7boRleHRuA2FlbQIxMABwZG9mBWJyaWQRMWVVUTB2Y0pIOTBheFRTSGpzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEfVpHwvneDWpcIdnmDvZIyUcZpNW1-1SA69wDYCgqXbnJiCDF0LVcj_K_Q6cg_aem_umtFzuOzbfCO94wWO8IoFg",
  tiktok:
    "https://l.instagram.com/?u=https%3A%2F%2Fwww.tiktok.com%2F%40hsmusic_studio%3F_t%3D8lM0BuSgtGc%26_r%3D1%26fbclid%3DPAdGRleAV7blFleHRuA2FlbQIxMQBwZG9mAmZkaWQWUTSHxBjnuId6P73IvQxBH2vmAsfV_nNydGMGYXBwX2lkDzEyNDAyNDU3NDI4NzQxNAABp4tT1wf4hEE99YHiS7VK5H0jciytqZT1Sgsg5TwnCrsWrgsE1AlfdQSm05fe_aem_2ydSwrxS5ob3X_0yZBk6xA&e=AUAY2Iu23LFRkPrUmCV1gLGSg5UrsdVOBEIUwS-eJn61lRQEs5p0uttTcYNArX_AybCOe1HTUH6n-Aek_zT4BRXse8_XCBBFI4EZRnMFtVR7VoBxn8RRvw5Cj3wZXhGvTrNH3g5AhLBT",
  youtube: "https://www.youtube.com/@hschoncha4014",
  maps: "https://maps.app.goo.gl/RQJ5ohSUr4vgHjuu5?g_st=ic",
};

export const HERO_SLIDES = [
  {
    url: "/IMG_0418.JPG",
    fallback: "/IMG_0418.JPG",
    label: "HS Studio 1 • บรรยากาศอบอุ่นเป็นกันเอง",
  },
  {
    url: "/IMG_0419.JPG",
    fallback: "/IMG_0419.JPG",
    label: "HS Studio 2 • ห้องใหญ่รองรับ 30 คน",
  },
  {
    url: "/IMG_0425.JPG",
    fallback: "/IMG_0425.JPG",
    label: "เครื่องดนตรีและระบบเสียงระดับมืออาชีพ",
  },
];

export const SQL_PRESETS = [
  { label: "ดูผู้ใช้งานระบบ (users)", sql: "SELECT * FROM users;" },
  {
    label: "ดูรายการจองทั้งหมด",
    sql: "SELECT id, band_name, room_id, date, total, status FROM bookings ORDER BY date DESC;",
  },
  {
    label: "รายการรอตรวจสอบสลิป",
    sql: "SELECT id, band_name, phone, total FROM bookings WHERE status = 'pending';",
  },
  {
    label: "แพ็กเกจ Private Space",
    sql: "SELECT * FROM private_space_packages;",
  },
  {
    label: "สรุปรายได้แยกตามห้อง",
    sql: "SELECT room_id, COUNT(*) AS total_bookings, SUM(total) AS revenue FROM bookings WHERE status != 'cancelled' GROUP BY room_id;",
  },
  {
    label: "ดูข่าวสารและ YouTube",
    sql: "SELECT id, category, title, date, pinned FROM news;",
  },
];
