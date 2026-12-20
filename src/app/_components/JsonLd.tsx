import { serializeJsonLd } from "@/lib/json-ld";

/** Server-rendered schema.org JSON-LD (see src/lib/json-ld.ts). */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Built from site constants and article frontmatter; "<" is escaped.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
