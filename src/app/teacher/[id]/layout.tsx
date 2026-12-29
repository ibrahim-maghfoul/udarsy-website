import { serverFetch } from "@/lib/serverFetch";
import { extractObjectId, namedIdSlug } from "@/lib/slug";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.udarsy.com";

type TeacherProfile = {
  _id?: string;
  fullName?: string;
  displayName?: string;
  bio?: string;
  photoURL?: string;
  specialist?: string;
  specialization?: string;
  schoolName?: string;
  averageRating?: number;
  totalRatings?: number;
  isVerified?: boolean;
};

async function fetchTeacher(id: string): Promise<TeacherProfile | null> {
  const data = (await serverFetch<Record<string, unknown>>(`/teacher/profiles/${extractObjectId(id)}`, { revalidate: 3600 })) ?? null;
  if (!data) return null;
  return (data.teacher || data) as TeacherProfile;
}

function teacherName(t: TeacherProfile): string {
  return (t.displayName || t.fullName || "الأستاذ") as string;
}

function teacherSpec(t: TeacherProfile): string {
  return (t.specialization || t.specialist || "") as string;
}

// Metadata is defined in ./page.tsx (single source of truth using namedIdSlug).
// ProfilePage + Person + (optional) AggregateRating + BreadcrumbList.
// Person carries jobTitle / worksFor / nationality so Google can confidently
// associate the page with the entity. The Organization @id reference points
// back at the canonical Udarsy node defined in the root layout.
async function TeacherSchemas({ id }: { id: string }) {
  try {
    const teacher = await fetchTeacher(id);
    if (!teacher) return null;
    const name = teacherName(teacher);
    const spec = teacherSpec(teacher);
    const canonicalSlug = encodeURIComponent(namedIdSlug(name, extractObjectId(id)));
    const url = `${SITE_URL}/teacher/${canonicalSlug}`;
    const photo = typeof teacher.photoURL === "string" && teacher.photoURL.startsWith("http") ? teacher.photoURL : null;

    const person: Record<string, unknown> = {
      "@type": "Person",
      "@id": `${url}#person`,
      name,
      url,
      worksFor: { "@id": `${SITE_URL}/#organization` },
      knowsAbout: ["Moroccan curriculum", "BAC preparation", "Brevet preparation", spec].filter(Boolean),
      nationality: { "@type": "Country", name: "Morocco" },
    };
    if (spec) person.jobTitle = spec;
    if (teacher.bio) person.description = teacher.bio;
    if (photo) person.image = { "@type": "ImageObject", url: photo, width: 800, height: 800 };
    if (teacher.schoolName) {
      person.affiliation = { "@type": "EducationalOrganization", name: teacher.schoolName };
    }

    const graph: Record<string, unknown>[] = [
      {
        "@type": "ProfilePage",
        "@id": `${url}#profilepage`,
        url,
        name: `${name}${spec ? ` — ${spec}` : ""}`,
        mainEntity: { "@id": `${url}#person` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
        inLanguage: ["ar", "fr"],
      },
      person,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Udarsy", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Teachers", item: `${SITE_URL}/teacher` },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
    ];

    // AggregateRating only if there is at least one rating — empty ratings
    // count as a SD warning in Search Console (ratingValue=0 isn't valid).
    if (typeof teacher.averageRating === "number" && teacher.averageRating > 0 &&
        typeof teacher.totalRatings === "number" && teacher.totalRatings > 0) {
      person.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: teacher.averageRating,
        ratingCount: teacher.totalRatings,
        bestRating: 5,
        worstRating: 1,
      };
    }

    const jsonLd = { "@context": "https://schema.org", "@graph": graph };
    return (
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    );
  } catch {
    return null;
  }
}

export default async function TeacherProfileLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <TeacherSchemas id={id} />
      {children}
    </>
  );
}
