import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { Play, Clock, ArrowLeft, Headphones } from 'lucide-react';
import {
  GERMAN_PODCAST_TOPICS,
  getLevelMeta,
  getTopicMeta,
  getEpisodesForTopic,
  pickLocale,
  type SupportedLocale,
} from '../../../_data/podcasts';
import { GermanBreadcrumb } from '../../../_components/GermanBreadcrumb';
import '../../../german.css';

interface Props {
  params: Promise<{ level: string; topic: string }>;
}

export function generateStaticParams() {
  return GERMAN_PODCAST_TOPICS.filter((t) => t.available).map((t) => ({
    level: t.level,
    topic: t.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level, topic } = await params;
  const levelMeta = getLevelMeta(level);
  const topicMeta = getTopicMeta(level, topic);
  if (!levelMeta || !topicMeta) return {};
  return {
    title: `${levelMeta.code} German Podcasts: ${topicMeta.title.en}`,
    description: topicMeta.description.en,
    alternates: { canonical: `/german/${levelMeta.code}/podcasts/${topicMeta.slug}` },
  };
}

const COPY: Record<
  SupportedLocale,
  {
    german: string;
    podcasts: string;
    back: string;
    episodePrefix: string;
    listenNow: string;
    linesCount: string;
  }
> = {
  en: {
    german: 'German',
    podcasts: 'Podcasts',
    back: 'All Topics',
    episodePrefix: 'Episode',
    listenNow: 'Start listening',
    linesCount: 'sentences',
  },
  fr: {
    german: 'Allemand',
    podcasts: 'Podcasts',
    back: 'Tous les thèmes',
    episodePrefix: 'Épisode',
    listenNow: 'Écouter l’épisode',
    linesCount: 'phrases',
  },
  ar: {
    german: 'الألمانية',
    podcasts: 'البودكاست',
    back: 'كل المواضيع',
    episodePrefix: 'الحلقة',
    listenNow: 'ابدأ الاستماع',
    linesCount: 'جمل',
  },
};

export default async function GermanTopicEpisodesPage({ params }: Props) {
  const { level, topic } = await params;
  const levelMeta = getLevelMeta(level);
  const topicMeta = getTopicMeta(level, topic);
  if (!levelMeta || !topicMeta) notFound();

  const locale = pickLocale(await getLocale());
  const isRtl = locale === 'ar';
  const copy = COPY[locale];
  const episodes = getEpisodesForTopic(levelMeta.code, topicMeta.slug);

  return (
    <main
      className="min-h-screen bg-[#fafbfc] pt-8 md:pt-24 lg:pt-32 pb-32 px-[clamp(16px,5vw,48px)]"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="max-w-5xl mx-auto space-y-8">
        <GermanBreadcrumb
          items={[
            { label: copy.german, href: '/german' },
            { label: levelMeta.code, href: `/german/${levelMeta.code}` },
            { label: copy.podcasts, href: `/german/${levelMeta.code}/podcasts` },
            { label: topicMeta.title[locale] },
          ]}
          isRtl={isRtl}
        />

        <div>
          <Link
            href={`/german/${levelMeta.code}/podcasts`}
            className={`btn-back mb-4 ${isRtl ? 'rtl flex-row-reverse' : ''}`}
          >
            <ArrowLeft size={15} className={`btn-back-arrow ${isRtl ? 'rotate-180' : ''}`} />
            <span>{copy.back}</span>
          </Link>

          <h1 className="text-2xl md:text-4xl font-black text-dark leading-tight">
            {levelMeta.code} • <span className="text-green">{topicMeta.title[locale]}</span>
          </h1>
          <p className="text-base text-dark/65 mt-2 max-w-2xl leading-relaxed">
            {topicMeta.description[locale]}
          </p>
        </div>

        <section className="space-y-4">
          {episodes.map((ep) => (
            <Link
              key={ep.slug}
              href={`/german/${ep.level}/podcasts/${ep.topic}/${ep.slug}`}
              className="german-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 group"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green/10 text-green-deep text-xs font-extrabold">
                    <Headphones size={12} aria-hidden="true" />
                    {copy.episodePrefix} #{ep.episodeNumber}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-dark/50">
                    <Clock size={12} aria-hidden="true" />
                    {ep.durationLabel}
                  </span>
                  <span className="text-xs font-bold text-dark/45">
                    • {ep.transcript.length} {copy.linesCount}
                  </span>
                </div>

                <h2 className="text-xl font-black text-dark group-hover:text-green-deep transition-colors" dir="ltr" lang="de">
                  {ep.titleDe}
                </h2>
                <p className="text-sm font-bold text-green-deep">{ep.title[locale]}</p>
                <p className="text-base text-dark/65 leading-relaxed">{ep.subtitle[locale]}</p>
              </div>

              <div className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-green-deep group-hover:bg-green text-white text-sm font-bold shadow-sm transition-colors self-start md:self-center">
                <Play size={16} />
                <span>{copy.listenNow}</span>
              </div>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
