"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslations, useLocale } from "next-intl";
import { DownloadButton } from "@/components/DownloadButton";
import { MessageCircle, Users, Send, ShieldCheck } from "lucide-react";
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
            className="flex items-center justify-between gap-3 px-5 py-4"
            style={{
              background: "linear-gradient(180deg, #f8fcfa 0%, #f1f9f4 100%)",
              borderBottom: "1px solid rgba(26,58,42,0.08)",
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: "linear-gradient(135deg, #3aaa6a 0%, #26824d 100%)",
                  color: "#ffffff",
                  boxShadow: "0 6px 14px -4px rgba(58,170,106,0.45)",
                }}
              >
                <Users size={16} strokeWidth={2.2} />
              </div>
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold text-[#13291d] leading-tight truncate">
                  {roomTitle}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#3aaa6a] animate-pulse inline-block"
                    style={{ boxShadow: "0 0 6px rgba(58,170,106,0.75)" }}
                  />
                  <span className="text-[10.5px] font-bold tracking-[0.04em] uppercase text-[#26824d]/80">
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
              <span className="ml-1.5 rtl:ml-0 rtl:mr-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#3aaa6a]/12 text-[#1e7a46]">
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
                    className="flex items-start gap-2.5 origin-bottom-left rtl:origin-bottom-right"
                    style={{
                      animation: "msg-in 0.44s cubic-bezier(0.22, 1, 0.36, 1) both",
                    }}
                  >
                    <Image
                      src={msg.img} alt={msg.name}
                      width={34} height={34}
                      className="w-[34px] h-[34px] rounded-full object-cover shrink-0 mt-0.5 ring-2 ring-[#3aaa6a]/15"
                      unoptimized
                    />
                    <div
                      className="flex-1 min-w-0 rounded-2xl px-3.5 py-2.5"
                      style={{
                        background: isTeacher
                          ? "linear-gradient(135deg, rgba(58,170,106,0.10) 0%, rgba(58,170,106,0.04) 100%)"
                          : "#f6f9f7",
                        border: isTeacher
                          ? "1px solid rgba(58,170,106,0.22)"
                          : "1px solid rgba(26,58,42,0.06)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[12px] font-bold text-[#13291d] truncate">{msg.name}</span>
                          {isTeacher && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full bg-[#3aaa6a]/15 text-[#1e7a46] text-[9.5px] font-bold shrink-0">
                              <ShieldCheck size={10} strokeWidth={2.5} />
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-[#1a3a2a]/40 font-medium shrink-0">{msg.time}</span>
                      </div>
                      <div className="text-[13px] text-[#1a3a2a]/80 font-medium leading-[1.48] break-words">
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
                  className="flex items-center gap-2.5 origin-bottom-left rtl:origin-bottom-right"
                  style={{ animation: "msg-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both" }}
                >
                  <Image
                    src={typingMsg.img} alt=""
                    width={34} height={34}
                    className="w-[34px] h-[34px] rounded-full object-cover shrink-0 ring-2 ring-[#3aaa6a]/20"
                    unoptimized
                  />
                  <div
                    className="inline-flex items-center gap-2 rounded-2xl px-3.5 py-2.5"
                    style={{
                      background: "#f1f9f4",
                      border: "1px solid rgba(58,170,106,0.18)",
                    }}
                  >
                    <span className="text-[11px] font-bold text-[#1e7a46]">{typingMsg.name}</span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3aaa6a]" style={{ animation: "typing-dot 0.9s infinite 0s" }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3aaa6a]" style={{ animation: "typing-dot 0.9s infinite 0.15s" }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3aaa6a]" style={{ animation: "typing-dot 0.9s infinite 0.3s" }} />
                    </span>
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
          <div
            className="px-4 py-3.5"
            style={{
              borderTop: "1px solid rgba(26,58,42,0.07)",
              background: "#fafcfb",
            }}
          >
            <div
              className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2"
              style={{
                background: "#ffffff",
                border: "1px solid rgba(26,58,42,0.10)",
                boxShadow: "0 2px 8px -4px rgba(16,42,28,0.08)",
              }}
            >
              <span className="flex-1 text-[12.5px] text-[#1a3a2a]/45 font-medium truncate">
                {t("chat_input_placeholder") || "Reply to the room…"}
              </span>
              <div
                className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-white"
                style={{
                  background: "linear-gradient(135deg, #3aaa6a 0%, #26824d 100%)",
                  boxShadow: "0 4px 10px -2px rgba(58,170,106,0.45)",
                }}
              >
                <Send size={13} strokeWidth={2.3} />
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
      {/* Globe — desktop, always rendered once section mounts; fades in over 1.4s */}
      <div
        className="hidden md:block absolute inset-0 pointer-events-none z-0"
        style={{ opacity: showGlobe ? 1 : 0, transition: 'opacity 1.4s ease' }}
        aria-hidden="true"
      >
        {showGlobe && <GlobeSphere bottomMask />}
      </div>

      {/* Top blend */}
      <div className="absolute inset-x-0 top-0 h-16 pointer-events-none z-[1]"
        style={{ background: "linear-gradient(to bottom,#060c08,transparent)" }} />

      <div className="relative z-[2] flex flex-col items-center py-20 md:py-28 gap-10 md:gap-14 min-h-[84vh] justify-center">

        {/* Header */}
        <div className="text-center px-4 max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold mb-4"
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
