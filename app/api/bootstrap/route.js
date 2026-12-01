import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getAddons,
  getBookings,
  getNews,
  getPrivateSpacePackages,
  getPromoCodes,
  getRooms,
  getSiteSettingsAndLinks,
  getUsers,
} from "@/lib/db";

export async function GET() {
  const currentUser = await getSessionUser();
  const { siteSettings, contactLinks } = getSiteSettingsAndLinks();
  const rooms = getRooms();
  const privateSpacePackages = getPrivateSpacePackages();
  const addons = getAddons();
  const promoCodes = getPromoCodes();
  const news = getNews();
  const allBookings = getBookings();

  // Always return booked slot metadata for availability grid,
  // and full booking details for admin or booking owner
  const bookings = allBookings.map((b) => {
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
      hours: b.hours,
      status: b.status,
      isPublicSlotOnly: true,
    };
  });

  const users = currentUser?.role === "admin" ? getUsers() : [];

  return NextResponse.json({
    today: new Date().toLocaleDateString("sv-SE"),
    currentUser,
    siteSettings,
    contactLinks,
    rooms,
    privateSpacePackages,
    addons,
    promoCodes:
      currentUser?.role === "admin"
        ? promoCodes
        : promoCodes.filter((p) => p.active),
    news:
      currentUser?.role === "admin" ? news : news.filter((n) => n.active),
    bookings,
    users,
  });
}
