import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import {
  GERMAN_PODCAST_EPISODES,
  getLevelMeta,
  getTopicMeta,
  getEpisodesForTopic,
  getEpisode,
  pickLocale,
  type SupportedLocale,
} from '../../../../_data/podcasts';
import { GermanBreadcrumb } from '../../../../_components/GermanBreadcrumb';
import PodcastPlayerClient from '../../../../_components/PodcastPlayerClient';
import '../../../../german.css';

interface Props {
  params: Promise<{ level: string; topic: string; slug: string }>;
}

export function generateStaticParams() {
  return GERMAN_PODCAST_EPISODES.map((ep) => ({
    level: ep.level,
    topic: ep.topic,
    slug: ep.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level, topic, slug } = await params;
  const episode = getEpisode(level, topic, slug);
  if (!episode) return {};

  return {
    title: `${episode.titleDe} (${episode.level} German Podcast)`,
    description: episode.subtitle.en,
    keywords: ['learn german', 'german podcast', episode.level, episode.topic, ...episode.tags],
    alternates: {
      canonical: `/german/${episode.level}/podcasts/${episode.topic}/${episode.slug}`,
    },
  };
}

const BREADCRUMB_COPY: Record<SupportedLocale, { german: string; podcasts: string }> = {
  en: { german: 'German', podcasts: 'Podcasts' },
  fr: { german: 'Allemand', podcasts: 'Podcasts' },
  ar: { german: 'الألمانية', podcasts: 'البودكاست' },
};

export default async function GermanPodcastEpisodePage({ params }: Props) {
  const { level, topic, slug } = await params;
  const levelMeta = getLevelMeta(level);
  const topicMeta = getTopicMeta(level, topic);
  const episode = getEpisode(level, topic, slug);

  if (!levelMeta || !topicMeta || !episode) {
    notFound();
  }

  const locale = pickLocale(await getLocale());
  const isRtl = locale === 'ar';
  const bc = BREADCRUMB_COPY[locale];

  const topicEpisodes = getEpisodesForTopic(episode.level, episode.topic);
  const idx = topicEpisodes.findIndex((e) => e.slug === episode.slug);
  const prevEpisodeSlug = idx > 0 ? topicEpisodes[idx - 1].slug : undefined;
  const nextEpisodeSlug =
    idx !== -1 && idx + 1 < topicEpisodes.length ? topicEpisodes[idx + 1].slug : undefined;

  return (
    <main
      className="min-h-screen bg-[#fafbfc] pt-8 md:pt-24 lg:pt-32 pb-32 px-[clamp(16px,5vw,48px)]"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        <GermanBreadcrumb
          items={[
            { label: bc.german, href: '/german' },
            { label: episode.level, href: `/german/${episode.level}` },
            { label: bc.podcasts, href: `/german/${episode.level}/podcasts` },
            { label: topicMeta.title[locale], href: `/german/${episode.level}/podcasts/${episode.topic}` },
            { label: episode.slug },
          ]}
          isRtl={isRtl}
        />

        <PodcastPlayerClient
          episode={episode}
          siteLocale={locale}
          prevEpisodeSlug={prevEpisodeSlug}
          nextEpisodeSlug={nextEpisodeSlug}
        />
      </div>
    </main>
  );
}
