// Article metadata and JSON-LD (NewsArticle, BreadcrumbList, FAQPage) are emitted
// once in ./page.tsx to avoid duplicate structured data and conflicting canonicals.
export default function NewsArticleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
