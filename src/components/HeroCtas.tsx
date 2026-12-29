"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useIsLowEndDevice } from "@/lib/performance";

export function HeroCtas({
  startLabel,
  loginLabel,
}: {
  startLabel: string;
  loginLabel: string;
}) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const isLowEnd = useIsLowEndDevice();
  const [leaving, setLeaving] = useState(false);

  const handleCtaClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (leaving) {
      e.preventDefault();
      return;
    }
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isLowEnd || reduced) return;

    e.preventDefault();
    setLeaving(true);
    router.prefetch(href);

    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("udarsy:hero-lines-converge", {
        detail: {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        },
      })
    );

    window.setTimeout(() => {
      router.push(href);
    }, 520);
  };

  return (
    <div className="hero__ctas">
      <Link
        href="/courses"
        onClick={(e) => handleCtaClick(e, "/courses")}
        className="hero__cta hero__cta--primary"
      >
        {startLabel}
      </Link>
      {!loading && !isAuthenticated && (
        <Link
          href="/login"
          onClick={(e) => handleCtaClick(e, "/login")}
          className="hero__cta hero__cta--secondary"
        >
          {loginLabel}
        </Link>
      )}
    </div>
  );
}
