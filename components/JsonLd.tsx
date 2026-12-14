/** Structured data (schema.org). Only states what Brisa knows: name, location and relations between pages. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so the JSON cannot close the <script> tag
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
