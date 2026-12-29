"use client";

import { useState, useEffect, useRef } from "react";
import { User, Mail, Lock, UserPlus, Gift, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { trackEvent } from "@/lib/analytics";
import { useTranslations, useLocale } from "next-intl";
import TurnstileWidget, { verifyTurnstileToken } from "@/components/TurnstileWidget";
import { TurnstileInstance } from "@marsidev/react-turnstile";
import { AuthWaveShell } from "@/components/AuthWaveShell";

export default function SignupPage() {
  const { user, register } = useAuth();
  const { showSnackbar } = useSnackbar();
  const t = useTranslations("Auth");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);

  useEffect(() => {
    trackEvent({ event: "sign_up_start", category: "Auth" });
  }, []);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref.toUpperCase());
  }, [searchParams]);

  useEffect(() => {
    if (!user) return;
    const dest =
      user.role === "teacher"
        ? "/teacher/dashboard"
        : user.role === "instructor"
          ? "/instructor-dashboard"
          : "/courses";
    router.replace(dest);
  }, [user, router]);

  if (user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turnstileToken) return;
    setLoading(true);
    try {
      const verified = await verifyTurnstileToken(turnstileToken);
      if (!verified) {
        showSnackbar("Security check failed. Please try again.", "error");
        turnstileRef.current?.reset();
        setTurnstileToken(null);
        setLoading(false);
        return;
      }
      const displayName = [name, nickname].filter(Boolean).join(" ").trim();
      await register(email, password, displayName, referralCode || undefined);
      trackEvent({ event: "sign_up", category: "Auth", label: "email", referred: !!referralCode });
    } catch (err: any) {
      showSnackbar(err.message || t("signup_failed"), "error");
      turnstileRef.current?.reset();
      setTurnstileToken(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthWaveShell
      title={t("signup_title")}
      subtitle={
        isRtl
          ? "أنشئ حسابك مجاناً وابدأ التعلّم"
          : locale === "fr"
            ? "Créez votre compte et commencez à apprendre"
            : "Create your account to start learning"
      }
      isRtl={isRtl}
    >
      {referralCode && (
        <div className="flex items-center gap-2 p-2.5 bg-[#f2f8f1] border border-[#5FA374]/40 rounded-[10px] text-[#1F5C43] text-xs font-bold">
          <Gift size={15} />
          <span>Referred by a friend — joining with a referral!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
        <div
          className="auth-field-enter grid grid-cols-2 gap-2.5"
          style={{ animationDelay: "0.05s" }}
        >
          <label className="flex flex-col gap-1.5 font-semibold text-[13.5px] text-[#17261F]">
            <span>{t("name")}</span>
            <div className="auth-input-wrap group">
              <User
                size={16}
                className={`absolute ${isRtl ? "right-3" : "left-3"} text-[#4E5F55] group-focus-within:text-[#1F5C43] transition-colors pointer-events-none z-10`}
              />
              <input
                type="text"
                placeholder={t("name")}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`auth-input ${isRtl ? "pr-9 pl-3" : "pl-9 pr-3"}`}
                autoComplete="given-name"
                required
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5 font-semibold text-[13.5px] text-[#17261F]">
            <span>{t("nickname")}</span>
            <div className="auth-input-wrap">
              <input
                type="text"
                placeholder={t("nickname")}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="auth-input px-3"
                autoComplete="nickname"
              />
            </div>
          </label>
        </div>

        <label
          className="auth-field-enter flex flex-col gap-1.5 font-semibold text-[14px] text-[#17261F]"
          style={{ animationDelay: "0.11s" }}
        >
          <span>{t("email")}</span>
          <div className="auth-input-wrap group">
            <Mail
              size={17}
              className={`absolute ${isRtl ? "right-3.5" : "left-3.5"} text-[#4E5F55] group-focus-within:text-[#1F5C43] transition-colors pointer-events-none z-10`}
            />
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`auth-input ${isRtl ? "pr-10 pl-3.5" : "pl-10 pr-3.5"}`}
              autoComplete="email"
              required
            />
          </div>
        </label>

        <label
          className="auth-field-enter flex flex-col gap-1.5 font-semibold text-[14px] text-[#17261F]"
          style={{ animationDelay: "0.17s" }}
        >
          <span>{t("password")}</span>
          <div className="auth-input-wrap group">
            <Lock
              size={17}
              className={`absolute ${isRtl ? "right-3.5" : "left-3.5"} text-[#4E5F55] group-focus-within:text-[#1F5C43] transition-colors pointer-events-none z-10`}
            />
            <input
              type={showPassword ? "text" : "password"}
              placeholder={t("password")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`auth-input ${isRtl ? "pr-10 pl-10" : "pl-10 pr-10"}`}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className={`absolute ${isRtl ? "left-3" : "right-3"} text-[#4E5F55] hover:text-[#1F5C43] transition-colors z-10`}
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>

        {password.length > 0 && (
          <div className="flex items-center gap-2 px-0.5">
            {[
              { label: "8+ chars", ok: password.length >= 8 },
              { label: "A-Z", ok: /[A-Z]/.test(password) },
              { label: "0-9", ok: /[0-9]/.test(password) },
            ].map(({ label, ok }) => (
              <span
                key={label}
                className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full transition-all"
                style={{
                  background: ok ? "rgba(31,92,67,0.12)" : "rgba(0,0,0,0.05)",
                  color: ok ? "#1F5C43" : "#7C8C82",
                }}
              >
                <span style={{ fontSize: 9 }}>{ok ? "✓" : "○"}</span>
                {label}
              </span>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !turnstileToken}
          className="auth-field-enter h-[42px] rounded-[10px] bg-[#1F5C43] text-white font-semibold text-[14.5px] hover:bg-[#194b36] transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
          style={{ animationDelay: "0.26s" }}
        >
          {loading ? (
            <span>Loading...</span>
          ) : (
            <>
              <UserPlus size={18} />
              <span>{t("signup_btn")}</span>
            </>
          )}
        </button>
      </form>

      <p className="m-0 text-center text-[14px] text-[#4E5F55]">
        {t("have_account")}{" "}
        <Link href="/login" className="text-[#1F5C43] font-bold hover:underline">
          {t("signin_btn")}
        </Link>
      </p>

      <div className="flex justify-center empty:hidden">
        <TurnstileWidget
          ref={turnstileRef}
          onSuccess={setTurnstileToken}
          onExpire={() => setTurnstileToken(null)}
          onError={() => setTurnstileToken(null)}
        />
      </div>
    </AuthWaveShell>
  );
}
