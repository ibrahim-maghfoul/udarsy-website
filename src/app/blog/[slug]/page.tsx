import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { getPostByLocale, getPostsByLocale, getAllSlugs, type Block } from '../_data';
import { getTranslations, getLocale } from 'next-intl/server';
import '../blog.css';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const post = getPostByLocale(locale, slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: 'Udarsy' }],
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      images: [{ url: post.coverImage ?? '', width: 1200, height: 630, alt: post.title }],
      publishedTime: post.date,
      authors: ['Udarsy'],
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [post.coverImage ?? ''],
    },
    alternates: { canonical: `/blog/${post.slug}` },
  };
}

function BlockRenderer({ block }: { block: Block }) {
  switch (block.type) {
    case 'h2':
      return (
        <h2 className="text-[22px] md:text-[26px] font-semibold tracking-[-0.02em] leading-[1.24] text-[#1d1d1f] mt-11 mb-3.5">
          {block.text}
        </h2>
      );
    case 'h3':
      return (
        <h3 className="text-[18px] md:text-[20px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#1d1d1f] mt-7 mb-2.5">
          {block.text}
        </h3>
      );
    case 'p':
      if (block.parts && block.parts.length > 0) {
        return (
          <p className="text-[17px] leading-[1.68] text-[#1d1d1f]/85 mb-5">
            {block.parts.map((part, i) =>
              part.href ? (
                <Link
                  key={i}
                  href={part.href}
                  className="text-green font-medium hover:underline underline-offset-4"
                >
                  {part.text}
                </Link>
              ) : (
                <span key={i}>{part.text}</span>
              )
            )}
          </p>
        );
      }
      return (
        <p className="text-[17px] leading-[1.68] text-[#1d1d1f]/85 mb-5">
          {block.text}
        </p>
      );
    case 'ul':
      return (
        <ul className="space-y-2.5 mb-6 ps-5 list-disc marker:text-[#86868b]">
          {block.items?.map((item, i) => (
            <li key={i} className="text-[16px] md:text-[17px] text-[#1d1d1f]/85 leading-[1.62] ps-1">
              {item}
            </li>
          ))}
        </ul>
      );
    case 'cta':
      return (
        <div className="my-9 rounded-2xl bg-[#f5f5f7] p-6 md:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-[#1d1d1f]/80 text-[15px] leading-[1.55]">{block.text}</p>
          <Link
            href={block.href ?? '/'}
            className="flex-shrink-0 px-5 py-2.5 rounded-full bg-green text-white font-medium text-[14px] hover:bg-green/90 transition-colors whitespace-nowrap"
          >
            {block.label}
          </Link>
        </div>
      );
    case 'links':
      return (
        <div className="my-6 flex flex-wrap gap-2">
          {block.links?.map((link, i) => (
            <Link
              key={i}
              href={link.href}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f5f5f7] text-[#1d1d1f] font-medium text-[13px] hover:bg-black/[0.07] transition-colors"
            >
              {link.text}
              <ChevronRight size={12} aria-hidden="true" className="text-[#6e6e73]" />
            </Link>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;

  const [t, locale] = await Promise.all([
    getTranslations('Blog'),
    getLocale(),
  ]);

  const isRtl = locale === 'ar';
  const dateLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-US' : 'fr-MA';

  const post = getPostByLocale(locale, slug);
  if (!post) notFound();

  if (post.slug !== slug) {
    redirect(`/blog/${post.slug}`);
  }

  const allPosts = getPostsByLocale(locale);

  const related = allPosts
    .filter((p) => p.slug !== post.slug && p.category === post.category)
    .slice(0, 2);
  const relatedPosts = related.length >= 2
    ? related
    : allPosts.filter((p) => p.slug !== post.slug).slice(0, 2);

  const formattedDate = new Date(post.date).toLocaleDateString(dateLocale, {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Organization', name: 'Udarsy', url: 'https://www.udarsy.com' },
    publisher: {
      '@type': 'Organization',
      name: 'Udarsy',
      logo: { '@type': 'ImageObject', url: 'https://www.udarsy.com/favicon.svg' },
    },
    image: { '@type': 'ImageObject', url: post.coverImage, width: 1200, height: 630 },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://www.udarsy.com/blog/${post.slug}`,
    },
    keywords: post.keywords?.join(', '),
    inLanguage: locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-US' : 'fr-MA',
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('breadcrumb_home'), item: 'https://www.udarsy.com' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://www.udarsy.com/blog' },
      { '@type': 'ListItem', position: 3, name: post.title, item: `https://www.udarsy.com/blog/${post.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <main className="min-h-screen blog-croisement-bg pt-10 md:pt-28 lg:pt-32 pb-28 px-5 sm:px-8" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="max-w-[920px] mx-auto">

          {/* ── Breadcrumb ── */}
          <nav aria-label="breadcrumb" className="max-w-[700px] mx-auto flex items-center gap-1.5 text-[13px] text-[#6e6e73] mb-8 flex-wrap">
            <Link href="/" className="hover:text-[#1d1d1f] transition-colors">{t('breadcrumb_home')}</Link>
            <ChevronRight size={12} aria-hidden="true" className={isRtl ? 'rotate-180' : ''} />
            <Link href="/blog" className="hover:text-[#1d1d1f] transition-colors">Blog</Link>
            <ChevronRight size={12} aria-hidden="true" className={isRtl ? 'rotate-180' : ''} />
            <span className="text-[#1d1d1f]/70 truncate max-w-[240px]">{post.title}</span>
          </nav>

          {/* ── Article Header ── */}
          <header className="max-w-[700px] mx-auto space-y-4 mb-10">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6e6e73]">
              <span className="text-green">{post.category}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={post.date}>{formattedDate}</time>
              <span aria-hidden="true">·</span>
              <span>{post.readTime} {t('reading_time_suffix')}</span>
            </div>
            <h1 className="text-[30px] md:text-[42px] font-semibold tracking-[-0.025em] leading-[1.12] text-[#1d1d1f]">
              {post.title}
            </h1>
            <p className="text-[18px] md:text-[20px] leading-[1.5] text-[#6e6e73] font-normal">
              {post.excerpt}
            </p>
          </header>

          {/* ── Cover Image ── */}
          {post.coverImage && (
            <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden mb-12 bg-[#f5f5f7]">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 920px"
                priority
              />
            </div>
          )}

          {/* ── Article Body ── */}
          <article className="max-w-[700px] mx-auto">
            {post.blocks?.map((block, i) => (
              <BlockRenderer key={i} block={block} />
            ))}
          </article>

          {/* ── Minimalist CTA ── */}
          <div className="max-w-[700px] mx-auto mt-14 rounded-2xl bg-[#f5f5f7] px-7 py-8 md:px-9 md:py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6e6e73]">
                {t('start_learning')}
              </p>
              <p className="text-[20px] md:text-[22px] font-semibold tracking-[-0.02em] leading-[1.25] text-[#1d1d1f]">
                {t('join_cta')} {t('join_cta_highlight')} {t('join_cta_suffix')}
              </p>
            </div>
            <Link
              href="/signup"
              className="flex-shrink-0 px-6 py-3 rounded-full bg-[#1d1d1f] text-white font-medium text-[14px] hover:bg-[#1d1d1f]/85 transition-colors whitespace-nowrap"
            >
              {t('create_account')}
            </Link>
          </div>

          {/* ── Related Articles ── */}
          {relatedPosts.length > 0 && (
            <section className="max-w-[700px] mx-auto mt-16 pt-10 border-t border-black/[0.08]" aria-label={t('related_articles')}>
              <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#1d1d1f] mb-6">
                {t('related_articles')}
              </h2>
              <ul className="grid sm:grid-cols-2 gap-6 list-none p-0" role="list">
                {relatedPosts.map((related) => (
                  <li key={related.slug}>
                    <article>
                      <Link href={`/blog/${related.slug}`} className="group block">
                        {related.coverImage && (
                          <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#f5f5f7] mb-3">
                            <Image
                              src={related.coverImage}
                              alt={related.title}
                              fill
                              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                              sizes="(max-width: 640px) 100vw, 340px"
                            />
                          </div>
                        )}
                        <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6e6e73] mb-1">
                          {related.category}
                        </p>
                        <h3 className="text-[16px] font-semibold tracking-[-0.01em] leading-[1.3] text-[#1d1d1f] group-hover:text-green transition-colors line-clamp-2">
                          {related.title}
                        </h3>
                      </Link>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ── Back to Blog ── */}
          <div className="max-w-[700px] mx-auto mt-12">
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-[14px] text-[#6e6e73] hover:text-[#1d1d1f] transition-colors font-medium">
              <ArrowLeft size={15} aria-hidden="true" className={isRtl ? 'rotate-180' : ''} />
              {t('back_to_blog')}
            </Link>
          </div>

        </div>
      </main>
    </>
  );
}
