import type { Metadata } from "next";
import { serverFetch } from "@/lib/serverFetch";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.udarsy.com";

// Mirrors the chain shape returned by GET /api/data/path-resolve.
type Node = { _id: string; title: string; slug: string };
type Guidance = Node & { implicit?: boolean };
type Chain = {
  school?: Node;
  level?: Node;
  guidance?: Guidance;
  subject?: Node;
  lesson?: Node;
};
type ResolvedPath = {
  kind: "school" | "level" | "guidance" | "subject" | "lesson";
  chain: Chain;
};

function decodeSegments(raw: string[]): string[] {
  return raw.map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
}

async function resolvePath(segments: string[]): Promise<ResolvedPath | null> {
  if (segments.length === 0) return null;
  const qs = segments.map((s) => `p=${encodeURIComponent(s)}`).join("&");
  return serverFetch<ResolvedPath>(`/data/path-resolve?${qs}`, { revalidate: 3600 });
}

// Self-referencing canonical built from the resolved chain's canonical slugs —
// the same hierarchical URL the rest of the site links to. Skips an implicit
// guidance segment exactly like services/data.ts → curriculumPath().
function chainCanonical(chain: Chain): string {
  const parts: string[] = [];
  if (chain.school) parts.push(chain.school.slug);
  if (chain.level) parts.push(chain.level.slug);
  if (chain.guidance && !chain.guidance.implicit) parts.push(chain.guidance.slug);
  if (chain.subject) parts.push(chain.subject.slug);
  if (chain.lesson) parts.push(chain.lesson.slug);
  return "/courses/" + parts.map(encodeURIComponent).join("/");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string[] }>;
}): Promise<Metadata> {
  const segments = decodeSegments((await params).path ?? []);
  // Fallback canonical points at the requested path itself, so even an
  // unresolved page never inherits the homepage canonical from the root layout.
  const requestedPath = "/courses/" + segments.map(encodeURIComponent).join("/");
  try {
    const resolved = await resolvePath(segments);
    if (!resolved) throw new Error("unresolved");
    const { kind, chain } = resolved;
    const canonical = chainCanonical(chain);

    let title: string;
    let description: string;
    const levelPart = chain.level?.title ? ` ${chain.level.title}` : "";
    const guidancePart = chain.guidance && !chain.guidance.implicit ? ` ${chain.guidance.title}` : "";
    const levelSuffix = levelPart ? ` (${chain.level?.title})` : "";
    switch (kind) {
      case "lesson":
        title = `${chain.lesson?.title} — ${chain.subject?.title ?? "Cours"}${levelPart}${guidancePart} | Cours, Exercices Corrigés PDF`;
        description = `${chain.lesson?.title} (${chain.subject?.title ?? ""}${levelPart}${guidancePart}) : cours complet, exercices corrigés, devoirs et examens PDF au Maroc. درس ${chain.lesson?.title}${levelSuffix} بالفيديوهات والتمارين المصححة والفروض على منصة يودرسي.`;
        break;
      case "subject":
        title = `${chain.subject?.title}${levelPart}${guidancePart} — Cours, Exercices Corrigés et Examens PDF Maroc`;
        description = `Cours, séries d'exercices corrigés, devoirs surveillés et examens de ${chain.subject?.title}${levelPart}${guidancePart} au Maroc (PDF & vidéos). دروس وتمارين مصححة وفروض وامتحانات ${chain.subject?.title}${levelSuffix} على منصة يودرسي.`;
        break;
      case "guidance":
        title = `${chain.guidance?.title}${levelSuffix} — Cours, Exercices Corrigés et Examens Maroc`;
        description = `Toutes les matières de ${chain.guidance?.title}${levelSuffix} : cours, exercices corrigés, devoirs et examens nationaux/régionaux PDF au Maroc. تصفح مواد ${chain.guidance?.title}${levelSuffix} بالدروس والتمارين والامتحانات على منصة يودرسي.`;
        break;
      case "level":
        title = `${chain.level?.title} — ${chain.school?.title ?? "Maroc"} : Cours, Exercices Corrigés et Examens`;
        description = `Filières, matières, cours, exercices corrigés, devoirs et examens de ${chain.level?.title} au Maroc. مسارات ومواد ودروس وتمارين وامتحانات ${chain.level?.title} على منصة يودرسي.`;
        break;
      default:
        title = `${chain.school?.title} — Cours, Exercices Corrigés et Examens Maroc`;
        description = `Niveaux, matières, cours, exercices corrigés et examens de ${chain.school?.title} au Maroc (PDF & vidéos). مستويات ومواد ودروس ${chain.school?.title} على منصة يودرسي.`;
    }

    return {
      title,
      description,
      openGraph: { title: title.replace(" — ", " | "), description, type: "website", url: canonical },
      alternates: { canonical },
    };
  } catch {
    return {
      title: "Cours — Udarsy",
      description: "اكتشف الدروس والتمارين والامتحانات على منصة درسي التعليمية المغربية.",
      alternates: { canonical: requestedPath },
    };
  }
}

async function buildCurriculumSchemas(segments: string[]): Promise<object[]> {
  try {
    const resolved = await resolvePath(segments);
    if (!resolved) return [];
    const { kind, chain } = resolved;
    const canonical = `${SITE_URL}${chainCanonical(chain)}`;

    // Breadcrumb from whatever depth resolved.
    const crumbs: { name: string; href: string }[] = [
      { name: "Udarsy", href: SITE_URL },
      { name: "Courses", href: `${SITE_URL}/courses` },
    ];
    const acc: Chain = {};
    if (chain.school) { acc.school = chain.school; crumbs.push({ name: chain.school.title, href: `${SITE_URL}${chainCanonical(acc)}` }); }
    if (chain.level) { acc.level = chain.level; crumbs.push({ name: chain.level.title, href: `${SITE_URL}${chainCanonical(acc)}` }); }
    if (chain.guidance && !chain.guidance.implicit) { acc.guidance = chain.guidance; crumbs.push({ name: chain.guidance.title, href: `${SITE_URL}${chainCanonical(acc)}` }); }
    if (chain.subject) { acc.subject = chain.subject; crumbs.push({ name: chain.subject.title, href: `${SITE_URL}${chainCanonical(acc)}` }); }
    if (chain.lesson) { acc.lesson = chain.lesson; crumbs.push({ name: chain.lesson.title, href: `${SITE_URL}${chainCanonical(acc)}` }); }

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: c.href,
      })),
    };

    const provider = {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: "Udarsy",
      url: SITE_URL,
    };

    const schemas: object[] = [breadcrumbSchema];

    if (kind === "subject" && chain.subject) {
      const lessons = await serverFetch<Node[]>(`/data/lessons/${chain.subject._id}`, { revalidate: 3600 });
      schemas.push({
        "@context": "https://schema.org",
        "@type": "Course",
        "@id": `${canonical}#course`,
        name: chain.subject.title,
        description: `اكتشف دروس ${chain.subject.title} بالفيديوهات والتمارين والامتحانات على منصة درسي. Découvrez les leçons de ${chain.subject.title} sur Udarsy.`,
        url: canonical,
        provider,
        inLanguage: ["ar", "fr"],
        educationalLevel: "secondary",
        hasPart: (lessons ?? []).map((l) => ({
          "@type": "Course",
          name: l.title,
          url: `${SITE_URL}${chainCanonical({ ...chain, lesson: l })}`,
        })),
      });
    } else if (kind === "lesson" && chain.lesson) {
      const lessonDetail = await serverFetch<any>(`/data/lesson/${chain.lesson._id}`, { revalidate: 3600 });
      schemas.push({
        "@context": "https://schema.org",
        "@type": "Course",
        "@id": `${canonical}#course`,
        name: chain.lesson.title,
        description: `درس ${chain.lesson.title} بالفيديوهات والتمارين والامتحانات على منصة درسي. Cours et exercices pour ${chain.lesson.title} sur Udarsy.`,
        url: canonical,
        provider,
        inLanguage: ["ar", "fr"],
        educationalLevel: "secondary",
        teaches: chain.lesson.title,
      });
      const videos = Array.isArray(lessonDetail?.videos) ? lessonDetail.videos : [];
      for (const v of videos.filter((x: any) => x && typeof x === "object").slice(0, 5)) {
        schemas.push({
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: v.title || chain.lesson.title,
          description: `فيديو شرح درس "${v.title || chain.lesson.title}" على منصة يودرسي — Vidéo du cours "${v.title || chain.lesson.title}" sur Udarsy.`,
          thumbnailUrl: v.thumbnail || `${SITE_URL}/og-image.png`,
          uploadDate: lessonDetail?.createdAt || "2025-09-01",
          ...(v.url ? { contentUrl: v.url, embedUrl: v.url } : {}),
          publisher: provider,
        });
      }
    } else if (kind === "guidance" && chain.guidance) {
      const subjects = await serverFetch<Node[]>(`/data/subjects/${chain.guidance._id}`, { revalidate: 3600 });
      schemas.push({
        "@context": "https://schema.org",
        "@type": "Course",
        "@id": `${canonical}#course`,
        name: chain.guidance.title,
        description: `تصفح مواد ${chain.guidance.title} على منصة درسي. Parcourez les matières de ${chain.guidance.title} sur Udarsy.`,
        url: canonical,
        provider,
        inLanguage: ["ar", "fr"],
        educationalLevel: "secondary",
      });
      schemas.push({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `${chain.guidance.title} — subjects`,
        numberOfItems: subjects?.length ?? 0,
        itemListElement: (subjects ?? []).map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: s.title,
          url: `${SITE_URL}${chainCanonical({ ...acc, subject: s })}`,
        })),
      });
    }

    return schemas;
  } catch {
    return [];
  }
}

async function CurriculumSchemas({ segments }: { segments: string[] }) {
  const schemas = await buildCurriculumSchemas(segments);
  if (schemas.length === 0) return null;
  return (
    <>
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
    </>
  );
}

export default async function CurriculumPathLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ path: string[] }>;
}) {
  const segments = decodeSegments((await params).path ?? []);
  return (
    <>
      <CurriculumSchemas segments={segments} />
      {children}
    </>
  );
}
