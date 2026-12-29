// Server component — pure render, no client hooks. Lets the hero HTML +
// preload hints reach the browser in the initial SSR response without
// waiting for hydration.
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { LabHeroLines } from "@/components/LabHeroLines";
import { HeroCtas } from "@/components/HeroCtas";
import { HeroLiteraryWord } from "@/components/HeroLiteraryWord";
import "./LabHero.css";

const R2 = "https://files.udarsy.com/hero-cards";
const CARDS = [
  { src: `${R2}/anglais.webp`, key: "anglais" },
  { src: `${R2}/arabe.webp`, key: "arabe" },
  { src: `${R2}/mathematiques.webp`, key: "maths" },
  { src: `${R2}/physique.webp`, key: "physique" },
  { src: `${R2}/sciences-de-la-vie-et-de-la-terre.webp`, key: "svt" },
  { src: "/Hero cards/Philosophie.webp", key: "philo" },
  { src: `${R2}/education-islamique.webp`, key: "islamique" },
];

export async function LabHero() {
  const [t, navT, locale] = await Promise.all([
    getTranslations("LabHero"),
    getTranslations("Navbar"),
    getLocale(),
  ]);
  const eyebrow =
    locale === "ar"
      ? "دروس، تمارين مصححة وامتحانات للتلاميذ بالمغرب"
      : locale === "en"
        ? "Courses, corrected exercises & exams for students in Morocco"
        : "Cours, exercices corrigés et examens pour les élèves au Maroc";
  const rawWords = t.raw("headline_2_words");
  const cycleWords = Array.isArray(rawWords) && rawWords.length > 0
    ? (rawWords as string[])
    : [t("headline_2")];

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <LabHeroLines />

      <div className="hero__blob hero__blob--a" aria-hidden="true" />

      <div className="hero__inner">
        <p className="hero__eyebrow">{eyebrow}</p>
        <h1 id="hero-heading" className="hero__headline">
          <span className="hero__headline-first">{t("headline_1")}</span>
          <HeroLiteraryWord words={cycleWords} startDelay={0.32} />
          <span className="hero__headline-last">{t("headline_3")}</span>
        </h1>

        <p className="hero__lead">{t("lead")}</p>

        <HeroCtas startLabel={t("cta")} loginLabel={navT("signin")} />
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