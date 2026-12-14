// /robots.txt — built from the SEO settings.
import { loadSettings } from "./_seo.js";

export default async function handler(req, res) {
  const s = await loadSettings();
  const lines = s.robotsIndex
    ? ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /api/", "", `Sitemap: ${s.siteUrl}/sitemap.xml`]
    : ["User-agent: *", "Disallow: /"];
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
  res.status(200).send(lines.join("\n") + "\n");
}
