import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import { Headphones, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { GERMAN_LEVELS, pickLocale, type SupportedLocale } from './_data/podcasts';
import { GermanBreadcrumb } from './_components/GermanBreadcrumb';
import './german.css';

export const metadata: Metadata = {
  title: 'Learn German by Listening — CEFR A1 to C2 Podcasts',
  description:
    'Learn German step by step from A1 to C2 with interactive podcasts, synced transcripts, vocabulary cards, and mini quizzes on Udarsy.',
  alternates: { canonical: '/german' },
};

const COPY: Record<
  SupportedLocale,
  {
    pill: string;
    heading: string;
    highlight: string;
    subtitle: string;
    exploreCta: string;
    comingSoon: string;
    breadcrumbGerman: string;
  }
> = {
  en: {
    pill: 'German Audio Learning • A1–C2',
    heading: 'Learn German with ',
    highlight: 'Interactive Podcasts',
    subtitle:
      'Choose your CEFR level from A1 to C2, pick a topic you enjoy, and listen with synced transcripts, vocabulary cards, and quizzes.',
    exploreCta: 'Open Level',
    comingSoon: 'Coming Soon',
    breadcrumbGerman: 'German',
  },
  fr: {
    pill: 'Apprendre l’Allemand • A1–C2',
    heading: 'Apprenez l’allemand avec des ',
    highlight: 'Podcasts Interactifs',
    subtitle:
      'Choisissez votre niveau CECRL de A1 à C2, sélectionnez un thème et écoutez avec transcription synchronisée, vocabulaire et quiz.',
    exploreCta: 'Ouvrir le niveau',
    comingSoon: 'Bientôt disponible',
    breadcrumbGerman: 'Allemand',
  },
  ar: {
    pill: 'تعلّم الألمانية بالاستماع • A1–C2',
    heading: 'تعلّم الألمانية عبر ',
    highlight: 'بودكاست تفاعلي',
    subtitle:
      'اختر مستواك من A1 إلى C2، ثم اختر الموضوع المفضل لديك واستمع مع نص متزامن، مفردات واختبارات قصيرة.',
    exploreCta: 'افتح المستوى',
    comingSoon: 'قريباً',
    breadcrumbGerman: 'الألمانية',
  },
};

export default async function GermanHubPage() {
  const locale = pickLocale(await getLocale());
  const isRtl = locale === 'ar';
  const copy = COPY[locale];

  return (
    <main
      className="min-h-screen bg-[#fafbfc] pt-8 md:pt-24 lg:pt-32 pb-32 px-[clamp(16px,5vw,48px)]"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="max-w-6xl mx-auto space-y-10">
        <GermanBreadcrumb items={[{ label: copy.breadcrumbGerman }]} isRtl={isRtl} />

        <header className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green/10 text-green-deep text-xs font-extrabold uppercase tracking-wider">
            <Headphones size={14} aria-hidden="true" />
            <span>{copy.pill}</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-black text-dark leading-tight">
            {copy.heading}
            <span className="text-green">{copy.highlight}</span>
          </h1>
          <p className="text-base text-dark/65 leading-relaxed">{copy.subtitle}</p>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {GERMAN_LEVELS.map((lvl) => {
            if (!lvl.available) {
              return (
                <div
                  key={lvl.code}
                  className="rounded-[10px] bg-white/70 border border-green/10 p-6 opacity-75 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-gray-100 text-dark/55 text-xs font-black">
                        {lvl.code}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-dark/40">
                        <Lock size={13} aria-hidden="true" />
                        {copy.comingSoon}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-dark/70">
                      {lvl.code} — {lvl.name[locale]}
                    </h2>
                    <p className="text-sm text-dark/50 leading-relaxed">
                      {lvl.description[locale]}
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={lvl.code}
                href={`/german/${lvl.code}/podcasts`}
                className="german-card p-6 flex flex-col justify-between gap-5 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-green/10 text-green-deep text-xs font-black">
                      {lvl.badge}
                    </span>
                    <Sparkles size={16} className="text-green" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl font-black text-dark group-hover:text-green-deep transition-colors">
                    {lvl.code} — {lvl.name[locale]}
                  </h2>
                  <p className="text-base text-dark/65 leading-relaxed">
                    {lvl.description[locale]}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 text-sm font-extrabold text-green-deep">
                  <span>{copy.exploreCta}</span>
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
