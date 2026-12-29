import type { Metadata } from "next";
import { Cairo, Cormorant_Garamond, Amiri } from "next/font/google";
import "./globals.css";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthProvider } from "@/contexts/AuthContext";
import { SnackbarProvider } from "@/contexts/SnackbarContext";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale } from 'next-intl/server';
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import CookieBanner from "@/components/CookieBanner";
import { PageTransition } from "@/components/PageTransition";
import { VerifyDialog } from "@/components/VerifyDialog";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { MicrosoftClarity } from "@/components/MicrosoftClarity";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";

// Single font family — Cairo covers both Arabic and Latin scripts with 3 weights.
// Barlow Condensed and Instrument Sans were dropped (only used in unused
// FuturisticHero component) — saves ~9 woff2 requests, ~200ms FCP on mobile.
const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "700", "900"],
  display: "swap",
  adjustFontFallback: true,
});

const cormorant = Cormorant_Garamond({
  variable: "--font-literary",
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["italic"],
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-literary-ar",
  subsets: ["arabic"],
  weight: ["700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  const metaByLocale: Record<string, { title: string; description: string; ogLocale: string; alt: string }> = {
    fr: {
      title: "Udarsy – Cours, Exercices Corrigés et Examens au Maroc",
      description:
        "Découvrez Udarsy, votre plateforme éducative au Maroc. Accédez aux cours, exercices corrigés, devoirs PDF et examens pour primaire, collège et lycée.",
      ogLocale: "fr_MA",
      alt: "Udarsy — Plateforme éducative marocaine",
    },
    ar: {
      title: "Udarsy (يودرسي) – دروس، تمارين مصححة وامتحانات بالمغرب",
      description:
        "اكتشف يودرسي، منصتك التعليمية في المغرب. دروس، تمارين مصححة، فروض PDF وامتحانات للتعليم الابتدائي والإعدادي والثانوي.",
      ogLocale: "ar_MA",
      alt: "Udarsy — منصة التعلم المغربية",
    },
    en: {
      title: "Udarsy – Courses, Corrected Exercises & Exams in Morocco",
      description:
        "Discover Udarsy, your educational platform in Morocco. Access courses, corrected exercises, PDF homework and exams for Primary, Middle and High School.",
      ogLocale: "en_US",
      alt: "Udarsy — Moroccan Learning Platform",
    },
  };

  const m = metaByLocale[locale] || metaByLocale.fr;
  const ogAlternates = ["fr_MA", "ar_MA", "en_US"].filter((l) => l !== m.ogLocale);

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.udarsy.com"),
    title: {
      default: m.title,
      template: "%s | Udarsy",
    },
    description: m.description,
    keywords: [
      "udarsy", "يودرسي", "درسي", "bac maroc", "cours maroc", "exercices corrigés maroc",
      "examens nationaux bac", "brevet maroc", "lycée maroc", "collège maroc",
      "biof maroc", "soutien scolaire maroc", "تعليم مغربي", "دروس مغربية", "باكالوريا المغرب",
    ],
    authors: [{ name: "Udarsy" }],
    creator: "Udarsy",
    openGraph: {
      type: "website",
      locale: m.ogLocale,
      alternateLocale: ogAlternates,
      url: "/",
      siteName: "Udarsy",
      title: m.title,
      description: m.description,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: m.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: m.title,
      description: m.description,
      images: ["/og-image.png"],
      creator: "@udarsyschool",
    },
    alternates: {
      canonical: "/",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        {/* Preconnect to the R2 image origin so the hero card images don't pay
            DNS+TCP+TLS RTT before the first byte. Saves ~300ms LCP on mobile. */}
        <link rel="preconnect" href="https://files.udarsy.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://files.udarsy.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "EducationalOrganization",
                  "@id": "https://www.udarsy.com/#organization",
                  "name": "Udarsy",
                  "alternateName": ["يودرسي", "Udarsy Maroc"],
                  "url": "https://www.udarsy.com",
                  "logo": {
                    "@type": "ImageObject",
                    "@id": "https://www.udarsy.com/#logo",
                    "url": "https://www.udarsy.com/og-image.png",
                    "caption": "Udarsy — منصة التعلم المغربية",
                  },
                  "image": { "@id": "https://www.udarsy.com/#logo" },
                  "description": "Morocco's free educational platform for BAC and Brevet preparation. Provides lessons, interactive exercises, and model exams aligned with the Moroccan national curriculum.",
                  "foundingDate": "2021",
                  "areaServed": { "@type": "Country", "name": "Morocco" },
                  "addressCountry": "MA",
                  "inLanguage": ["ar", "fr", "en"],
                  "audience": {
                    "@type": "EducationalAudience",
                    "educationalRole": "student",
                  },
                  "knowsAbout": [
                    "BAC preparation Morocco",
                    "Brevet preparation Morocco",
                    "Moroccan national curriculum",
                    "Mathematics BAC Maroc",
                    "Physics Chemistry Morocco",
                    "Arabic language education Morocco",
                    "lycée marocain",
                    "préparation baccalauréat Maroc",
                  ],
                  "contactPoint": {
                    "@type": "ContactPoint",
                    "telephone": "+212642094671",
                    "email": "contact@udarsy.com",
                    "contactType": "customer support",
                    "areaServed": "MA",
                  },
                  "sameAs": [
                    "https://www.linkedin.com/in/udarsy/",
                    "https://twitter.com/udarsyschool",
                    "https://instagram.com/udarsy",
                    "https://facebook.com/udarsy",
                    "https://youtube.com/@udarsyschool",
                    "https://tiktok.com/@udarsyschool",
                  ],
                },
                {
                  "@type": "WebSite",
                  "@id": "https://www.udarsy.com/#website",
                  "url": "https://www.udarsy.com",
                  "name": "Udarsy",
                  "description": "Morocco's educational platform for BAC and Brevet preparation",
                  "publisher": { "@id": "https://www.udarsy.com/#organization" },
                  "inLanguage": ["ar", "fr", "en"],
                  "potentialAction": {
                    "@type": "SearchAction",
                    "target": {
                      "@type": "EntryPoint",
                      "urlTemplate": "https://www.udarsy.com/courses?q={search_term_string}",
                    },
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": "WebPage",
                  "@id": "https://www.udarsy.com/#webpage",
                  "url": "https://www.udarsy.com",
                  "name": locale === "ar"
                    ? "Udarsy — منصة التعلم المغربية"
                    : locale === "en"
                    ? "Udarsy — Free Moroccan Curriculum Courses, Exercises & BAC Exams"
                    : "Udarsy — Cours, Exercices et Examens BAC Maroc",
                  "description": locale === "ar"
                    ? "يودرسي — دروس مجانية، تمارين تفاعلية وامتحانات نموذجية وفق المنهج المغربي. للتلاميذ من الابتدائي إلى الباكالوريا في المغرب."
                    : locale === "en"
                    ? "Free Moroccan educational platform with lessons, interactive exercises, and national BAC & Brevet exams from Primary to High School."
                    : "Plateforme éducative marocaine gratuite : cours complets, exercices corrigés, examens nationaux et régionaux du Primaire au Baccalauréat.",
                  "isPartOf": { "@id": "https://www.udarsy.com/#website" },
                  "about": { "@id": "https://www.udarsy.com/#organization" },
                  "inLanguage": ["ar", "fr", "en"],
                  "breadcrumb": {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                      { "@type": "ListItem", "position": 1, "name": "Udarsy", "item": "https://www.udarsy.com" },
                    ],
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body className={`${cairo.variable} ${cormorant.variable} ${amiri.variable} font-cairo antialiased`} suppressHydrationWarning>
        {/* Google Analytics 4 — script injected after interactive, won't block render */}
        <GoogleAnalytics />
        <MicrosoftClarity />
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
              <SnackbarProvider>
                {/* AnalyticsProvider: activates page-view + scroll-depth + referral tracking */}
                <AnalyticsProvider>
                  <Navbar />
                  <main><PageTransition>{children}</PageTransition></main>
                  <LanguageSwitcher />
                  <Footer />
                  <CookieBanner />
                  <VerifyDialog />
                </AnalyticsProvider>
              </SnackbarProvider>
            </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
