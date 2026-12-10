import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { Headphones, BookOpen, ArrowRight, ArrowLeft, Lock } from 'lucide-react';
import { GERMAN_LEVELS, getLevelMeta, getTopicsForLevel, pickLocale, type SupportedLocale } from '../_data/podcasts';
import { GermanBreadcrumb } from '../_components/GermanBreadcrumb';
import '../german.css';

interface Props {
  params: Promise<{ level: string }>;
}

export function generateStaticParams() {
  return GERMAN_LEVELS.map((l) => ({ level: l.code }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level } = await params;
  const meta = getLevelMeta(level);
  if (!meta) return {};
  return {
    title: `German ${meta.code} (${meta.name.en}) — Podcasts & Resources`,
    description: meta.description.en,
    alternates: { canonical: `/german/${meta.code}` },
  };
}

const COPY: Record<
  SupportedLocale,
  {
    german: string;
    back: string;
    podcastsTitle: string;
    podcastsDesc: string;
    openPodcasts: string;
    readingTitle: string;
    readingDesc: string;
    comingSoon: string;
  }
> = {
  en: {
    german: 'German',
    back: 'All Levels',
    podcastsTitle: 'Podcasts',
    podcastsDesc: 'Listen to entertaining German audio stories organized by topic with synced transcripts.',
    openPodcasts: 'Browse Podcast Topics',
    readingTitle: 'Short Stories & Grammar',
    readingDesc: 'Interactive reading & grammar drills tailored for this level.',
    comingSoon: 'Coming Soon',
  },
  fr: {
    german: 'Allemand',
    back: 'Tous les niveaux',
    podcastsTitle: 'Podcasts',
    podcastsDesc: 'Écoutez des histoires audio en allemand classées par thème avec transcription synchronisée.',
    openPodcasts: 'Explorer les thèmes',
    readingTitle: 'Lectures & Grammaire',
    readingDesc: 'Exercices interactifs de lecture et grammaire pour ce niveau.',
    comingSoon: 'Bientôt disponible',
  },
  ar: {
    german: 'الألمانية',
    back: 'كل المستويات',
    podcastsTitle: 'البودكاست',
    podcastsDesc: 'استمع إلى قصص صوتية ألمانية ممتعة مصنفة حسب الموضوع مع نص متزامن.',
    openPodcasts: 'تصفح مواضيع البودكاست',
    readingTitle: 'قصص قصيرة وقواعد',
    readingDesc: 'تمارين قراءة وقواعد تفاعلية مخصصة لهذا المستوى.',
    comingSoon: 'قريباً',
  },
};

export default async function GermanLevelPage({ params }: Props) {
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
            { label: meta.code },
          ]}
          isRtl={isRtl}
        />

        <div>
          <Link href="/german" className={`btn-back mb-4 ${isRtl ? 'rtl flex-row-reverse' : ''}`}>
            <ArrowLeft size={15} className={`btn-back-arrow ${isRtl ? 'rotate-180' : ''}`} />
            <span>{copy.back}</span>
          </Link>

          <h1 className="text-2xl md:text-4xl font-black text-dark leading-tight">
            German {meta.code} — <span className="text-green">{meta.name[locale]}</span>
          </h1>
          <p className="text-base text-dark/65 mt-2 max-w-2xl leading-relaxed">
            {meta.description[locale]}
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link
            href={`/german/${meta.code}/podcasts`}
            className="german-card p-6 flex flex-col justify-between gap-5 group"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-[10px] bg-green/10 text-green-deep flex items-center justify-center">
                <Headphones size={22} aria-hidden="true" />
              </div>
              <h2 className="text-xl font-black text-dark group-hover:text-green-deep transition-colors">
                {copy.podcastsTitle}
              </h2>
              <p className="text-base text-dark/65 leading-relaxed">{copy.podcastsDesc}</p>
            </div>

            <div className="flex items-center justify-between text-sm font-extrabold text-green-deep">
              <span>{copy.openPodcasts} ({topics.filter((t) => t.available).length || topics.length})</span>
              <ArrowRight
                size={16}
                className={`transition-transform group-hover:translate-x-1 ${
                  isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''
                }`}
              />
            </div>
          </Link>

          <div className="rounded-[10px] bg-white/70 border border-green/10 p-6 opacity-75 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-[10px] bg-gray-100 text-dark/45 flex items-center justify-center">
                  <BookOpen size={22} aria-hidden="true" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-dark/40">
                  <Lock size={13} aria-hidden="true" />
                  {copy.comingSoon}
                </span>
              </div>
              <h2 className="text-xl font-black text-dark/70">{copy.readingTitle}</h2>
              <p className="text-sm text-dark/50 leading-relaxed">{copy.readingDesc}</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
