import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { Laugh, Coffee, Plane, Sparkles, ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import {
  GERMAN_LEVELS,
  getLevelMeta,
  getTopicsForLevel,
  getEpisodesForTopic,
  pickLocale,
  type SupportedLocale,
  type PodcastTopic,
} from '../../_data/podcasts';
import { GermanBreadcrumb } from '../../_components/GermanBreadcrumb';
import '../../german.css';

interface Props {
  params: Promise<{ level: string }>;
}

export function generateStaticParams() {
  return GERMAN_LEVELS.filter((l) => l.available).map((l) => ({ level: l.code }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level } = await params;
  const meta = getLevelMeta(level);
  if (!meta) return {};
  return {
    title: `German ${meta.code} Podcasts — Choose a Topic`,
    description: `Browse German ${meta.code} podcast topics and learn through engaging listening stories.`,
    alternates: { canonical: `/german/${meta.code}/podcasts` },
  };
}

function TopicIcon({ name }: { name: PodcastTopic['iconName'] }) {
  switch (name) {
    case 'laugh':
      return <Laugh size={22} aria-hidden="true" />;
    case 'coffee':
      return <Coffee size={22} aria-hidden="true" />;
    case 'plane':
      return <Plane size={22} aria-hidden="true" />;
    default:
      return <Sparkles size={22} aria-hidden="true" />;
  }
}

const COPY: Record<
  SupportedLocale,
  {
    german: string;
    podcasts: string;
    back: string;
    heading: string;
    subtitle: string;
    episodesCount: string;
    openTopic: string;
    comingSoon: string;
  }
> = {
  en: {
    german: 'German',
    podcasts: 'Podcasts',
    back: 'Back to Level',
    heading: 'Podcast Topics',
    subtitle: 'Pick a category to start listening and practicing.',
    episodesCount: 'episode(s)',
    openTopic: 'Listen now',
    comingSoon: 'Coming Soon',
  },
  fr: {
    german: 'Allemand',
    podcasts: 'Podcasts',
    back: 'Retour au niveau',
    heading: 'Thèmes de Podcasts',
    subtitle: 'Choisissez une catégorie pour commencer à écouter et pratiquer.',
    episodesCount: 'épisode(s)',
    openTopic: 'Écouter',
    comingSoon: 'Bientôt disponible',
  },
  ar: {
    german: 'الألمانية',
    podcasts: 'البودكاست',
    back: 'العودة إلى المستوى',
    heading: 'مواضيع البودكاست',
    subtitle: 'اختر موضوعاً لتبدأ الاستماع والتدريب.',
    episodesCount: 'حلقات',
    openTopic: 'استمع الآن',
    comingSoon: 'قريباً',
  },
};

export default async function GermanPodcastTopicsPage({ params }: Props) {
  const { level } = await params;
  const meta = getLevelMeta(level);
  if (!meta) notFound();

  const locale = pickLocale(await getLocale());
  const isRtl = locale === 'ar';
  const copy = COPY[locale];
  const topics = getTopicsForLevel(meta.code);

  return (
    <main
      className="min-h-screen bg-[#fafbfc] pt-8 md:pt-24 lg:pt-32 pb-32 px-[clamp(16px,5vw,48px)]"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <GermanBreadcrumb
          items={[
            { label: copy.german, href: '/german' },
            { label: meta.code, href: `/german/${meta.code}` },
            { label: copy.podcasts },
          ]}
          isRtl={isRtl}
        />

        <div>
          <Link href={`/german/${meta.code}`} className={`btn-back mb-4 ${isRtl ? 'rtl flex-row-reverse' : ''}`}>
            <ArrowLeft size={15} className={`btn-back-arrow ${isRtl ? 'rotate-180' : ''}`} />
            <span>{copy.back}</span>
          </Link>

          <h1 className="text-2xl md:text-4xl font-black text-dark leading-tight">
            {meta.code} <span className="text-green">{copy.heading}</span>
          </h1>
          <p className="text-base text-dark/65 mt-2 max-w-2xl leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {topics.map((topic) => {
            const count = getEpisodesForTopic(meta.code, topic.slug).length;
            if (!topic.available) {
              return (
                <div
                  key={topic.slug}
                  className="rounded-[10px] bg-white/70 border border-green/10 p-6 opacity-75 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-[10px] bg-gray-100 text-dark/45 flex items-center justify-center">
                        <TopicIcon name={topic.iconName} />
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-dark/40">
                        <Lock size={13} aria-hidden="true" />
                        {copy.comingSoon}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-dark/70">{topic.title[locale]}</h2>
                    <p className="text-sm text-dark/50 leading-relaxed">{topic.description[locale]}</p>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={topic.slug}
                href={`/german/${meta.code}/podcasts/${topic.slug}`}
                className="german-card p-6 flex flex-col justify-between gap-5 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-[10px] bg-green/10 text-green-deep flex items-center justify-center">
                      <TopicIcon name={topic.iconName} />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#f0faf5] border border-green/20 text-xs font-bold text-green-deep">
                      {count} {copy.episodesCount}
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-dark group-hover:text-green-deep transition-colors">
                    {topic.title[locale]}
                  </h2>
                  <p className="text-base text-dark/65 leading-relaxed">
                    {topic.description[locale]}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 text-sm font-extrabold text-green-deep">
                  <span>{copy.openTopic}</span>
                  <ArrowRight
                    size={16}
                    className={`transition-transform group-hover:translate-x-1 ${
                      isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''
                    }`}
                  />
                </div>
              </Link>
            );
          })}
        </section>
      </div>
    </main>
  );
}
