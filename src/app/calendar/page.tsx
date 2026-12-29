import { getLocale } from "next-intl/server";
import Link from "next/link";
import CalendarClient from "./CalendarClient";

const HOLIDAY_ROWS = [
  {
    fr: "1ère période intermédiaire (Vacances d'automne)",
    ar: "العطلة البينية الأولى",
    en: "1st Mid-Term Break (Autumn)",
    datesFr: "18 – 25 octobre 2026",
    datesAr: "18 – 25 أكتوبر 2026",
    datesEn: "Oct 18 – Oct 25, 2026",
  },
  {
    fr: "2ème période intermédiaire",
    ar: "العطلة البينية الثانية",
    en: "2nd Mid-Term Break",
    datesFr: "6 – 13 décembre 2026",
    datesAr: "6 – 13 دجنبر 2026",
    datesEn: "Dec 6 – Dec 13, 2026",
  },
  {
    fr: "Vacances de mi-année scolaire",
    ar: "عطلة منتصف السنة الدراسية",
    en: "Mid-Year School Holidays",
    datesFr: "24 – 31 janvier 2027",
    datesAr: "24 – 31 يناير 2027",
    datesEn: "Jan 24 – Jan 31, 2027",
  },
  {
    fr: "3ème période intermédiaire (Printemps)",
    ar: "العطلة البينية الثالثة",
    en: "3rd Mid-Term Break (Spring)",
    datesFr: "21 – 28 mars 2027",
    datesAr: "21 – 28 مارس 2027",
    datesEn: "Mar 21 – Mar 28, 2027",
  },
  {
    fr: "4ème période intermédiaire",
    ar: "العطلة البينية الرابعة",
    en: "4th Mid-Term Break",
    datesFr: "9 – 16 mai 2027",
    datesAr: "9 – 16 ماي 2027",
    datesEn: "May 9 – May 16, 2027",
  },
];

export default async function CalendarPage() {
  const locale = await getLocale();
  const isAr = locale === "ar";
  const lang = isAr ? "ar" : locale === "en" ? "en" : "fr";

  const copy = {
    fr: {
      eyebrow: "Année scolaire 2026–2027 · لائحة العطل المدرسية",
      h1: "Vacances scolaires Maroc 2026-2027 : toutes les dates",
      intro:
        "Dates officielles des vacances scolaires au Maroc 2026-2027 (Ministère de l'Éducation Nationale), jours fériés et examens du Bac et Brevet.",
      thFr: "Période de vacances (FR)",
      thAr: "العطلة المدرسية (AR)",
      thDates: "Dates",
      ctaCourses: "Devoirs et cours de révision",
      ctaBlog: "Guide complet 2026-2027",
    },
    ar: {
      eyebrow: "الموسم الدراسي 2026–2027 · Calendrier scolaire Maroc",
      h1: "لائحة العطل المدرسية 2026-2027 بالمغرب",
      intro:
        "التواريخ الرسمية للعطل المدرسية بالمغرب 2026-2027 وفق وزارة التربية الوطنية، الأعياد الوطنية ومواعيد امتحانات الباكالوريا والبروفي.",
      thFr: "Période (FR)",
      thAr: "العطلة المدرسية",
      thDates: "التاريخ",
      ctaCourses: "فروض ودروس المراجعة",
      ctaBlog: "الدليل الكامل 2026-2027",
    },
    en: {
      eyebrow: "Academic Year 2026–2027 · لائحة العطل المدرسية",
      h1: "Moroccan School Calendar 2026-2027 — Holidays & Exams",
      intro:
        "Official 2026-2027 Moroccan school vacation dates (Ministry of National Education), national holidays, and BAC & Brevet exam schedules.",
      thFr: "Holiday Period (FR)",
      thAr: "العطلة المدرسية (AR)",
      thDates: "Dates",
      ctaCourses: "Browse Homework & Courses",
      ctaBlog: "Full 2026-2027 Guide",
    },
  }[lang];

  return (
    <>
      <section
        dir={isAr ? "rtl" : "ltr"}
        className="max-w-[1100px] mx-auto px-5 sm:px-8 pt-24 md:pt-28 pb-6 text-[#1d1d1f]"
      >
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6e6e73] mb-2">
          {copy.eyebrow}
        </p>
        <h1 className="text-[24px] md:text-[32px] font-bold tracking-[-0.02em] leading-[1.18] mb-2.5">
          {copy.h1}
        </h1>
        <p className="text-[15px] leading-[1.55] text-[#6e6e73] mb-5 max-w-3xl">
          {copy.intro}
        </p>

        <div className="overflow-x-auto rounded-2xl border border-black/[0.08] bg-white shadow-sm">
          <table className={`w-full text-[14px] ${isAr ? "text-right" : "text-left"}`}>
            <thead className="bg-[#f5f5f7] text-[#6e6e73] text-[12px] uppercase tracking-[0.04em] font-semibold">
              <tr>
                <th className="px-5 py-3">{isAr ? copy.thAr : copy.thFr}</th>
                <th className="px-5 py-3">{isAr ? copy.thFr : copy.thAr}</th>
                <th className="px-5 py-3">{copy.thDates}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {HOLIDAY_ROWS.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#f5f5f7]/60 transition-colors">
                  <td className="px-5 py-3 font-medium text-[#1d1d1f]">
                    {isAr ? row.ar : lang === "en" ? row.en : row.fr}
                  </td>
                  <td className="px-5 py-3 text-[#6e6e73]" dir={isAr ? "ltr" : "rtl"}>
                    {isAr ? row.fr : row.ar}
                  </td>
                  <td className="px-5 py-3 font-medium text-[#1d1d1f] whitespace-nowrap">
                    {isAr ? row.datesAr : lang === "en" ? row.datesEn : row.datesFr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-3 mt-5 text-[14px]">
          <Link
            href="/courses"
            className="px-5 py-2.5 rounded-full bg-green text-white font-medium hover:bg-green/90 transition-colors"
          >
            {copy.ctaCourses}
          </Link>
          <Link
            href="/blog/calendrier-scolaire-maroc-2026-2027"
            className="px-5 py-2.5 rounded-full bg-[#f5f5f7] text-[#1d1d1f] font-medium hover:bg-black/[0.07] transition-colors"
          >
            {copy.ctaBlog}
          </Link>
        </div>
      </section>

      <CalendarClient />
    </>
  );
}
