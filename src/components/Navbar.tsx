"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { UdarsyLogo } from "./UdarsyLogo";
import { useAuth } from "@/contexts/AuthContext";
import { User, LogIn, LayoutGrid, BookOpen, House, CalendarDays, Menu, X, Users, MessageCircle, Share2, Bell, Check, CheckCheck, UserCheck, FileText } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import api from "@/lib/api";
import { useSnackbar } from "@/contexts/SnackbarContext";

interface Notification {
  _id: string;
  type: "room_accepted" | "room_rejected" | "join_request";
  title: string;
  body: string;
  data?: { roomId?: string; roomName?: string };
  read: boolean;
  createdAt: string;
}

function NotificationBell() {
  const { isAuthenticated, user } = useAuth();
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const t = useTranslations('Navbar');
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<any>(null);

  const unread = notifications.filter(n => !n.read).length;

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data || []);
    } catch {}
  };

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;
    if (socketRef.current) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const userId = user.id;
    let cancelled = false;
    let started = false;

    // Defer notification fetch + socket connection until first interaction or
    // 8s idle. Keeps socket.io-client (~40KB gz) and the notifs API call out
    // of the critical path for INP/FCP measurement.
    const start = () => {
      if (started || cancelled) return;
      started = true;
      cleanup();

      fetchNotifications();
      import('socket.io-client').then(({ io }) => {
        if (cancelled || socketRef.current) return;
        const socket = io(process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000', {
          auth: { token },
          transports: ['websocket'],
        });
        socketRef.current = socket;
        socket.on('connect', () => { socket.emit('join_user_room', userId); });
        socket.on('new_notification', (notif: Notification) => {
          setNotifications(prev => [notif, ...prev]);
        });
      });
    };

    const events: (keyof WindowEventMap)[] = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
    const opts = { once: true, passive: true } as AddEventListenerOptions;
    events.forEach(e => window.addEventListener(e, start, opts));
    const timer = window.setTimeout(start, 8000);
    function cleanup() {
      events.forEach(e => window.removeEventListener(e, start, opts));
      window.clearTimeout(timer);
    }

    return () => {
      cancelled = true;
      cleanup();
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpen = () => {
    setOpen(prev => !prev);
    if (!open && unread > 0) {
      api.patch("/notifications/read-all").then(fetchNotifications).catch(() => {});
    }
  };

  const markRead = async (id: string) => {
    await api.patch(`/notifications/${id}/read`).catch(() => {});
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
  };

  if (!isAuthenticated) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleOpen}
        className="relative w-9 h-9 rounded-full bg-white flex items-center justify-center text-dark/60 hover:text-green shadow-sm border border-green/10 hover:border-green/30 transition-all"
      >
        <Bell size={17} strokeWidth={2} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-black text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <div
          dir={isRTL ? 'rtl' : 'ltr'}
          className={`absolute top-12 w-80 bg-white rounded-2xl shadow-2xl shadow-black/10 border border-gray-100 z-[999] overflow-hidden transition-[opacity,transform] duration-150 ${isRTL ? 'left-0 origin-top-left' : 'right-0 origin-top-right'} ${open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-[0.96] -translate-y-1 pointer-events-none'}`}
        >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-black text-dark">{t('notifications_title')}</h3>
              {notifications.some(n => !n.read) && (
                <button
                  onClick={() => api.patch("/notifications/read-all").then(fetchNotifications).catch(() => {})}
                  className="text-xs text-green font-bold flex items-center gap-1 hover:underline"
                >
                  <CheckCheck size={12} /> {t('mark_all_read')}
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-10 text-center">
                  <Bell size={28} className="text-dark/15 mx-auto mb-2" />
                  <p className="text-sm text-dark/40 font-semibold">{t('no_notifications')}</p>
                </div>
              ) : (
                notifications.map(n => (
                  <div
                    key={n._id}
                    onClick={() => markRead(n._id)}
                    className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 cursor-pointer transition-colors hover:bg-gray-50 ${!n.read ? "bg-green/[0.03]" : ""} ${isRTL ? 'flex-row-reverse text-right' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${n.type === "room_accepted" ? "bg-green/10" : n.type === "join_request" ? "bg-amber-50" : "bg-red-50"}`}>
                      {n.type === "room_accepted" ? (
                        <Check size={14} className="text-green" />
                      ) : n.type === "join_request" ? (
                        <UserCheck size={14} className="text-amber-500" />
                      ) : (
                        <X size={14} className="text-red-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-dark leading-tight">{n.title}</p>
                      <p className="text-xs text-dark/50 mt-0.5 leading-snug">{n.body}</p>
                      <p className="text-[10px] text-dark/30 mt-1">
                        {new Date(n.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    {!n.read && <span className={`w-2 h-2 bg-green rounded-full shrink-0 mt-1.5 ${isRTL ? 'order-first' : ''}`} />}
                  </div>
                ))
              )}
            </div>
        </div>
    </div>
  );
}

type NavIconProps = { active?: boolean; className?: string };

function HomeNavIcon({ active, className }: NavIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M3.5 10.2L12 3.5l8.5 6.7V19a2 2 0 0 1-2 2h-4.2v-5.2a2.3 2.3 0 0 0-4.6 0V21H5.5a2 2 0 0 1-2-2v-8.8Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.16 : 0}
        stroke="currentColor"
        strokeWidth={active ? 2.1 : 1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CoursesNavIcon({ active, className }: NavIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" stroke="currentColor" strokeWidth={active ? 2.1 : 1.75} />
      <rect
        x="13.5"
        y="3.5"
        width="7"
        height="7"
        rx="2.2"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.22 : 0}
        stroke="currentColor"
        strokeWidth={active ? 2.1 : 1.75}
      />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" stroke="currentColor" strokeWidth={active ? 2.1 : 1.75} />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2.2" stroke="currentColor" strokeWidth={active ? 2.1 : 1.75} />
    </svg>
  );
}

function NewsNavIcon({ active, className }: NavIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="4"
        y="3.5"
        width="16"
        height="17"
        rx="3"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.14 : 0}
        stroke="currentColor"
        strokeWidth={active ? 2.1 : 1.75}
      />
      <path d="M8 8.5h8M8 12.5h8M8 16.5h4.5" stroke="currentColor" strokeWidth={active ? 2.1 : 1.75} strokeLinecap="round" />
    </svg>
  );
}

function ChatNavIcon({ active, className }: NavIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M4.5 11.5c0-4.14 3.36-7.5 7.5-7.5s7.5 3.36 7.5 7.5-3.36 7.5-7.5 7.5c-1.26 0-2.45-.31-3.5-.86L4.5 19.5l1.14-3.7A7.46 7.46 0 0 1 4.5 11.5Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.16 : 0}
        stroke="currentColor"
        strokeWidth={active ? 2.1 : 1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.2" cy="11.5" r="1" fill="currentColor" />
      <circle cx="12" cy="11.5" r="1" fill="currentColor" />
      <circle cx="14.8" cy="11.5" r="1" fill="currentColor" />
    </svg>
  );
}

function ProfileNavIcon({ active, className }: NavIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="8"
        r="3.5"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
        stroke="currentColor"
        strokeWidth={active ? 2.1 : 1.75}
      />
      <path
        d="M5 19.5c.7-3.2 3.5-5 7-5s6.3 1.8 7 5"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.12 : 0}
        stroke="currentColor"
        strokeWidth={active ? 2.1 : 1.75}
        strokeLinecap="round"
      />
    </svg>
  );
}

type BottomNavProps = {
  bottomTabs: { href: string; label: string; icon: React.ComponentType<NavIconProps> }[];
  isTabActive: (href: string) => boolean;
  isAuthenticated: boolean;
  user: any;
  getPhotoURL: (url: string) => string | null;
  locale: string;
  pathname: string;
};

function BottomNavBar({ bottomTabs, isTabActive, isAuthenticated, user, getPhotoURL, locale, pathname }: BottomNavProps) {
  const isProfileActive = pathname === '/profile' || pathname === `/${locale}/profile` || pathname?.startsWith('/login') || pathname?.startsWith(`/${locale}/login`);

  return (
    <div className="mx-3 mb-3 flex items-stretch relative h-[58px]">
      {/* Glass pill background */}
      <div className="absolute inset-0 rounded-[22px] bg-white/88 backdrop-blur-2xl border border-white/60 shadow-[0_-4px_32px_rgba(0,0,0,0.10),0_2px_8px_rgba(0,0,0,0.06)] pointer-events-none" />

      {/* Tab items */}
      {bottomTabs.map((tab) => {
        const active = isTabActive(tab.href);
        const TabIcon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="relative flex flex-col items-center justify-center min-w-0 flex-1 z-10 gap-0.5 pt-1"
          >
            {active && (
              <div className="absolute inset-x-1 inset-y-1 rounded-[18px] bg-green/10" />
            )}
            <TabIcon
              active={active}
              className={`w-[22px] h-[22px] relative z-10 transition-all duration-200 ${active ? 'text-green scale-110' : 'text-dark/40'}`}
            />
            <span className={`relative z-10 text-[9px] font-black tracking-wide transition-all duration-200 ${active ? 'text-green' : 'text-dark/35'}`}>
              {tab.label}
            </span>
          </Link>
        );
      })}

      {/* Profile tab */}
      <Link
        href={isAuthenticated ? "/profile" : "/login"}
        className="relative flex flex-col items-center justify-center min-w-0 flex-1 z-10 gap-0.5 pt-1"
      >
        {isProfileActive && (
          <div className="absolute inset-x-1 inset-y-1 rounded-[18px] bg-green/10" />
        )}
        <div className={`relative z-10 transition-all duration-200 ${isProfileActive ? 'scale-110' : ''}`}>
          {isAuthenticated && user?.photoURL ? (
            <div className={`rounded-full overflow-hidden border-2 transition-all ${isProfileActive ? 'w-6 h-6 border-green' : 'w-6 h-6 border-dark/20'}`}>
              <Image src={getPhotoURL(user.photoURL) || ''} alt="" width={24} height={24} className="w-full h-full object-cover" unoptimized={!getPhotoURL(user.photoURL)?.startsWith('http')} />
            </div>
          ) : (
            <ProfileNavIcon
              active={isProfileActive}
              className={`w-[22px] h-[22px] transition-colors ${isProfileActive ? 'text-green' : 'text-dark/40'}`}
            />
          )}
        </div>
        <span className={`relative z-10 text-[9px] font-black tracking-wide transition-all duration-200 ${isProfileActive ? 'text-green' : 'text-dark/35'}`}>
          Me
        </span>
      </Link>
    </div>
  );
}

export const Navbar = () => {
  const { user, logout, isAuthenticated, getPhotoURL, sessionError, clearSessionError } = useAuth();
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    if (sessionError) {
      showSnackbar(sessionError, 'error');
      clearSessionError();
    }
  }, [sessionError, showSnackbar, clearSessionError]);
  const t = useTranslations('Navbar');
  const locale = useLocale();
  const pathname = usePathname();
  const isRTL = locale === 'ar';
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollYRef.current;

      if (currentScrollY <= 80) {
        setIsVisible(true);
      } else if (delta > 6) {
        setIsVisible(false);
      } else if (delta < -6) {
        setIsVisible(true);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const isSettingsPage = pathname?.startsWith('/settings');
  const isAuthPage =
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/signup') ||
    pathname?.startsWith('/forgot-password') ||
    pathname?.startsWith('/reset-password') ||
    pathname?.startsWith('/onboarding');
  const isChatPage = pathname?.startsWith('/profile/chat');
  const isLessonPage = pathname?.startsWith('/lesson/') || pathname?.includes('/lesson/');
  if (isSettingsPage || isAuthPage) return null;

  const brandHref = isAuthenticated ? "/courses" : "/";

  const navLinksBase = [
    ...(isAuthenticated ? [] : [{ href: "/", label: t('home'), icon: House }]),
    { href: "/courses", label: t('explore'), icon: LayoutGrid },
    { href: "/news", label: t('news'), icon: BookOpen },
    { href: "/blog", label: locale === 'ar' ? 'المدونة' : 'Blog', icon: FileText },
    { href: "/profile/chat", label: t('chat_room'), icon: MessageCircle },
    ...(isAuthenticated ? [
      { href: "/calendar", label: t('calendar') || "Calendar", icon: CalendarDays },
      { href: "/contributions", label: t('contributions'), icon: Share2 },
    ] : []),
  ];
  const navLinks = isRTL ? [...navLinksBase].reverse() : navLinksBase;

  // Bottom bar: guests get Home up front (Chat is hidden — it's auth-gated);
  // authed users get Chat at the end. The trailing Me/Profile tab is appended
  // inside BottomNavBar. Mirrors the navLinksBase logic above.
  const bottomTabs = [
    ...(isAuthenticated ? [] : [{ href: "/", label: t('home'), icon: HomeNavIcon }]),
    { href: "/courses", label: t('explore'), icon: CoursesNavIcon },
    { href: "/news", label: t('news'), icon: NewsNavIcon },
    ...(isAuthenticated ? [{ href: "/profile/chat", label: t('chat_room'), icon: ChatNavIcon }] : []),
  ];

  const isTabActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === `/${locale}`;
    return pathname?.startsWith(href) || pathname?.startsWith(`/${locale}${href}`);
  };

  return (
    <>
      {/* ── Mobile Top Icons (bar disabled) — ONLY on home page ── */}
      {(pathname === '/' || pathname === `/${locale}`) && (
        <div
          className={`fixed top-0 left-0 right-0 w-full z-50 px-5 py-3.5 flex items-center justify-between md:hidden pointer-events-none transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}
        >
          <Link
            href={brandHref}
            aria-label="Udarsy — الرئيسية"
            className="pointer-events-auto flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
          >
            <UdarsyLogo className="w-8 h-8" color="#10b981" />
          </Link>

          <Link
            href={isAuthenticated ? "/profile" : "/login"}
            aria-label={isAuthenticated ? t('profile') : t('signin')}
            className={`pointer-events-auto h-9 rounded-full flex items-center justify-center text-green overflow-hidden hover:scale-105 active:scale-95 transition-transform ${
              isAuthenticated
                ? 'w-9 bg-white/90 backdrop-blur-md shadow-[0_2px_10px_rgba(0,0,0,0.08)] border border-green/15'
                : 'px-3.5 gap-1.5 bg-transparent border-[1.5px] border-green/60'
            }`}
          >
            {isAuthenticated && user?.photoURL ? (
              <Image src={getPhotoURL(user.photoURL) || ''} alt="Profile" width={36} height={36} className="w-full h-full object-cover" unoptimized={!getPhotoURL(user.photoURL)?.startsWith('http')} />
            ) : isAuthenticated ? (
              <ProfileNavIcon className="w-[18px] h-[18px]" active />
            ) : (
              <>
                <ProfileNavIcon className="w-[15px] h-[15px]" active />
                <span className="text-[12px] font-bold text-dark">{t('signin')}</span>
              </>
            )}
          </Link>
        </div>
      )}

      {/* ── Desktop / Tablet Navbar ── */}
      {!isChatPage && (
        <nav className={`fixed top-0 left-0 right-0 z-50 px-3 md:px-4 lg:px-6 py-3 lg:py-6 transition-transform duration-300 hidden md:block ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
          <div className="max-w-7xl mx-auto flex items-center justify-between p-2.5 lg:p-4 rounded-3xl bg-white/80 backdrop-blur-xl border border-green/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            {/* Brand */}
            <Link href={brandHref} aria-label="Udarsy — الرئيسية" className="flex items-center gap-1.5 lg:gap-2 px-2 lg:px-4 group flex-shrink-0">
              <div className="w-9 h-9 lg:w-10 lg:h-10 bg-green rounded-2xl flex items-center justify-center group-hover:-translate-y-1 transition-transform shadow-lg shadow-green/20 p-2">
                <UdarsyLogo className="w-full h-full" color="white" />
              </div>
              <span className="text-xl lg:text-2xl font-black text-dark tracking-tighter">Udarsy</span>
            </Link>

            {/* Nav Links */}
            <div className={`flex items-center gap-0.5 lg:gap-1 min-w-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative flex items-center gap-1 lg:gap-2 px-2.5 lg:px-5 py-2 lg:py-2.5 rounded-full text-muted-foreground hover:text-green hover:bg-green/5 transition-all font-bold text-xs lg:text-sm whitespace-nowrap"
                >
                  <link.icon size={15} className="flex-shrink-0" />
                  <span className="hidden lg:inline">{link.label}</span>
                  <span className="lg:hidden text-[11px]" aria-hidden="true">{link.label}</span>
                </Link>
              ))}
            </div>

            {/* Auth Actions */}
            <div className="hidden md:flex items-center gap-2 lg:gap-3 flex-shrink-0">
              {isAuthenticated ? (
                <div className={`flex items-center gap-2 lg:gap-3 ${isRTL ? 'pr-2 lg:pr-4 border-r' : 'pl-2 lg:pl-4 border-l'} border-green/10`}>
                  <NotificationBell />
                  <Link href="/profile" className={`flex items-center gap-3 group ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className={`${isRTL ? 'text-left' : 'text-right'} hidden sm:block`}>
                      <p className="text-xs font-bold text-muted-foreground">{t('welcome')}</p>
                      <p className="text-sm font-black text-dark">{user?.displayName?.split(' ')[0]}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-green shadow-sm border border-green/10 group-hover:shadow-md group-hover:scale-105 transition-all overflow-hidden">
                      {user?.photoURL ? (
                        <Image src={getPhotoURL(user.photoURL) || ''} alt="" width={40} height={40} className="w-full h-full object-cover" unoptimized={!getPhotoURL(user.photoURL)?.startsWith('http')} />
                      ) : (
                        <User size={20} />
                      )}
                    </div>
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-2 lg:gap-3">
                  <Link
                    href="/login"
                    className="px-3 lg:px-6 py-2 lg:py-2.5 rounded-full font-bold text-xs lg:text-sm text-dark hover:bg-black/5 transition-all flex items-center gap-1.5 lg:gap-2"
                  >
                    <LogIn size={16} />
                    <span className="hidden lg:inline">{t('signin')}</span>
                  </Link>
                  <Link
                    href="/signup"
                    className="px-4 lg:px-8 py-2 lg:py-2.5 bg-green-deep text-white font-bold rounded-full text-xs lg:text-sm shadow-[0_4px_14px_rgba(0,0,0,0.2)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.23)] hover:-translate-y-0.5 active:scale-95 transition-all"
                  >
                    {t('getStarted')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </nav>
      )}

      {/* ── Mobile Bottom Tab Bar — hidden on lesson + chat pages ── */}
      {isAuthenticated && !isLessonPage && <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden pb-safe">
        <BottomNavBar
          bottomTabs={bottomTabs}
          isTabActive={isTabActive}
          isAuthenticated={isAuthenticated}
          user={user}
          getPhotoURL={getPhotoURL}
          locale={locale}
          pathname={pathname}
        />
      </nav>}
    </>
  );
};
