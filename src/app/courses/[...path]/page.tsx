import { serverFetch } from "@/lib/serverFetch";
import type { ResolvedPath } from "@/services/data";
import CurriculumCatchAllClient from "./CurriculumCatchAllClient";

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

export default async function CurriculumCatchAllPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const segments = decodeSegments((await params).path ?? []);
  const resolved = await resolvePath(segments);

  let initialSubjects: any[] | undefined;
  let initialLessons: any[] | undefined;
  let initialLesson: any | undefined;

  if (resolved?.kind === "guidance" && resolved.chain.guidance?._id) {
    const res = await serverFetch<any[]>(`/data/subjects/${resolved.chain.guidance._id}`, { revalidate: 3600 });
    if (Array.isArray(res)) initialSubjects = res;
  } else if (resolved?.kind === "subject" && resolved.chain.subject?._id) {
    const res = await serverFetch<any[]>(`/data/lessons/${resolved.chain.subject._id}`, { revalidate: 3600 });
    if (Array.isArray(res)) initialLessons = res;
  } else if (resolved?.kind === "lesson" && resolved.chain.lesson?._id) {
    const res = await serverFetch<any>(`/data/lesson/${resolved.chain.lesson._id}`, { revalidate: 3600 });
    if (res && res._id) initialLesson = res;
  }

  return (
    <CurriculumCatchAllClient
      initialResolved={resolved}
      initialSubjects={initialSubjects}
      initialLessons={initialLessons}
      initialLesson={initialLesson}
    />
  );
}
