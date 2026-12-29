import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import { getPostsByLocale } from './_data';
import { getTranslations, getLocale } from 'next-intl/server';
import { BentoGridItem } from './BentoGridItem';
import './blog.css';

export const metadata: Metadata = {
  title: 'Blog — Guides, Conseils et Ressources Éducatives',
  description:
    "Guides de révision, conseils pour réussir le BAC, fonctionnalités Udarsy et actualités de l'éducation marocaine. Tout pour réussir votre année scolaire.",
  keywords: [
    'blog udarsy',
    'guides révision maroc',
    'conseils bac maroc',
    'éducation marocaine',
    'cours en ligne maroc',
  ],
  openGraph: {
    type: 'website',
    title: 'Blog Udarsy — Guides et Conseils Éducatifs',
    description:
      "Tout ce qu'il faut savoir pour réussir au Maroc : BAC, méthodes de révision et fonctionnalités de la plateforme.",
    images: [{ url: '/blog/qu-est-ce-que-udarsy.jpeg', width: 1024, height: 1024, alt: 'Blog Udarsy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog Udarsy',
    description: "Guides, conseils et ressources pour les élèves marocains.",
  },
  alternates: { canonical: '/blog' },
};

// Normal compact 3-column grid (uniform cards, image fully visible on top, titles never clipped).

export default async function BlogPage() {
  const [t, locale] = await Promise.all([
    getTranslations('Blog'),
    getLocale(),
  ]);

  const allPosts = getPostsByLocale(locale);
  const [featured, ...rest] = allPosts;

  const isRtl = locale === 'ar';
  const dateLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-US' : 'fr-MA';

  const blogListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Blog Udarsy',
    description: "Guides, conseils et ressources pédagogiques pour les élèves marocains.",
    url: 'https://www.udarsy.com/blog',
    publisher: {
      '@type': 'Organization',
      name: 'Udarsy',
      logo: { '@type': 'ImageObject', url: 'https://www.udarsy.com/favicon.svg' },
    },
    blogPost: allPosts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      description: p.description,
      datePublished: p.date,
      url: `https://www.udarsy.com/blog/${p.slug}`,
      image: p.coverImage,
      author: { '@type': 'Organization', name: 'Udarsy' },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogListJsonLd) }}
      />

      <main className="min-h-screen blog-croisement-bg pt-10 md:pt-24 lg:pt-28 pb-24 px-5 sm:px-8" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="max-w-[940px] mx-auto">

          {/* ── Editorial Header ── */}
          <header className="pb-10 md:pb-12 border-b border-black/[0.08]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6e6e73] mb-3">
              {t('pill')}
            </p>
            <h1 className="text-[34px] md:text-[48px] font-semibold tracking-[-0.025em] leading-[1.08] text-[#1d1d1f] max-w-2xl">
              {t('headline_1')} {t('headline_highlight')}
            </h1>
            <p className="mt-4 text-[17px] md:text-[19px] leading-[1.5] text-[#6e6e73] max-w-2xl font-normal">
              {t('subtitle')}
            </p>
          </header>

          {/* ── Featured Article ── */}
          {featured && (
            <section aria-label={t('featured_label')} className="py-8 border-b border-black/[0.08]">
              <article className="blog-contour-card">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="blog-contour-inner group flex flex-col sm:flex-row gap-5 items-stretch p-3.5 md:p-4"
                >
                  <div className="relative w-full sm:w-[220px] aspect-square shrink-0 rounded-xl overflow-hidden bg-white">
                    <Image
                      src={featured.coverImage ?? '/placeholder-blog.jpg'}
                      alt={featured.title}
                      fill
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                      sizes="(max-width: 640px) 100vw, 220px"
                      priority
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-center gap-2.5 px-1 md:px-2 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6e6e73]">
                      <span className="text-green">{featured.category}</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={featured.date}>
                        {new Date(featured.date).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
                      </time>
                    </div>
                    <h2 className="text-[20px] md:text-[23px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1d1d1f] group-hover:text-green transition-colors">
                      {featured.title}
                    </h2>
                    <p className="text-[14px] leading-[1.5] text-[#6e6e73] line-clamp-2">
                      {featured.excerpt}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[13px] font-medium text-green pt-0.5">
                      {t('read_article')}
                      <ChevronRight size={14} aria-hidden="true" className={`transition-transform duration-200 group-hover:translate-x-0.5 ${isRtl ? 'rotate-180' : ''}`} />
                    </span>
                  </div>
                </Link>
              </article>
            </section>
          )}

          {/* ── Article Grid ── */}
          {rest.length > 0 && (
            <section aria-label={t('all_articles')} className="py-10">
              <h2 className="text-[20px] md:text-[22px] font-semibold tracking-[-0.02em] text-[#1d1d1f] mb-6">
                {t('all_articles')}
              </h2>
              <ul
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 list-none p-0 items-stretch"
                role="list"
              >
                {rest.map((post, index) => (
                  <BentoGridItem
                    key={post.slug}
                    className="flex flex-col"
                    direction="bottom"
                    delay={Math.min(index * 0.06, 0.3)}
                  >
                    <article className="blog-contour-card h-full w-full">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="blog-contour-inner group flex flex-col h-full w-full"
                      >
                        <div className="relative w-full aspect-square overflow-hidden bg-white flex-shrink-0">
                          <Image
                            src={post.coverImage ?? '/placeholder-blog.jpg'}
                            alt={post.title}
                            fill
                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                          />
                        </div>

                        <div className="p-3.5 flex flex-col justify-between flex-1 min-w-0 gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#6e6e73] mb-1">
                              <span className="text-[#1d1d1f]">{post.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{post.readTime}</span>
                            </div>
                            <h3 className="text-[14.5px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#1d1d1f] group-hover:text-green transition-colors line-clamp-2">
                              {post.title}
                            </h3>
                            <p className="mt-1 text-[12px] leading-[1.45] text-[#6e6e73] line-clamp-2">
                              {post.excerpt}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-1.5 text-[11px] text-[#86868b]">
                            <time dateTime={post.date}>
                              {new Date(post.date).toLocaleDateString(dateLocale, {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </time>
                            <span className="inline-flex items-center gap-0.5 text-green font-medium">
                              {t('read')}
                              <ChevronRight size={12} aria-hidden="true" className={isRtl ? 'rotate-180' : ''} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </article>
                  </BentoGridItem>
                ))}
              </ul>
            </section>
          )}

          {/* ── Minimalist CTA Band ── */}
          <aside className="mt-4 rounded-2xl bg-[#f5f5f7] px-7 py-9 md:px-12 md:py-11 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6e6e73]">
                {t('cta_ready')}
              </p>
              <p className="text-[22px] md:text-[26px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1d1d1f]">
                {t('cta_headline')} {t('cta_headline_highlight')}
              </p>
            </div>
            <Link
              href="/signup"
              className="flex-shrink-0 px-6 py-3 rounded-full bg-[#1d1d1f] text-white font-medium text-[14px] hover:bg-[#1d1d1f]/85 transition-colors"
            >
              {t('cta_btn')}
            </Link>
          </aside>

        </div>
      </main>
    </>
  );
}
