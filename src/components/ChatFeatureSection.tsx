"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslations, useLocale } from "next-intl";
import { DownloadButton } from "@/components/DownloadButton";
import { MessageCircle, MessagesSquare, ArrowUp, BadgeCheck } from "lucide-react";
import Image from "next/image";

const GlobeSphere = dynamic(
  () => import("@/components/design-lab/GlobeSphere").then(m => m.GlobeSphere),
  { ssr: false, loading: () => null }
);

type Msg = { id: number; name: string; img: string; text: string; time: string };

// ─── ChatWindow ───────────────────────────────────────────────────────────────
function ChatWindow({ msgs, roomTitle, roomStatus, showCta, active }: {
  msgs: Msg[]; roomTitle: string; roomStatus: string;
  showCta?: boolean; active: boolean;
}) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const t = useTranslations("Hero");

  const [visibleCount, setVisibleCount] = useState(0);
  const [typingMsg, setTypingMsg] = useState<Msg | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Video-like loop: typing indicator → spring pop message → hold → replay
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const runCycle = () => {
      if (cancelled) return;
      setVisibleCount(0);
      setTypingMsg(null);
      if (scrollRef.current) scrollRef.current.scrollTop = 0;

      let cursor = 250;
      msgs.forEach((msg, i) => {
        // Show typing indicator for this sender
        timers.push(setTimeout(() => {
          if (!cancelled) setTypingMsg(msg);
        }, cursor));

        cursor += 520;

        // Pop the message in
        timers.push(setTimeout(() => {
          if (!cancelled) {
            setTypingMsg(null);
            setVisibleCount(i + 1);
          }
        }, cursor));

        cursor += 580;
      });

      // Hold the completed conversation, then replay
      timers.push(setTimeout(() => {
        if (!cancelled) runCycle();
      }, cursor + 2400));
    };

    runCycle();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [active, msgs]);

  // Keep the newest message or typing bubble in view
  useEffect(() => {
    const el = scrollRef.current;
    if (el && (visibleCount > 0 || typingMsg)) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [visibleCount, typingMsg]);


  return (
    <div className="w-full max-w-[460px] mx-auto" style={{ fontFamily: "var(--font-cairo),sans-serif" }}>
        {/* Modern study-room window */}
        <div
          className="bg-white overflow-hidden"
          style={{
            borderRadius: 24,
            boxShadow: "0 32px 80px -12px rgba(1,12,6,0.72), 0 0 0 1px rgba(255,255,255,0.14)",
          }}
        >

          {/* Room header */}
          <div
            className="flex items-center justify-between gap-3 px-5 py-3.5 bg-white"
            style={{ borderBottom: "1px solid rgba(29,29,31,0.06)" }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#eaf7ef] text-[#2d8a52] flex items-center justify-center shrink-0">
                <MessagesSquare size={17} strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold tracking-[-0.01em] text-[#1d1d1f] leading-tight truncate">
                  {roomTitle}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3aaa6a] inline-block" />
                  <span className="text-[11px] font-medium text-[#6e6e73]">
                    {roomStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Active participants stack */}
            <div className="flex items-center shrink-0">
              <div className="flex -space-x-2 rtl:space-x-reverse">
                {["/students/student-8.webp", "/students/student-4.webp", "/students/student-2.webp"].map((src, i) => (
                  <Image
                    key={i}
                    src={src}
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="w-6 h-6 rounded-full object-cover ring-2 ring-white"
                  />
                ))}
              </div>
              <span className="ml-1.5 rtl:ml-0 rtl:mr-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#f5f5f7] text-[#1d1d1f]/70">
                +21
              </span>
            </div>
          </div>

          {/* Messages list */}
          <div className="relative bg-white">
            <div
              ref={scrollRef}
              className="px-4 py-4 flex flex-col gap-3 min-h-[248px] max-h-[280px] overflow-y-hidden"
            >
              {msgs.slice(0, visibleCount).map(msg => {
                const isTeacher = msg.id === 3;
                return (
                  <div
                    key={msg.id}
                    className="flex items-end gap-2.5 origin-bottom-left rtl:origin-bottom-right"
                    style={{
                      animation: "msg-in 0.42s cubic-bezier(0.22, 1, 0.36, 1) both",
                    }}
                  >
                    <Image
                      src={msg.img} alt={msg.name}
                      width={30} height={30}
                      className="w-[30px] h-[30px] rounded-full object-cover shrink-0 mb-0.5"
                      unoptimized
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span className="text-[11px] font-semibold text-[#6e6e73] truncate">{msg.name}</span>
                        {isTeacher && (
                          <BadgeCheck size={13} strokeWidth={2.2} className="text-[#3aaa6a] shrink-0" />
                        )}
                        <span className="text-[10px] text-[#86868b] ms-auto shrink-0">{msg.time}</span>
                      </div>
                      <div
                        className={`inline-block max-w-full rounded-[18px] rounded-bl-[5px] rtl:rounded-bl-[18px] rtl:rounded-br-[5px] px-3.5 py-2.5 text-[13px] leading-[1.45] break-words ${
                          isTeacher
                            ? "bg-[#3aaa6a] text-white font-medium"
                            : "bg-[#f2f4f3] text-[#1d1d1f] font-normal"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Live typing indicator before each message pops in */}
              {typingMsg && (
                <div
                  key={`typing-${typingMsg.id}`}
                  className="flex items-end gap-2.5 origin-bottom-left rtl:origin-bottom-right"
                  style={{ animation: "msg-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both" }}
                >
                  <Image
                    src={typingMsg.img} alt=""
                    width={30} height={30}
                    className="w-[30px] h-[30px] rounded-full object-cover shrink-0"
                    unoptimized
                  />
                  <div className="inline-flex items-center gap-1.5 rounded-[18px] rounded-bl-[5px] bg-[#f2f4f3] px-3.5 py-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#86868b]" style={{ animation: "typing-dot 0.9s infinite 0s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#86868b]" style={{ animation: "typing-dot 0.9s infinite 0.15s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#86868b]" style={{ animation: "typing-dot 0.9s infinite 0.3s" }} />
                  </div>
                </div>
              )}
            </div>
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-6"
              style={{ background: "linear-gradient(to top, #ffffff, transparent)" }}
            />
          </div>

          {/* Input bar */}
          <div className="px-4 py-3 bg-white border-t border-black/[0.05]">
            <div className="flex items-center gap-2 rounded-full bg-[#f5f5f7] px-4 py-1.5">
              <span className="flex-1 text-[12.5px] text-[#6e6e73] font-normal truncate">
                {t("chat_input_placeholder") || "Reply to the room…"}
              </span>
              <div className="w-7 h-7 rounded-full bg-[#3aaa6a] shrink-0 flex items-center justify-center text-white">
                <ArrowUp size={14} strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        {showCta !== undefined && (
          <div style={{ marginTop: 20, display: "flex", justifyContent: "center",
            opacity: showCta ? 1 : 0, transition: "opacity 0.55s ease",
            pointerEvents: showCta ? "auto" : "none" }}>
            <DownloadButton
              id="chat-cta" href="#"
              text={t("cta_btn_title") || "Join the discussion"}
              icon={<MessageCircle size={20} />}
              onClick={e => { e.preventDefault(); router.push(isAuthenticated ? "/profile/chat" : "/login"); }}
            />
          </div>
        )}
      </div>
  );
}

// ─── Main section ──────────────────────────────────────────────────────────────
export const ChatFeatureSection = () => {
  const t = useTranslations("Hero");
  const locale = useLocale();
  const isRTL = locale === 'ar';

  const sectionRef  = useRef<HTMLDivElement>(null);
  const [active,    setActive]   = useState(false);
  const [showGlobe, setGlobe]    = useState(false);
  const [showCta,   setShowCta]  = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setActive(true);
    }, { threshold: 0.08 });
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    const t1 = setTimeout(() => setGlobe(true),  200);
    const t2 = setTimeout(() => setShowCta(true), 3600); // after all msgs revealed
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [active]);

  const roomTitle  = t("room_title");
  const roomStatus = t("room_status");

  // All messages in one flat array (base + live), shown sequentially
  const msgs = useMemo<Msg[]>(() => [
    { id: 1,   name: t("msg1_name"),   img: "/students/student-8.webp", text: t("msg1_text"),   time: "17:20" },
    { id: 2,   name: t("msg2_name"),   img: "/students/student-4.webp", text: t("msg2_text"),   time: "17:21" },
    { id: 3,   name: t("msg3_name"),   img: "/students/student-2.webp", text: t("msg3_text"),   time: "17:21" },
    { id: 4,   name: t("msg4_name"),   img: "/students/student-7.webp", text: t("msg4_text"),   time: "17:22" },
    { id: 101, name: t("msg101_name"), img: "/students/student-1.webp", text: t("msg101_text"), time: "17:23" },
    { id: 102, name: t("msg102_name"), img: "/students/student-6.webp", text: t("msg102_text"), time: "17:24" },
  ], [t]);

  return (
    <div
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 20%,#0d2018 0%,#060c08 55%,#020604 100%)" }}
    >
      {/* Globe — desktop, pre-mounted for smooth GPU fade-in */}
      <div
        className="hidden md:block absolute inset-0 pointer-events-none z-0"
        style={{
          opacity: showGlobe ? 1 : 0,
          transition: 'opacity 1.8s cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'opacity',
        }}
        aria-hidden="true"
      >
        <GlobeSphere bottomMask />
      </div>

      {/* Top blend */}
      <div className="absolute inset-x-0 top-0 h-16 pointer-events-none z-[1]"
        style={{ background: "linear-gradient(to bottom,#060c08,transparent)" }} />

      <div className="relative z-[2] flex flex-col items-center py-20 md:py-28 gap-10 md:gap-14 min-h-[84vh] justify-center">

        {/* Header */}
        <div className="text-center px-4 max-w-xl mx-auto">
          <div className="pill-breathe inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold mb-4"
            style={{ border: "1px solid rgba(125,211,168,0.28)", background: "rgba(58,170,106,0.09)",
              color: "rgba(210,245,225,0.82)", letterSpacing: "0.05em" }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#7dd3a8" }} />
            {t("chat_a_title")}
          </div>
          <h2 className="text-[clamp(24px,4vw,46px)] font-bold leading-tight mb-3"
            style={{ color: "#fff", letterSpacing: "-0.02em" }}>
            {t("chat_b_title")}
          </h2>
          <p className="text-sm md:text-base leading-relaxed"
            style={{ color: "rgba(210,245,225,0.50)" }}>
            {t("chat_b_subtitle")}
          </p>
        </div>

        {/* Chat window */}
        <div className="w-full px-4">
          <ChatWindow
            msgs={msgs} roomTitle={roomTitle} roomStatus={roomStatus}
            showCta={showCta} active={active}
          />
        </div>

      </div>
    </div>
  );
};
