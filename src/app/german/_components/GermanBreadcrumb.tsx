import Link from 'next/link';
import { ChevronRight, ChevronLeft } from 'lucide-react';

export interface BreadcrumbCrumb {
  label: string;
  href?: string;
}

export function GermanBreadcrumb({
  items,
  isRtl = false,
}: {
  items: BreadcrumbCrumb[];
  isRtl?: boolean;
}) {
  const Separator = isRtl ? ChevronLeft : ChevronRight;

  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-dark/55">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <Separator size={14} className="text-dark/30 shrink-0" aria-hidden="true" />}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="hover:text-green transition-colors px-1.5 py-1 rounded-md hover:bg-green/5"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-dark font-bold px-1.5 py-1' : 'px-1.5 py-1'}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
