import { getLocale } from "next-intl/server";
import Link from "next/link";
import CalendarClient from "./CalendarClient";

const HOLIDAY_ROWS = [
  {
    fr: "1ère période intermédiaire (Vacances d'automne)",
    ar: "العطلة البينية الأولى",
    en: "1st Mid-Term Break (Autumn)",
    datesFr: "18 octobre – 25 octobre 2026",
    datesAr: "18 أكتوبر – 25 أكتوبر 2026",
    datesEn: "Oct 18 – Oct 25, 2026",
  },
  {
    fr: "2ème période intermédiaire",
    ar: "العطلة البينية الثانية",
    en: "2nd Mid-Term Break",
    datesFr: "6 décembre – 13 décembre 2026",
    datesAr: "6 دجنبر – 13 دجنبر 2026",
    datesEn: "Dec 6 – Dec 13, 2026",
  },
  {
    fr: "Vacances de mi-année scolaire",
    ar: "عطلة منتصف السنة الدراسية",
    en: "Mid-Year School Holidays",
    datesFr: "24 janvier – 31 janvier 2027",
    datesAr: "24 يناير – 31 يناير 2027",
    datesEn: "Jan 24 – Jan 31, 2027",
  },
  {
    fr: "3ème période intermédiaire (Printemps)",
    ar: "العطلة البينية الثالثة",
    en: "3rd Mid-Term Break (Spring)",
    datesFr: "21 mars – 28 mars 2027",
    datesAr: "21 مارس – 28 مارس 2027",
    datesEn: "Mar 21 – Mar 28, 2027",
  },
  {
    fr: "4ème période intermédiaire",
    ar: "العطلة البينية الرابعة",
    en: "4th Mid-Term Break",
    datesFr: "9 mai – 16 mai 2027",
    datesAr: "9 ماي – 16 ماي 2027",
    datesEn: "May 9 – May 16, 2027",
  },
];

export default async function CalendarPage() {
  const locale = await getLocale();
  const isAr = locale === "ar";
  const lang = isAr ? "ar" : locale === "en" ? "en" : "fr";

  const copy = {
    fr: {
      h1: "Calendrier scolaire Maroc 2026-2027 — Vacances et Examens",
      intro: "Consultez les dates officielles des vacances scolaires au Maroc 2026-2027 (Ministère de l'Éducation Nationale), jours fériés et examens du Bac et Brevet.",
      thPeriod: "Période de vacances",
      thDates: "Dates",
      ctaCourses: "Réviser les cours et examens BAC Maroc",
      ctaBlog: "Voir le guide complet 2026-2027",
    },
    ar: {
      h1: "التقويم المدرسي بالمغرب 2026-2027 — لائحة العطل والامتحانات",
      intro: "تعرّف على التواريخ الرسمية للعطل المدرسية بالمغرب 2026-2027 وفق وزارة التربية الوطنية، الأعياد الوطنية ومواعيد امتحانات الباكالوريا والبروفي.",
      thPeriod: "العطلة المدرسية",
      thDates: "التاريخ",
      ctaCourses: "تصفح الدروس والامتحانات الوطنية",
      ctaBlog: "قراءة الدليل الكامل 2026-2027",
    },
    en: {
      h1: "Moroccan School Calendar 2026-2027 — Holidays & Exams",
      intro: "Official 2026-2027 Moroccan school vacation dates (Ministry of National Education), national holidays, and BAC & Brevet exam schedules.",
      thPeriod: "Holiday Period",
      thDates: "Dates",
      ctaCourses: "Browse Moroccan Curriculum Courses",
      ctaBlog: "Read Full 2026-2027 Calendar Guide",
    },
  }[lang];

  return (
    <>
      <CalendarClient />

      <section
        dir={isAr ? "rtl" : "ltr"}
        className="max-w-5xl mx-auto px-5 py-10 mt-4 border-t border-green/10 text-dark"
      >
        <h1 className="text-xl md:text-2xl font-bold mb-2">{copy.h1}</h1>
        <p className="text-sm text-dark/70 mb-5">{copy.intro}</p>

        <div className="overflow-x-auto rounded-xl border border-green/15 bg-white">
          <table className="w-full text-sm text-left">
            <thead className="bg-green/5 text-dark/80 font-semibold">
              <tr>
                <th className="px-4 py-2.5">{copy.thPeriod}</th>
                <th className="px-4 py-2.5">{copy.thDates}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green/10">
              {HOLIDAY_ROWS.map((row, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2.5 font-medium">{row[lang]}</td>
                  <td className="px-4 py-2.5 text-dark/75">
                    {isAr ? row.datesAr : lang === "en" ? row.datesEn : row.datesFr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-3 mt-5 text-sm">
          <Link href="/courses" className="px-4 py-2 rounded-lg bg-green text-white font-semibold hover:bg-green/90 transition-colors">
            {copy.ctaCourses}
          </Link>
          <Link href="/blog/calendrier-scolaire-maroc-2026-2027" className="px-4 py-2 rounded-lg border border-green/25 text-green font-semibold hover:bg-green/5 transition-colors">
            {copy.ctaBlog}
          </Link>
        </div>
      </section>
    </>
  );
}
