// Serves the home page with the SEO tags saved in /admin.
// vercel.json routes "/" here. If anything fails, the plain index.html is sent.
import fs from "node:fs/promises";
import path from "node:path";
import { loadSettings, injectHead } from "./_seo.js";

let template = null;

export default async function handler(req, res) {
  try {
    if (!template) template = await fs.readFile(path.join(process.cwd(), "index.html"), "utf8");
  } catch {
    return res.status(500).send("Page not available");
  }
  let html = template;
  try {
    html = injectHead(template, await loadSettings());
  } catch {}
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=600");
  return res.status(200).send(html);
}
