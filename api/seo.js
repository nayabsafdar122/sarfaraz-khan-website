// /api/seo — used by the /admin page.
// GET  (with x-admin-password header): returns the saved SEO settings.
// POST (with x-admin-password header): saves new SEO settings.
import { loadSettings, saveSettings, checkPassword, DEFAULTS, sanitize } from "./_seo.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ error: "ADMIN_PASSWORD is not set in Vercel." });
  if (!checkPassword(req.headers["x-admin-password"])) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return res.status(401).json({ error: "Wrong password" });
  }
  if (req.method === "GET") {
    return res.status(200).json({
      settings: await loadSettings({ fresh: true }),
      defaults: sanitize(DEFAULTS),
      storage: !!process.env.BLOB_READ_WRITE_TOKEN,
    });
  }
  if (req.method === "POST") {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: "Storage is not connected (BLOB_READ_WRITE_TOKEN missing)." });
    let body = req.body;
    try { if (typeof body === "string") body = JSON.parse(body || "{}"); } catch { return res.status(400).json({ error: "Invalid JSON" }); }
    try {
      const saved = await saveSettings(body && body.settings);
      return res.status(200).json({ ok: true, settings: saved });
    } catch (e) {
      return res.status(500).json({ error: "Could not save: " + (e && e.message ? e.message : "unknown error") });
    }
  }
  return res.status(405).json({ error: "Use GET or POST" });
}
