const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;
const TRAILING_OBJECT_ID_RE = /-([a-f0-9]{24})$/i;

export function isObjectId(value: string): boolean {
  return OBJECT_ID_RE.test(value);
}

/**
 * Extract a 24-char MongoDB ObjectId from either a bare ID or a `<slug>-<id>` param.
 */
export function extractObjectId(param: string): string {
  if (OBJECT_ID_RE.test(param)) return param;
  const match = param.match(TRAILING_OBJECT_ID_RE);
  return match ? match[1] : param;
}

/**
 * Convert an Arabic/French/English title into a clean URL-safe slug.
 */
export function toSlug(title: string, fallback = "item"): string {
  const nfd = title.toLowerCase().normalize("NFD");
  let stripped = "";
  for (const ch of nfd) {
    const cp = ch.codePointAt(0)!;
    if (cp >= 0x0300 && cp <= 0x036f) continue;
    stripped += ch;
  }
  return (
    stripped
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\u0600-\u06FF-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || fallback
  );
}

export function serviceSlug(service: { _id: string; slug?: string; title?: string }): string {
  if (service.slug && service.slug.trim()) return service.slug.trim();
  if (service.title && service.title.trim()) return toSlug(service.title, service._id);
  return service._id;
}

export function namedIdSlug(name: string | undefined, id: string): string {
  if (!name || !name.trim()) return id;
  return `${toSlug(name, "profile")}-${id}`;
}
