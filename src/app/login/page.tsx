"use client";

import { useState, useEffect } from "react";
import { Mail, Lock, LogIn, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useGoogleLogin } from "@react-oauth/google";
import { trackEvent } from "@/lib/analytics";
import { useTranslations, useLocale } from "next-intl";
import { fetchAndStoreGoogleProfile } from "@/lib/googleProfile";
import { AuthWaveShell } from "@/components/AuthWaveShell";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const { user, login, googleLogin } = useAuth();
  const { showSnackbar } = useSnackbar();
  const t = useTranslations("Auth");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password, rememberMe);
      trackEvent({ event: "login", category: "Auth", label: "email" });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t("login_failed");
      showSnackbar(message || t("login_failed"), "error");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    scope:
      "profile email https://www.googleapis.com/auth/user.birthday.read https://www.googleapis.com/auth/user.addresses.read",
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        await fetchAndStoreGoogleProfile(tokenResponse.access_token);
        await googleLogin(tokenResponse.access_token, undefined, rememberMe);
        trackEvent({ event: "login", category: "Auth", label: "google" });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : t("google_login_failed");
        showSnackbar(message || t("google_login_failed"), "error");
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      showSnackbar(t("google_login_failed"), "error");
    },
  });

  if (user) return null;

  return (
    <AuthWaveShell
      title={isRtl ? "مرحباً بعودتك" : locale === "fr" ? "Bon retour" : "Welcome back"}
      subtitle={t("signin_title")}
      isRtl={isRtl}
    >
      <button
        type="button"
        disabled={loading}
        onClick={() => handleGoogleLogin()}
        className="auth-field-enter h-[42px] border border-[#7C8C82] rounded-[10px] bg-white text-[#17261F] font-semibold text-[14.5px] hover:bg-[#f4f8f3] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50"
        style={{ animationDelay: "0.04s" }}
      >
        <GoogleIcon />
        <span>{isRtl ? "المتابعة عبر Google" : locale === "fr" ? "Continuer avec Google" : "Continue with Google"}</span>
      </button>

      <p className="m-0 text-center text-[13px] text-[#4E5F55]">
        {isRtl ? "أو استخدم بريدك الإلكتروني" : locale === "fr" ? "ou utilisez votre email" : "or use your email"}
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
        <label
          className="auth-field-enter flex flex-col gap-1.5 font-semibold text-[14px] text-[#17261F]"
          style={{ animationDelay: "0.1s" }}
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
          style={{ animationDelay: "0.16s" }}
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
              autoComplete="current-password"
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

        <div
          className="auth-field-enter flex items-center justify-between gap-2 text-[13px]"
          style={{ animationDelay: "0.22s" }}
        >
          <label className="flex items-center gap-2 cursor-pointer select-none text-[#4E5F55] font-medium">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-[#1F5C43] rounded cursor-pointer"
            />
            <span>{isRtl ? "تذكرني" : locale === "fr" ? "Se souvenir de moi" : "Remember me"}</span>
          </label>
          <Link href="/forgot-password" className="text-[#1F5C43] font-semibold hover:underline">
            {isRtl ? "نسيت كلمة المرور؟" : locale === "fr" ? "Mot de passe oublié ?" : "Forgot password?"}
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="auth-field-enter h-[42px] rounded-[10px] bg-[#1F5C43] text-white font-semibold text-[14.5px] hover:bg-[#194b36] transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
          style={{ animationDelay: "0.26s" }}
        >
          {loading ? (
            <span>Loading...</span>
          ) : (
            <>
              <LogIn size={18} />
              <span>{t("signin_btn")}</span>
            </>
          )}
        </button>
      </form>

      <p className="mt-1 mb-2 pb-4 sm:pb-2 text-center text-[14px] text-[#4E5F55]">
        {t("no_account")}{" "}
        <Link href="/signup" className="text-[#1F5C43] font-bold hover:underline">
          {t("signup_btn")}
        </Link>
      </p>
    </AuthWaveShell>
  );
}
