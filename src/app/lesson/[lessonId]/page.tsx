import { serverFetch } from "@/lib/serverFetch";
import LessonPageClient from "./LessonPageClient";

async function fetchInitialLesson(param: string) {
  let lesson = await serverFetch<Record<string, unknown> | null>(
    `/data/lesson/${encodeURIComponent(param)}`,
    { revalidate: 3600 }
  );
  if (!lesson || !(lesson as any)._id) {
    lesson = await serverFetch<Record<string, unknown> | null>(
      `/data/lesson/by-slug/${encodeURIComponent(param)}`,
      { revalidate: 3600 }
    );
  }
  return lesson && (lesson as any)._id ? lesson : undefined;
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const initialLesson = await fetchInitialLesson(lessonId);
  return <LessonPageClient lessonId={lessonId} initialLesson={initialLesson} />;
}
