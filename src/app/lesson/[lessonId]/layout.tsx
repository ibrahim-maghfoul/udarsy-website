import type { Metadata } from "next";
import { serverFetch } from "@/lib/serverFetch";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.udarsy.com";

function hreflang(url: string) {
  return { fr: url, ar: url, en: url, "x-default": url };
}

// Try id first (canonical); fall back to slug for legacy URLs.
async function fetchLessonForMeta(param: string) {
  let lesson = await serverFetch<Record<string, unknown> | null>(`/data/lesson/${param}`, { revalidate: 3600 });
  if (!lesson || !(lesson as any)._id) {
    lesson = await serverFetch<Record<string, unknown> | null>(`/data/lesson/by-slug/${param}`, { revalidate: 3600 });
  }
  return lesson;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const param = (await params).lessonId;
  try {
    const lesson = await fetchLessonForMeta(param);
    if (!lesson) throw new Error("Not found");
    const title = (lesson.title as string) || "درس";
    const canonicalId = ((lesson as any)._id as string) ?? param;
    return {
      title,
      description: `تعلم درس "${title}" — دروس، تمارين وامتحانات على منصة درسي. Apprenez "${title}" avec cours, exercices et examens sur Udarsy.`,
      openGraph: {
        title: `${title} | Udarsy`,
        description: `دروس وتمارين لـ "${title}" على منصة درسي.`,
        type: "article",
        url: `/lesson/${canonicalId}`,
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | Udarsy`,
        description: `دروس وتمارين لـ "${title}" على منصة درسي.`,
      },
      alternates: { canonical: `/lesson/${canonicalId}` },
    };
  } catch {
    const selfPath = `/lesson/${encodeURIComponent(param)}`;
    return {
      title: "الدرس — Udarsy",
      description: "اكتشف دروس وتمارين منصة درسي التعليمية المغربية.",
      alternates: { canonical: selfPath },
    };
  }
}

async function LessonSchemas({ slug }: { slug: string }) {
  try {
    const lesson = await fetchLessonForMeta(slug);
    if (!lesson) return null;
    const canonicalId = ((lesson as any)._id as string) ?? slug;
    const lessonUrl = `${SITE_URL}/lesson/${canonicalId}`;

    const courseSchema = {
      "@context": "https://schema.org",
      "@type": "Course",
      "@id": `${lessonUrl}#course`,
      name: lesson.title,
      description: `دروس وتمارين لـ "${lesson.title}" على منصة درسي. Cours et exercices pour "${lesson.title}" sur Udarsy.`,
      url: lessonUrl,
      provider: {
        "@type": "EducationalOrganization",
        "@id": `${SITE_URL}/#organization`,
        name: "Udarsy",
        url: SITE_URL,
      },
      inLanguage: ["ar", "fr"],
      educationalLevel: "secondary",
      teaches: lesson.title,
      isPartOf: { "@id": `${SITE_URL}/courses#website` },
    };

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Udarsy", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Courses", item: `${SITE_URL}/courses` },
        { "@type": "ListItem", position: 3, name: lesson.title as string, item: lessonUrl },
      ],
    };

    const videos = Array.isArray((lesson as any).videos) ? (lesson as any).videos : [];
    const videoSchemas = videos
      .filter((v: any) => v && typeof v === "object" && (v.title || lesson.title))
      .slice(0, 5)
      .map((v: any) => ({
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: v.title || (lesson.title as string),
        description: `فيديو شرح درس "${v.title || lesson.title}" على منصة يودرسي — Vidéo du cours "${v.title || lesson.title}" sur Udarsy.`,
        thumbnailUrl: v.thumbnail || `${SITE_URL}/og-image.png`,
        uploadDate: (lesson as any).createdAt || "2025-09-01",
        ...(v.url ? { contentUrl: v.url, embedUrl: v.url } : {}),
        publisher: {
          "@type": "EducationalOrganization",
          "@id": `${SITE_URL}/#organization`,
          name: "Udarsy",
          url: SITE_URL,
        },
      }));

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        {videoSchemas.map((vs: object, idx: number) => (
          <script key={idx} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(vs) }} />
        ))}
      </>
    );
  } catch {
    return null;
  }
}

export default async function LessonLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  return (
    <>
      <LessonSchemas slug={lessonId} />
      {children}
    </>
  );
}
