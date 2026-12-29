import type { Metadata } from "next";
import { serverFetch } from "@/lib/serverFetch";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.udarsy.com";

type ServiceItem = {
  _id: string;
  title: string;
  description?: string;
  category?: string;
  content_blocks?: Array<{ type?: string; text?: string }>;
};

async function fetchService(id: string): Promise<ServiceItem | null> {
  try {
    const services = await serverFetch<ServiceItem[]>('/data/school-services', { revalidate: 3600 });
    if (!Array.isArray(services)) return null;
    return services.find((s) => s._id === id) ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const service = await fetchService(id);

  if (!service) {
    return {
      title: "Service scolaire",
      description: "Découvrez les services et ressources scolaires pour les élèves au Maroc sur Udarsy.",
      alternates: { canonical: `/services/${id}` },
    };
  }

  const fallbackBlockText = service.content_blocks
    ?.find((b) => b.type === "text" && b.text)
    ?.text?.trim();
  const rawDesc = service.description?.trim() || fallbackBlockText || "";
  const description = rawDesc
    ? rawDesc.slice(0, 160)
    : `${service.title} — معلومات وخدمات مدرسية للتلاميذ بالمغرب على منصة يودرسي (Udarsy).`;

  return {
    title: service.title,
    description,
    openGraph: {
      title: `${service.title} | Udarsy`,
      description,
      type: "article",
      url: `/services/${id}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.title} | Udarsy`,
      description,
    },
    alternates: { canonical: `/services/${id}` },
  };
}

export default async function ServiceDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = await fetchService(id);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Udarsy", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
      ...(service
        ? [{ "@type": "ListItem", position: 3, name: service.title, item: `${SITE_URL}/services/${id}` }]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {children}
    </>
  );
}
