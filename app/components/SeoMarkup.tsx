import Link from "next/link";
import type { BreadcrumbItem } from "@/lib/cms";

/**
 * Safely embeds Schema.org JSON-LD inside an SSR `<script type="application/ld+json">` tag.
 * Escapes `<` to prevent `</script>` breakout from CMS-managed copy.
 */
export function JsonLdScript({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

/**
 * Renders subtle dark-theme breadcrumb navigation when explicitly enabled via SeoOverride.
 */
export function PageBreadcrumbs({
  trail,
  className = "",
}: {
  trail?: BreadcrumbItem[] | null;
  className?: string;
}) {
  if (!trail || trail.length <= 1) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-2 text-xs font-mono ${className}`}
      style={{ color: "rgba(255,245,240,0.45)" }}
    >
      {trail.map((item, idx) => {
        const isLast = idx === trail.length - 1;
        return (
          <span key={`${item.path}-${idx}`} className="inline-flex items-center gap-2">
            {idx > 0 && (
              <span aria-hidden="true" style={{ color: "rgba(255,245,240,0.22)" }}>
                /
              </span>
            )}
            {isLast ? (
              <span aria-current="page" style={{ color: "rgba(255,245,240,0.78)" }}>
                {item.label}
              </span>
            ) : (
              <Link
                href={item.path}
                className="transition-colors duration-200 hover:text-[#FF5A1F]"
              >
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

