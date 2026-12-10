import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import "./calendar.css";
import "../../styles/pickers.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.udarsy.com";

// --- 2026-2027 academic year dates ------------------------------------------
// Official Moroccan Ministry of National Education (MEN) 2026-2027 calendar.
const SCHOOL_YEAR = {
  label: "2026-2027",
  start: "2026-09-07",
  teacherStart: "2026-09-01",
  end: "2027-06-30",
  bacExamStart: "2027-06-14",
  bacExamEnd: "2027-06-19",
  brevetStart: "2027-06-07",
  brevetEnd: "2027-06-09",
  regionalBacStart: "2027-05-31",
  regionalBacEnd: "2027-06-04",
};

// Morocco operates on a 5-vacation schedule (4 intermédiaires/mi-année + été).
const HOLIDAYS = [
  { id: "inter-1", start: "2026-10-18", end: "2026-10-25", fr: "1ère période intermédiaire (Vacances d'automne)", ar: "العطلة البينية الأولى", en: "First mid-term break (Autumn)" },
  { id: "inter-2", start: "2026-12-06", end: "2026-12-13", fr: "2ème période intermédiaire", ar: "العطلة البينية الثانية", en: "Second mid-term break" },
  { id: "mid-year", start: "2027-01-24", end: "2027-01-31", fr: "Vacances de mi-année scolaire", ar: "عطلة منتصف السنة الدراسية", en: "Mid-year school holidays" },
  { id: "inter-3", start: "2027-03-21", end: "2027-03-28", fr: "3ème période intermédiaire (Printemps)", ar: "العطلة البينية الثالثة", en: "Third mid-term break (Spring)" },
  { id: "inter-4", start: "2027-05-09", end: "2027-05-16", fr: "4ème période intermédiaire", ar: "العطلة البينية الرابعة", en: "Fourth mid-term break" },
  { id: "summer", start: "2027-07-01", end: "2027-09-05", fr: "Grandes vacances d'été", ar: "العطلة الصيفية", en: "Summer holidays" },
];

const KEY_DATES = [
  { id: "teachers-start", date: SCHOOL_YEAR.teacherStart, fr: "Rentrée des enseignants", ar: "الدخول الإداري للمدرسين", en: "Teachers' return" },
  { id: "students-start", date: SCHOOL_YEAR.start, fr: "Rentrée scolaire des élèves", ar: "الدخول المدرسي للتلاميذ", en: "Students' first day" },
  { id: "unity-day", date: "2026-10-31", fr: "Fête de l'Unité", ar: "عيد الوحدة", en: "Unity Day" },
  { id: "green-march", date: "2026-11-06", fr: "Anniversaire de la Marche Verte", ar: "ذكرى المسيرة الخضراء", en: "Green March Anniversary" },
  { id: "independence-day", date: "2026-11-18", fr: "Fête de l'Indépendance", ar: "عيد الاستقلال", en: "Independence Day" },
  { id: "new-year", date: "2027-01-01", fr: "Nouvel An grégorien", ar: "رأس السنة الميلادية", en: "New Year's Day" },
  { id: "manifesto-day", date: "2027-01-11", fr: "Manifeste de l'Indépendance", ar: "تقديم وثيقة الاستقلال", en: "Independence Manifesto Day" },
  { id: "amazigh-new-year", date: "2027-01-14", fr: "Nouvel An amazigh (Idh Yennayer)", ar: "رأس السنة الأمازيغية", en: "Amazigh New Year (Yennayer)" },
  { id: "labour-day", date: "2027-05-01", fr: "Fête du Travail", ar: "عيد الشغل", en: "Labour Day" },
  { id: "regional-bac", date: SCHOOL_YEAR.regionalBacStart, fr: "Examens régionaux (1ère Bac)", ar: "الامتحانات الجهوية (الأولى باكالوريا)", en: "Regional exams (1st Bac)" },
  { id: "brevet", date: SCHOOL_YEAR.brevetStart, fr: "Examen normalisé du Brevet (3ème APIC)", ar: "الامتحان الموحد للبروفي (3 إعدادي)", en: "Brevet exam (3rd APIC)" },
  { id: "bac-national", date: SCHOOL_YEAR.bacExamStart, fr: "Examens nationaux du Baccalauréat", ar: "الامتحانات الوطنية للباكالوريا", en: "National BAC exams" },
  { id: "year-end", date: SCHOOL_YEAR.end, fr: "Fin de l'année scolaire", ar: "نهاية السنة الدراسية", en: "End of school year" },
];

// --- Metadata ---------------------------------------------------------------
// Repositioned to win the "calendrier scolaire maroc 2026-2027" query cluster
// while still serving the existing interactive calendar tool unchanged.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  const titles: Record<string, string> = {
    fr: `Calendrier scolaire Maroc ${SCHOOL_YEAR.label} — Vacances, examens, calendrier interactif`,
    ar: `التقويم المدرسي بالمغرب ${SCHOOL_YEAR.label} — العطل والامتحانات والتقويم التفاعلي`,
    en: `Moroccan School Calendar ${SCHOOL_YEAR.label} — Holidays, Exams, Interactive Calendar`,
  };
  const descriptions: Record<string, string> = {
    fr: `Calendrier scolaire ${SCHOOL_YEAR.label} au Maroc : 5 périodes de vacances, examens du Bac et du Brevet, fêtes nationales. Outil interactif pour organiser votre année scolaire.`,
    ar: `التقويم المدرسي ${SCHOOL_YEAR.label} بالمغرب: 5 فترات عطل، امتحانات الباكالوريا والبروفي، الأعياد الوطنية. أداة تفاعلية لتنظيم سنتك الدراسية.`,
    en: `Moroccan school calendar ${SCHOOL_YEAR.label}: 5 vacation periods, BAC and Brevet exams, national holidays. Interactive tool to plan your school year.`,
  };

  const title = titles[locale] || titles.fr;
  const description = descriptions[locale] || descriptions.fr;
  const url = `${SITE_URL}/calendar`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      type: "website",
      url,
      siteName: "Udarsy",
      images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/og-image.png`],
    },
    keywords: locale === "ar"
      ? ["التقويم المدرسي المغرب", "العطل المدرسية المغرب", "الدخول المدرسي 2026", "امتحانات الباكالوريا 2027"]
      : ["calendrier scolaire maroc", "vacances scolaires maroc", "rentree maroc 2026", "examens bac maroc 2027"],
  };
}

// --- JSON-LD ---------------------------------------------------------------
function getFaq(locale: string) {
  if (locale === "ar") return [
    { q: "متى الدخول المدرسي بالمغرب 2026؟", a: `الدخول الإداري للمدرسين: 1 شتنبر 2026. الدخول المدرسي للتلاميذ: 7 شتنبر 2026. التواريخ نهائية بعد نشر مذكرة وزارة التربية الوطنية.` },
    { q: "كم عدد العطل المدرسية في السنة بالمغرب 2026-2027؟", a: "5 فترات عطل رئيسية: العطلة البينية الأولى (18-25 أكتوبر 2026)، العطلة البينية الثانية (6-13 دجنبر 2026)، عطلة منتصف السنة الدراسية (24-31 يناير 2027)، العطلة البينية الثالثة (21-28 مارس 2027)، والعطلة البينية الرابعة (9-16 ماي 2027)، بالإضافة إلى العطلة الصيفية والأعياد الوطنية والدينية." },
    { q: "متى تبدأ امتحانات الباكالوريا 2027؟", a: `الامتحانات الوطنية للباكالوريا: 14-19 يونيو 2027. الامتحانات الجهوية للأولى باكالوريا: 31 ماي - 4 يونيو 2027. التواريخ مرتبطة بإصدار المذكرة الوزارية الرسمية.` },
    { q: "متى يجرى امتحان البروفي 2027؟", a: `الامتحان الموحد للبروفي (3 إعدادي): 7-9 يونيو 2027.` },
    { q: "هل تختلف تواريخ العطل بين الجهات؟", a: "لا، التقويم المدرسي موحد على المستوى الوطني للمدارس العمومية. المدارس الخاصة قد تعدّل بعض التواريخ مع احترام الإطار العام." },
  ];
  if (locale === "en") return [
    { q: "When does the Moroccan school year 2026 start?", a: "Teachers return: September 1, 2026. Students' first day: September 7, 2026. Final dates after the Ministry of National Education publishes its official memo." },
    { q: "How many school holidays per year in Morocco 2026-2027?", a: "Five main school breaks: 1st mid-term (Oct 18–25, 2026), 2nd mid-term (Dec 6–13, 2026), mid-year break (Jan 24–31, 2027), 3rd mid-term (Mar 21–28, 2027), and 4th mid-term (May 9–16, 2027), plus summer, national, and religious holidays." },
    { q: "When do the BAC 2027 exams start?", a: "National BAC exams: June 14-19, 2027. Regional 1st-BAC exams: May 31 - June 4, 2027. Final dates depend on the official ministerial memo." },
    { q: "When is the Brevet 2027?", a: "The standardized Brevet exam (3rd APIC): June 7-9, 2027." },
    { q: "Do holiday dates vary by region?", a: "No, the school calendar is unified nationally for public schools. Private schools may adjust within the general framework." },
  ];
  return [
    { q: "Quand est la rentrée scolaire au Maroc 2026 ?", a: "Rentrée des enseignants : 1er septembre 2026. Rentrée des élèves : 7 septembre 2026. Dates définitives après publication de la note ministérielle officielle." },
    { q: "Quelles sont les dates des vacances scolaires au Maroc 2026-2027 ?", a: "Les 5 périodes de vacances 2026-2027 : 1ère période intermédiaire (18–25 oct 2026), 2ème période intermédiaire (6–13 déc 2026), vacances de mi-année (24–31 janv 2027), 3ème période intermédiaire (21–28 mars 2027), et 4ème période intermédiaire (9–16 mai 2027), plus les fêtes nationales et religieuses." },
    { q: "Quand commencent les examens du Bac 2027 ?", a: "Examens nationaux (session normale) : 14-19 juin 2027. Examens régionaux 1ère Bac : 31 mai - 4 juin 2027. Dates définitives selon la note ministérielle officielle." },
    { q: "Quand a lieu le Brevet 2027 ?", a: "Examen normalisé du Brevet (3ème APIC) : 7-9 juin 2027." },
    { q: "Les dates de vacances varient-elles selon les régions ?", a: "Non, le calendrier scolaire est unifié au niveau national pour les écoles publiques. Les écoles privées peuvent ajuster dans le cadre général." },
  ];
}

function buildSchemas(locale: string) {
  const lang = locale === "ar" ? "ar" : locale === "en" ? "en" : "fr";
  const pageUrl = `${SITE_URL}/calendar`;

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Udarsy", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Calendar", item: pageUrl },
    ],
  };

  // Each holiday + key date becomes a discoverable Event in Google Events /
  // calendar-style rich results. Names are localized to the active locale so
  // the visible page copy and the schema stay consistent.
  const eventsGraph = {
    "@context": "https://schema.org",
    "@graph": [
      ...HOLIDAYS.map(h => ({
        "@type": "Event",
        "@id": `${pageUrl}#${h.id}`,
        name: h[lang],
        startDate: h.start,
        endDate: h.end,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
        location: { "@type": "Country", name: "Morocco" },
        organizer: {
          "@type": "GovernmentOrganization",
          name: "Ministère de l'Éducation Nationale (Maroc)",
        },
      })),
      ...KEY_DATES.map(d => ({
        "@type": "Event",
        "@id": `${pageUrl}#${d.id}`,
        name: d[lang],
        startDate: d.date,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
        location: { "@type": "Country", name: "Morocco" },
      })),
    ],
  };

  const faqEntries = getFaq(locale);
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqEntries.map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return [breadcrumb, eventsGraph, faq];
}

export default async function CalendarLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const schemas = buildSchemas(locale);
  return (
    <>
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }}
        />
      ))}
      {children}
    </>
  );
}
