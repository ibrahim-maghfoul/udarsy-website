// Server component — pure render, no client hooks. Lets the hero HTML +
// preload hints reach the browser in the initial SSR response without
// waiting for hydration.
import Link from "next/link";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { LabHeroLines } from "@/components/LabHeroLines";
import "./LabHero.css";

const R2 = "https://files.udarsy.com/hero-cards";
const CARDS = [
  { src: `${R2}/anglais.webp`, key: "anglais" },
  { src: `${R2}/arabe.webp`, key: "arabe" },
  { src: `${R2}/mathematiques.webp`, key: "maths" },
  { src: `${R2}/physique.webp`, key: "physique" },
  { src: `${R2}/sciences-de-la-vie-et-de-la-terre.webp`, key: "svt" },
  { src: `${R2}/philosophie.webp`, key: "philo" },
  { src: `${R2}/education-islamique.webp`, key: "islamique" },
];

export async function LabHero() {
  const t = await getTranslations("LabHero");
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <LabHeroLines />

      <div className="hero__blob hero__blob--a" aria-hidden="true" />

      <div className="hero__inner">
        <h1 id="hero-heading" className="hero__headline">
          <span>{t("headline_1")}</span>
          <span className="hero__headline-accent">{t("headline_2")}</span>
          <span>{t("headline_3")}</span>
        </h1>

        <p className="hero__lead">{t("lead")}</p>

        <div className="hero__ctas">
          <Link href="/courses" className="hero__cta hero__cta--primary">
            {t("cta")}
          </Link>
        </div>
      </div>

      <div className="hero__deck" aria-hidden="true">
        {CARDS.map((card, i) => {
          // LCP candidate is the center focal card (deck-card--3, physique).
          // Inner trio (2,3,4) overlaps the focal area — keep them all eager+high
          // so the visible cluster paints in one frame. Outer pair stays eager
          // but low priority so they don't fight for bandwidth with the LCP.
          const isFocal = i === 3;
          const isInner = i >= 2 && i <= 4;
          return (
            <div className={`deck-card deck-card--${i}`} key={card.src}>
              <span className="deck-card__title">{t(`cards.${card.key}`)}</span>
              <Image
                src={card.src}
                alt=""
                width={400}
                height={667}
                sizes="(max-width: 540px) 130px, (max-width: 820px) 176px, (max-width: 1100px) 230px, 266px"
                priority={isFocal}
                fetchPriority={isInner ? "high" : "low"}
                className="deck-card__img"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}