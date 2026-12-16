// /sitemap.xml — built from the SEO settings.
import { loadSettings } from "./_seo.js";

const SITE_UPDATED = "2026-12-16";

export default async function handler(req, res) {
  const s = await loadSettings();
  // Date the page content last changed. Update it when the page is edited.
  const lastmod = (s.updatedAt || SITE_UPDATED).slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${s.siteUrl}/</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>
</urlset>
`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
  res.status(200).send(xml);
}
