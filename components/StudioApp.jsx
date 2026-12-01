"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, Music } from "lucide-react";
import { DEFAULT_CONTACT_LINKS } from "@/lib/constants";
import { isFirebaseConfigured } from "@/lib/firebase";
import {
  loginWithEmailFirebase,
  loginWithGoogleFirebase,
  logoutFirebase,
  subscribeFirebaseAuth,
} from "@/lib/firebaseAuth";
import {
  createFirestoreBooking,
  createFirestorePromo,
  createFirestoreWalkIn,
  deleteFirestoreNews,
  loadFirestoreBootstrap,
  saveFirestoreNews,
  saveFirestoreRoomDetails,
  saveFirestoreSiteSettings,
  toggleFirestoreNewsField,
  toggleFirestorePromo,
  toggleFirestoreRoomStatus,
  updateFirestoreBookingStatus,
  updateFirestorePrivateTierPrice,
} from "@/lib/firebaseDb";
import AdminDashboard from "./AdminDashboard";
import BookingView from "./BookingView";
import Footer from "./Footer";
import HomeView from "./HomeView";
import LoginView from "./LoginView";
import {
  ContactModal,
  ETicketModal,
  GoogleChooserModal,
  LightboxModal,
  NewsDetailModal,
  NewsEditorModal,
  PaymentModal,
  SqlDumpModal,
  WalkInModal,
} from "./Modals";
import MyBookingsView from "./MyBookingsView";
import Navbar from "./Navbar";

export default function StudioApp() {
  const [loading, setLoading] = useState(true);
  const [todayStr, setTodayStr] = useState("");
  const [currentView, setCurrentView] = useState("home");

  // Database state
  const [currentUser, setCurrentUser] = useState(null);
  const [siteSettings, setSiteSettings] = useState({
    studioName: "HSmusic studio",
    tagline: "REHEARSAL & PRIVATE SPACE",
    openHours: "เปิดให้บริการทุกวัน 10:00 - 23:00 น.",
    heroTitle: "ซ้อมดนตรีในบรรยากาศอบอุ่น",
    heroSubtitle: "",
    promptpayNumber: "08x-xxx-9999",
    promptpayAccount: "บจก. เอชเอส มิวสิค สตูดิโอ",
  });
  const [contactLinks, setContactLinks] = useState(DEFAULT_CONTACT_LINKS);
  const [rooms, setRooms] = useState([]);
  const [privateSpacePackages, setPrivateSpacePackages] = useState([]);
  const [addons, setAddons] = useState([]);
  const [promoCodes, setPromoCodes] = useState([]);
  const [news, setNews] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);

  // Booking Draft
  const [bookingDraft, setBookingDraft] = useState({
    bookingCategory: "studio",
    roomId: "hs-studio-1",
    privateTypeId: "ps-mv",
    privateTierId: "mv-1h",
    date: "",
    selectedHours: [],
    addons: {},
    bandName: "",
    phone: "",
    note: "",
    promoInput: "",
    appliedPromo: null,
    activeGalleryIndex: 0,
  });

  // SQL Console state
  const [sqlState, setSqlState] = useState({
    query: "SELECT * FROM users;",
    result: null,
    error: "",
  });

  // Modals & Toasts
  const [toasts, setToasts] = useState([]);
  const [contactOpen, setContactOpen] = useState(false);
  const [googleChooserOpen, setGoogleChooserOpen] = useState(false);
  const [paymentSummary, setPaymentSummary] = useState(null);
  const [ticketBooking, setTicketBooking] = useState(null);
  const [newsDetailItem, setNewsDetailItem] = useState(null);
  const [newsEditorState, setNewsEditorState] = useState({
    open: false,
    item: null,
  });
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [sqlDumpText, setSqlDumpText] = useState(null);

  const showToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const applyBootstrapData = useCallback((data) => {
    if (data.today) {
      setTodayStr(data.today);
      setBookingDraft((prev) =>
        prev.date ? prev : { ...prev, date: data.today }
      );
    }
    setCurrentUser(data.currentUser || null);
    setSiteSettings(data.siteSettings);
    setContactLinks(data.contactLinks);
    setRooms(data.rooms);
    setPrivateSpacePackages(data.privateSpacePackages);
    setAddons(data.addons);
    setPromoCodes(data.promoCodes);
    setNews(data.news);
    setBookings(data.bookings);
    setUsers(data.users || []);
  }, []);

  const refreshData = useCallback(
    async (userOverride) => {
      if (isFirebaseConfigured) {
        const targetUser =
          userOverride !== undefined ? userOverride : currentUser;
        const data = await loadFirestoreBootstrap(targetUser);
        applyBootstrapData(data);
        return data;
      }
      const res = await fetch("/api/bootstrap", { cache: "no-store" });
      if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
      const data = await res.json();
      applyBootstrapData(data);
      return data;
    },
    [applyBootstrapData, currentUser]
  );

  useEffect(() => {
    let active = true;

    if (isFirebaseConfigured) {
      const unsubscribe = subscribeFirebaseAuth(async (fbUser) => {
        try {
          const data = await loadFirestoreBootstrap(fbUser);
          if (active) applyBootstrapData(data);
        } catch (err) {
          if (active) {
            showToast(
              err?.message || "เชื่อมต่อ Firebase Firestore ไม่สำเร็จ",
              "error"
            );
          }
        } finally {
          if (active) setLoading(false);
        }
      });
      return () => {
        active = false;
        unsubscribe();
      };
    }

    fetch("/api/bootstrap", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
        return res.json();
      })
      .then((data) => {
        if (active) applyBootstrapData(data);
      })
      .catch(() => {
        if (active) showToast("เกิดข้อผิดพลาดในการโหลดข้อมูลระบบ", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyBootstrapData, showToast]);

  const navigate = (view, preselectRoomId = null, category = null) => {
    if (view === "admin" && currentUser?.role !== "admin") {
      showToast(
        "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถเข้าถึงส่วนนี้ได้",
        "error"
      );
      setCurrentView("login");
      return;
    }

    if (category === "private-space") {
      setBookingDraft((prev) => {
        const pkg = preselectRoomId
          ? privateSpacePackages.find((p) => p.id === preselectRoomId)
          : null;
        return {
          ...prev,
          bookingCategory: "private-space",
          privateTypeId: pkg ? pkg.id : prev.privateTypeId,
          privateTierId: pkg ? pkg.tiers[0].id : prev.privateTierId,
          selectedHours: [],
        };
      });
    } else if (preselectRoomId) {
      const target = rooms.find((r) => r.id === preselectRoomId);
      if (target && target.status === "open") {
        setBookingDraft((prev) => ({
          ...prev,
          bookingCategory: "studio",
          roomId: preselectRoomId,
          selectedHours: [],
          activeGalleryIndex: 0,
        }));
      }
    }

    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (sectionId) => {
    if (currentView !== "home") {
      setCurrentView("home");
      setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } else {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOpenAdminQuickAccess = () => {
    if (currentUser?.role === "admin") {
      navigate("admin");
    } else if (isFirebaseConfigured) {
      setCurrentView("login");
      showToast("กรุณาเข้าสู่ระบบด้วยบัญชี Admin ของ Firebase", "info");
    } else {
      setGoogleChooserOpen(true);
      showToast("กรุณาเลือกบัญชี Admin เพื่อเข้าสู่หน้า Admin Dashboard", "info");
    }
  };

  const handleGoogleLoginDirect = async () => {
    try {
      const user = await loginWithGoogleFirebase();
      await refreshData(user);
      if (user?.role === "admin") {
        showToast(
          "เข้าสู่ระบบด้วย Google (สิทธิ์ผู้ดูแลระบบ Admin) สำเร็จ",
          "success"
        );
        setCurrentView("admin");
      } else {
        setBookingDraft((prev) => ({
          ...prev,
          bandName: prev.bandName || user?.name || "",
          phone: prev.phone || user?.phone || "",
        }));
        showToast("เข้าสู่ระบบด้วย Google สำเร็จ ยินดีต้อนรับครับ!", "success");
        setCurrentView("booking");
      }
    } catch (err) {
      showToast(err?.message || "เข้าสู่ระบบด้วย Google ไม่สำเร็จ", "error");
    }
  };

  const handleGoogleLogin = async (role) => {
    setGoogleChooserOpen(false);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "google", role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await refreshData();
      if (role === "admin") {
        showToast(
          "เข้าสู่ระบบด้วย Google (สิทธิ์ผู้ดูแลระบบ Admin) สำเร็จ",
          "success"
        );
        setCurrentView("admin");
      } else {
        setBookingDraft((prev) => ({
          ...prev,
          bandName: prev.bandName || data.user.name,
          phone: prev.phone || data.user.phone || "",
        }));
        showToast("เข้าสู่ระบบด้วย Google สำเร็จ ยินดีต้อนรับครับ!", "success");
        setCurrentView("booking");
      }
    } catch (err) {
      showToast(err.message || "เข้าสู่ระบบไม่สำเร็จ", "error");
    }
  };

  const handleEmailLogin = async ({ name, email, password, isRegister }) => {
    try {
      if (isFirebaseConfigured) {
        const user = await loginWithEmailFirebase({
          name,
          email,
          password,
          isRegister,
        });
        await refreshData(user);
        showToast(`ยินดีต้อนรับ ${user.name}`, "success");
        setCurrentView(user.role === "admin" ? "admin" : "home");
        return;
      }

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "email", name, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await refreshData();
      showToast(`ยินดีต้อนรับ ${data.user.name}`, "success");
      setCurrentView(data.user.role === "admin" ? "admin" : "home");
    } catch (err) {
      showToast(err.message || "เข้าสู่ระบบไม่สำเร็จ", "error");
    }
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured) {
      await logoutFirebase();
      await refreshData(null);
    } else {
      await fetch("/api/auth", { method: "DELETE" });
      await refreshData();
    }
    showToast("ออกจากระบบเรียบร้อยแล้ว", "info");
    setCurrentView("home");
  };

  const handleProceedPayment = (summary) => {
    if (!currentUser) {
      showToast("กรุณาเข้าสู่ระบบก่อนยืนยันการจอง", "info");
      setCurrentView("login");
      return;
    }
    if (bookingDraft.selectedHours.length === 0) {
      showToast(
        summary.isPrivate
          ? `กรุณาเลือกเวลาเริ่มต้นสำหรับแพ็กเกจ ${summary.privateTier.label}`
          : "กรุณาเลือกช่วงเวลาซ้อมอย่างน้อย 1 ชั่วโมง",
        "error"
      );
      return;
    }
    if (!bookingDraft.bandName.trim() || !bookingDraft.phone.trim()) {
      showToast("กรุณากรอกชื่อวง/ชื่อผู้จอง และเบอร์โทรศัพท์ติดต่อ", "error");
      return;
    }
    setPaymentSummary(summary);
  };

  const handleConfirmBookingPayment = async (slipUrl = "") => {
    try {
      let createdBooking;
      if (isFirebaseConfigured) {
        createdBooking = await createFirestoreBooking(currentUser, {
          bookingCategory: bookingDraft.bookingCategory,
          roomId: bookingDraft.roomId,
          privateTypeId: bookingDraft.privateTypeId,
          privateTierId: bookingDraft.privateTierId,
          date: bookingDraft.date,
          selectedHours: bookingDraft.selectedHours,
          addons: bookingDraft.addons,
          bandName: bookingDraft.bandName,
          phone: bookingDraft.phone,
          note: bookingDraft.note,
          promoCode: bookingDraft.appliedPromo?.code || "",
          slipUrl,
        });
      } else {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingCategory: bookingDraft.bookingCategory,
            roomId: bookingDraft.roomId,
            privateTypeId: bookingDraft.privateTypeId,
            privateTierId: bookingDraft.privateTierId,
            date: bookingDraft.date,
            selectedHours: bookingDraft.selectedHours,
            addons: bookingDraft.addons,
            bandName: bookingDraft.bandName,
            phone: bookingDraft.phone,
            note: bookingDraft.note,
            promoCode: bookingDraft.appliedPromo?.code || "",
            slipUrl,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        createdBooking = data.booking;
      }

      setPaymentSummary(null);
      setBookingDraft((prev) => ({
        ...prev,
        selectedHours: [],
        addons: {},
        note: "",
        appliedPromo: null,
        promoInput: "",
      }));
      await refreshData();
      showToast(`สร้างรายการจอง ${createdBooking.id} สำเร็จ!`, "success");
      setCurrentView("my-bookings");
      setTicketBooking(createdBooking);
    } catch (err) {
      showToast(err.message || "ไม่สามารถบันทึกการจองได้", "error");
    }
  };

  const handleCancelMyBooking = async (bookingId) => {
    try {
      if (isFirebaseConfigured) {
        await updateFirestoreBookingStatus(bookingId, "cancelled");
      } else {
        const res = await fetch(`/api/bookings/${bookingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "cancelled" }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      await refreshData();
      showToast(`ยกเลิกรายการจอง ${bookingId} เรียบร้อยแล้ว`, "info");
    } catch (err) {
      showToast(err.message || "ยกเลิกไม่สำเร็จ", "error");
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      if (isFirebaseConfigured) {
        await updateFirestoreBookingStatus(bookingId, status);
      } else {
        const res = await fetch(`/api/bookings/${bookingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      await refreshData();
      showToast(`อัปเดตสถานะการจอง ${bookingId} เรียบร้อยแล้ว`, "success");
    } catch (err) {
      showToast(err.message || "อัปเดตสถานะไม่สำเร็จ", "error");
    }
  };

  const handleWalkInSubmit = async (form) => {
    try {
      let id;
      if (isFirebaseConfigured) {
        id = await createFirestoreWalkIn(form);
      } else {
        const res = await fetch("/api/bookings/walk-in", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        id = data.id;
      }
      setWalkInOpen(false);
      await refreshData();
      showToast(`เพิ่มคิว Walk-in (${id}) สำเร็จ`, "success");
    } catch (err) {
      showToast(err.message || "ไม่สามารถเพิ่มคิว Walk-in ได้", "error");
    }
  };

  const handleToggleRoomStatus = async (roomId) => {
    try {
      let nextStatus;
      if (isFirebaseConfigured) {
        const target = rooms.find((r) => r.id === roomId);
        nextStatus = await toggleFirestoreRoomStatus(roomId, target?.status);
      } else {
        const res = await fetch(`/api/rooms/${roomId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ toggleStatus: true }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        nextStatus = data.status;
      }
      await refreshData();
      showToast(
        `เปลี่ยนสถานะห้องเป็น ${
          nextStatus === "open" ? "เปิดใช้งาน" : "ปิดปรับปรุง"
        }`,
        "info"
      );
    } catch (err) {
      showToast(err.message || "เปลี่ยนสถานะไม่สำเร็จ", "error");
    }
  };

  const handleSaveRoomDetails = async (roomId, roomData) => {
    try {
      if (isFirebaseConfigured) {
        await saveFirestoreRoomDetails(roomId, roomData);
      } else {
        const res = await fetch(`/api/rooms/${roomId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(roomData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      await refreshData();
      showToast(`บันทึกข้อมูลห้อง ${roomData.name} เรียบร้อยแล้ว`, "success");
    } catch (err) {
      showToast(err.message || "บันทึกข้อมูลห้องไม่สำเร็จ", "error");
    }
  };

  const handleUpdatePrivateTierPrice = async (tierId, price) => {
    try {
      if (isFirebaseConfigured) {
        await updateFirestorePrivateTierPrice(
          privateSpacePackages,
          tierId,
          price
        );
      } else {
        const res = await fetch(`/api/private-space/tiers/${tierId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ price }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      await refreshData();
      showToast("อัปเดตราคา Private Space เรียบร้อยแล้ว", "success");
    } catch (err) {
      showToast(err.message || "อัปเดตราคาไม่สำเร็จ", "error");
    }
  };

  const handleSaveSiteSettings = async (settingsForm) => {
    try {
      if (isFirebaseConfigured) {
        await saveFirestoreSiteSettings(settingsForm);
      } else {
        const res = await fetch("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(settingsForm),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      await refreshData();
      showToast("บันทึกข้อมูลเว็บไซต์เรียบร้อยแล้ว!", "success");
    } catch (err) {
      showToast(err.message || "บันทึกการตั้งค่าไม่สำเร็จ", "error");
    }
  };

  const handleSaveNews = async (form, editId) => {
    try {
      if (isFirebaseConfigured) {
        await saveFirestoreNews(form, editId);
      } else {
        const res = await fetch(editId ? `/api/news/${editId}` : "/api/news", {
          method: editId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      setNewsEditorState({ open: false, item: null });
      await refreshData();
      showToast(
        editId ? "อัปเดตข่าวสารเรียบร้อยแล้ว" : "เพิ่มข่าวสารใหม่เรียบร้อยแล้ว",
        "success"
      );
    } catch (err) {
      showToast(err.message || "บันทึกข่าวสารไม่สำเร็จ", "error");
    }
  };

  const handleToggleNewsPin = async (id) => {
    if (isFirebaseConfigured) {
      const target = news.find((n) => n.id === id);
      await toggleFirestoreNewsField(id, "pinned", target?.pinned);
    } else {
      await fetch(`/api/news/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ togglePin: true }),
      });
    }
    await refreshData();
  };

  const handleToggleNewsActive = async (id) => {
    if (isFirebaseConfigured) {
      const target = news.find((n) => n.id === id);
      await toggleFirestoreNewsField(id, "active", target?.active);
    } else {
      await fetch(`/api/news/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toggleActive: true }),
      });
    }
    await refreshData();
  };

  const handleDeleteNews = async (id) => {
    if (isFirebaseConfigured) {
      await deleteFirestoreNews(id);
    } else {
      await fetch(`/api/news/${id}`, { method: "DELETE" });
    }
    await refreshData();
    showToast("ลบข่าวสารเรียบร้อยแล้ว", "info");
  };

  const handleTogglePromo = async (code) => {
    if (isFirebaseConfigured) {
      const target = promoCodes.find((p) => p.code === code);
      await toggleFirestorePromo(code, target?.active);
    } else {
      await fetch(`/api/promos/${code}`, { method: "PATCH" });
    }
    await refreshData();
  };

  const handleAddPromo = async (promo) => {
    try {
      if (isFirebaseConfigured) {
        await createFirestorePromo(promo);
      } else {
        const res = await fetch("/api/promos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(promo),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      }
      await refreshData();
      showToast(`สร้างโค้ด ${promo.code} เรียบร้อยแล้ว`, "success");
      return true;
    } catch (err) {
      showToast(err.message || "สร้างโค้ดไม่สำเร็จ", "error");
      return false;
    }
  };

  const handleExecuteSql = async (query) => {
    if (isFirebaseConfigured) {
      setSqlState({
        query,
        result: null,
        error:
          "ขณะนี้ระบบกำลังเชื่อมต่อ Cloud Firestore (NoSQL) หากต้องการดูข้อมูล Firestore สามารถดูได้ในแท็บภาพรวม รายการจอง และจัดการห้อง",
      });
      return;
    }
    try {
      const res = await fetch("/api/admin/sql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSqlState({ query, result: null, error: data.error });
        return;
      }
      setSqlState({ query, result: data, error: "" });
      if (/^\s*(INSERT|UPDATE|DELETE)/i.test(query)) {
        await refreshData();
      }
    } catch (err) {
      setSqlState({ query, result: null, error: err.message });
    }
  };

  const handleOpenSqlDump = async () => {
    if (isFirebaseConfigured) {
      const jsonExport = JSON.stringify(
        {
          siteSettings,
          rooms,
          privateSpacePackages,
          promoCodes,
          news,
          bookings,
          users,
        },
        null,
        2
      );
      setSqlDumpText(jsonExport);
      return;
    }
    try {
      const res = await fetch("/api/admin/sql");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSqlDumpText(data.dump);
    } catch (err) {
      showToast(err.message || "ไม่สามารถดึง SQL Dump ได้", "error");
    }
  };

  const copyText = async (text, msg = "คัดลอกเรียบร้อยแล้ว") => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg, "success");
    } catch {
      showToast("ไม่สามารถคัดลอกอัตโนมัติได้", "error");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream-50 text-brown-800 gap-3">
        <div className="w-12 h-12 rounded-full bg-brown-800 text-cream-50 flex items-center justify-center animate-pulse">
          <Music className="w-6 h-6" />
        </div>
        <div className="text-sm font-semibold">
          กำลังเชื่อมต่อฐานข้อมูล HSmusic studio...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        siteSettings={siteSettings}
        currentView={currentView}
        currentUser={currentUser}
        onNavigate={navigate}
        onScrollToSection={scrollToSection}
        onOpenContact={() => setContactOpen(true)}
        onOpenAdminQuickAccess={handleOpenAdminQuickAccess}
        onLogout={handleLogout}
      />

      {currentView === "home" && (
        <HomeView
          siteSettings={siteSettings}
          rooms={rooms}
          privateSpacePackages={privateSpacePackages}
          news={news}
          currentUser={currentUser}
          onNavigate={navigate}
          onOpenContact={() => setContactOpen(true)}
          onOpenNewsDetail={(id) =>
            setNewsDetailItem(news.find((n) => n.id === id) || null)
          }
          onOpenNewsEditor={(item) => setNewsEditorState({ open: true, item })}
        />
      )}

      {currentView === "booking" && (
        <BookingView
          todayStr={todayStr}
          rooms={rooms}
          privateSpacePackages={privateSpacePackages}
          addons={addons}
          promoCodes={promoCodes}
          bookings={bookings}
          draft={bookingDraft}
          setDraft={setBookingDraft}
          onSelectRoom={(roomId) => {
            const target = rooms.find((r) => r.id === roomId);
            if (!target) return;
            if (target.status !== "open") {
              showToast(
                `${target.name} ปิดปรับปรุงชั่วคราว ไม่สามารถจองได้ในขณะนี้`,
                "error"
              );
              return;
            }
            setBookingDraft((prev) => ({
              ...prev,
              roomId,
              selectedHours: [],
              activeGalleryIndex: 0,
            }));
          }}
          onOpenLightbox={(photo) => setLightboxPhoto(photo)}
          onProceedPayment={handleProceedPayment}
          showToast={showToast}
        />
      )}

      {currentView === "my-bookings" && (
        <MyBookingsView
          currentUser={currentUser}
          bookings={bookings}
          rooms={rooms}
          onNavigate={navigate}
          onOpenTicket={(b) => setTicketBooking(b)}
          onCancelBooking={handleCancelMyBooking}
        />
      )}

      {currentView === "login" && (
        <LoginView
          siteSettings={siteSettings}
          isFirebaseMode={isFirebaseConfigured}
          onGoogleLoginDirect={handleGoogleLoginDirect}
          onOpenGoogleChooser={() => setGoogleChooserOpen(true)}
          onEmailLogin={handleEmailLogin}
        />
      )}

      {currentView === "admin" && currentUser?.role === "admin" && (
        <AdminDashboard
          todayStr={todayStr}
          siteSettings={siteSettings}
          contactLinks={contactLinks}
          rooms={rooms}
          privateSpacePackages={privateSpacePackages}
          bookings={bookings}
          news={news}
          promoCodes={promoCodes}
          users={users}
          onOpenWalkIn={() => setWalkInOpen(true)}
          onOpenNewsEditor={(item) => setNewsEditorState({ open: true, item })}
          onOpenTicket={(b) => setTicketBooking(b)}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onToggleRoomStatus={handleToggleRoomStatus}
          onSaveRoomDetails={handleSaveRoomDetails}
          onUpdatePrivateTierPrice={handleUpdatePrivateTierPrice}
          onSaveSiteSettings={handleSaveSiteSettings}
          onToggleNewsPin={handleToggleNewsPin}
          onToggleNewsActive={handleToggleNewsActive}
          onDeleteNews={handleDeleteNews}
          onTogglePromo={handleTogglePromo}
          onAddPromo={handleAddPromo}
          onExecuteSql={handleExecuteSql}
          onOpenSqlDump={handleOpenSqlDump}
          sqlState={sqlState}
          setSqlState={setSqlState}
        />
      )}

      <Footer
        siteSettings={siteSettings}
        onNavigate={navigate}
        onOpenContact={() => setContactOpen(true)}
      />

      {/* Modals */}
      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        siteSettings={siteSettings}
        contactLinks={contactLinks}
      />

      <GoogleChooserModal
        open={googleChooserOpen}
        onClose={() => setGoogleChooserOpen(false)}
        siteSettings={siteSettings}
        onChooseRole={handleGoogleLogin}
      />

      <PaymentModal
        open={!!paymentSummary}
        onClose={() => setPaymentSummary(null)}
        siteSettings={siteSettings}
        draft={bookingDraft}
        summary={paymentSummary}
        onConfirm={handleConfirmBookingPayment}
      />

      <ETicketModal
        booking={ticketBooking}
        onClose={() => setTicketBooking(null)}
        siteSettings={siteSettings}
        rooms={rooms}
        onCopy={copyText}
      />

      <NewsDetailModal
        item={newsDetailItem}
        onClose={() => setNewsDetailItem(null)}
        isAdmin={currentUser?.role === "admin"}
        onEdit={(item) => setNewsEditorState({ open: true, item })}
      />

      {newsEditorState.open && (
        <NewsEditorModal
          key={newsEditorState.item?.id || "new"}
          todayStr={todayStr}
          open={newsEditorState.open}
          item={newsEditorState.item}
          onClose={() => setNewsEditorState({ open: false, item: null })}
          onSave={handleSaveNews}
        />
      )}

      <LightboxModal
        photo={lightboxPhoto}
        onClose={() => setLightboxPhoto(null)}
      />

      {walkInOpen && (
        <WalkInModal
          key={todayStr || "walkin"}
          open={walkInOpen}
          todayStr={todayStr}
          onClose={() => setWalkInOpen(false)}
          rooms={rooms}
          onSubmit={handleWalkInSubmit}
        />
      )}

      <SqlDumpModal
        dump={sqlDumpText}
        onClose={() => setSqlDumpText(null)}
        onCopy={copyText}
      />

      {/* Toast Stack */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          const colors = {
            success: "bg-emerald-800 text-cream-50 border-emerald-600",
            error: "bg-red-800 text-cream-50 border-red-600",
            info: "bg-brown-800 text-cream-50 border-brown-600",
          };
          const Icon =
            t.type === "success"
              ? CheckCircle2
              : t.type === "error"
              ? AlertCircle
              : Info;
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-warm-lg text-sm font-medium animate-fade-in ${
                colors[t.type] || colors.info
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{t.message}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
