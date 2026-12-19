// Shared SEO logic for the website and the /admin page.
// Settings are stored as one JSON file in Vercel Blob (private store).
// Files in /api that start with "_" are not turned into public endpoints.
import { get, put } from "@vercel/blob";
import crypto from "node:crypto";

export const BLOB_PATH = "seo/settings.json";

export const DEFAULTS = {
  siteUrl: "https://www.advsarfrazkhanuae.com",
  title: "Lawyer in Dubai, UAE | Adv. Sarfraz Khan, Legal Consultant",
  description:
    "Pakistani lawyer and legal consultant in Dubai with 10+ years in UAE law. Cheque, commercial, criminal, family, inheritance and labour cases. Book today.",
  keywords:
    "lawyer in Dubai, legal consultant UAE, Sarfraz Khan lawyer, Pakistani lawyer Dubai, family lawyer Dubai, criminal lawyer Dubai, cheque case lawyer UAE, inheritance lawyer UAE, labour lawyer Dubai, accident compensation UAE",
  ogTitle: "",
  ogDescription: "",
  ogImage: "/img/portrait-desk.jpg",
  twitterCard: "summary_large_image",
  robotsIndex: true,
  googleVerification: "HX_ii2uMVUcJE6tVFak5Wpka4CwAOizZ77p4KegxQWo",
  bingVerification: "",
  gaId: "",
  business: {
    name: "Adv. Sarfraz Khan – Lawyer & Legal Consultant",
    email: "advmsk.legal@gmail.com",
    phone: "",
    street: "City Avenue Building, near City Centre Deira",
    city: "Dubai",
    region: "Dubai",
    country: "AE",
    hours: "Mo-Fr 09:00-18:00",
    languages: "English, Arabic, Urdu, Hindi",
    areaServed: "United Arab Emirates",
  },
  extraHead: "",
  bookingTo: "advmsk.legal@gmail.com",
  web3formsKey: "c98bc774-daf5-4e7c-acf6-fef986f2525e",
  updatedAt: null,
};

// Earlier default values. If /admin saved one of these before the SEO update,
// it is swapped for the new default. Anything typed by hand in /admin is kept.
const OLD_TITLE = "Adv. Sarfraz Khan | Lawyer & Legal Consultant in Dubai, UAE";
const OLD_DESCRIPTION =
  "Adv. Sarfraz Khan, Lawyer and Legal Consultant in the UAE. Commercial, civil, criminal, family, inheritance, cheque, accident and employment matters. City Avenue Building, near City Centre Deira, Dubai.";
const OLD_HOST = /^https?:\/\/[a-z0-9-]+\.vercel\.app$/i;

// Services listed in the structured data; keep in step with AREAS in index.html.
const SERVICES = [
  "Commercial Law & Business Disputes",
  "Civil Law & Compensation Claims",
  "Criminal Law & Case Advisory",
  "Family Law & Personal Status",
  "Inheritance, Succession & Estates",
  "Cheque Execution & Financial Recovery",
  "Road Traffic Accident & Personal Injury",
  "Workplace Accident & Occupational Injury",
  "Employment & Labour Disputes",
  "Appeals, Cassation & Legal Memoranda",
];

// FAQ answers for Google; keep in step with the FAQ section in index.html.
const FAQS = [
  ["Who is Adv. Sarfraz Khan?",
   "Adv. Sarfraz Khan (also written Sarfaraz Khan) is a Pakistani lawyer and legal consultant in Dubai with more than 10 years of experience in the UAE legal sector and a Master's degree in Sharia & Law. He works through his association with MAB Advocates & Legal Consultants from the City Avenue Building, near City Centre Deira, Dubai, and assists clients in Arabic, English, Urdu and Hindi across all seven Emirates."],
  ["How can I contact Adv. Sarfraz Khan?",
   "Book an appointment through this website, email advmsk.legal@gmail.com, or visit the office at the City Avenue Building, near City Centre Deira, Dubai. His official website is www.advsarfrazkhanuae.com."],
  ["Which legal matters do you assist with?",
   "Commercial disputes, civil and compensation claims, criminal case advisory, family and personal status matters, inheritance and estates, cheque execution and financial recovery, road traffic and workplace injury claims, employment disputes, and appeals and cassation memoranda under UAE law."],
  ["Do you handle immigration or visa matters?",
   "No. Immigration and visa matters are outside Adv. Sarfraz Khan's practice."],
  ["Who represents me in court?",
   "Adv. Khan assists with case assessment, document analysis, legal research, drafting and coordination through his association with MAB Advocates & Legal Consultants. Court filings and representation are handled by the firm's licensed advocates."],
  ["Which languages can I use?",
   "Arabic, English, Urdu or Hindi."],
  ["Do you help clients across the UAE and abroad?",
   "Yes. Adv. Khan has assisted with matters in all seven Emirates and with clients from the USA, Europe, Australia, South Asia, the Philippines and the Arab world."],
  ["What should I bring to a consultation?",
   "Any documents related to your matter: contracts, cheques, bank records, invoices, police or accident reports, medical reports, court judgments and correspondence."],
];

// Second Search Console code (another Google account). Always added, so either account can verify.
const EXTRA_GOOGLE_VERIFICATION = "YgEM0ZA7INCOsamu56TnAGZEaNPOkef-mruVJf6WolI";

const str = (v, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Keep only known fields, with sane lengths, so bad input can never break the page.
export function sanitize(input) {
  const s = input && typeof input === "object" ? input : {};
  const b = s.business && typeof s.business === "object" ? s.business : {};
  const D = DEFAULTS;
  let siteUrl = str(s.siteUrl, 200) || D.siteUrl;
  if (!/^https?:\/\//i.test(siteUrl)) siteUrl = "https://" + siteUrl;
  siteUrl = siteUrl.replace(/\/+$/, "");
  if (OLD_HOST.test(siteUrl)) siteUrl = D.siteUrl;
  const title = str(s.title, 120);
  const description = str(s.description, 400);
  const gaId = str(s.gaId, 30).toUpperCase();
  return {
    siteUrl,
    title: title && title !== OLD_TITLE ? title : D.title,
    description: description && description !== OLD_DESCRIPTION ? description : D.description,
    keywords: str(s.keywords, 1000),
    ogTitle: str(s.ogTitle, 120),
    ogDescription: str(s.ogDescription, 400),
    ogImage: str(s.ogImage, 400) || D.ogImage,
    twitterCard: s.twitterCard === "summary" ? "summary" : "summary_large_image",
    robotsIndex: s.robotsIndex !== false,
    googleVerification: str(s.googleVerification, 200) || D.googleVerification,
    bingVerification: str(s.bingVerification, 200),
    gaId: /^G-[A-Z0-9]{4,20}$/.test(gaId) ? gaId : "",
    business: {
      name: str(b.name, 150) || D.business.name,
      email: str(b.email, 150),
      phone: str(b.phone, 40),
      street: str(b.street, 200),
      city: str(b.city, 80),
      region: str(b.region, 80),
      country: str(b.country, 10),
      hours: str(b.hours, 200),
      languages: str(b.languages, 200),
      areaServed: str(b.areaServed, 200),
    },
    extraHead: typeof s.extraHead === "string" ? s.extraHead.slice(0, 5000) : "",
    bookingTo: /^[^\s@,<>"]+@[^\s@,<>"]+\.[^\s@,<>"]+$/.test(str(s.bookingTo, 160)) ? str(s.bookingTo, 160) : D.bookingTo,
    // old keys that did not deliver to the lawyer are always swapped for the lawyer's key
    web3formsKey: s.web3formsKey === undefined || ["c6820e18-a2f5-4be6-aa18-75c91c1c860e", "1a6f1e47-a47c-47ec-89e2-2b1162748054"].includes(s.web3formsKey) ? D.web3formsKey : /^[0-9a-f-]{36}$/i.test(str(s.web3formsKey, 60)) ? str(s.web3formsKey, 60) : "",
    updatedAt: s.updatedAt || null,
  };
}

export async function loadSettings({ fresh = false } = {}) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return sanitize(DEFAULTS);
  try {
    const r = await get(BLOB_PATH, { access: "private", useCache: !fresh });
    if (!r || r.statusCode !== 200 || !r.stream) return sanitize(DEFAULTS);
    const text = await new Response(r.stream).text();
    return sanitize({ ...DEFAULTS, ...JSON.parse(text) });
  } catch {
    return sanitize(DEFAULTS);
  }
}

export async function saveSettings(input) {
  const clean = sanitize(input);
  clean.updatedAt = new Date().toISOString();
  await put(BLOB_PATH, JSON.stringify(clean, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  return clean;
}

// Constant-time password check against ADMIN_PASSWORD.
export function checkPassword(given) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || typeof given !== "string" || !given) return false;
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const abs = (url, siteUrl) => (/^https?:\/\//i.test(url) ? url : siteUrl + "/" + url.replace(/^\/+/, ""));

export function buildHead(input) {
  const s = sanitize(input);
  const url = s.siteUrl + "/";
  const ogTitle = s.ogTitle || s.title;
  const ogDesc = s.ogDescription || s.description;
  const img = abs(s.ogImage, s.siteUrl);
  const b = s.business;

  const person = {
    "@type": "Person",
    "@id": url + "#sarfraz-khan",
    name: "Sarfraz Khan",
    alternateName: ["Adv. Sarfraz Khan", "Sarfaraz Khan", "Adv. Sarfaraz Khan", "سرفراز خان"],
    honorificPrefix: "Adv.",
    jobTitle: "Lawyer and Legal Consultant",
    description:
      "Pakistani lawyer and legal consultant in Dubai with more than 10 years of experience in the UAE legal sector, associated with MAB Advocates & Legal Consultants.",
    image: abs("/img/face.jpg", s.siteUrl),
    url,
    mainEntityOfPage: { "@id": url + "#webpage" },
    email: b.email || undefined,
    nationality: { "@type": "Country", name: "Pakistan" },
    knowsLanguage: ["Arabic", "English", "Urdu", "Hindi"],
    knowsAbout: ["UAE law", ...SERVICES],
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "degree",
      name: "Master's Degree in Sharia & Law",
    },
    affiliation: { "@type": "Organization", name: "MAB Advocates & Legal Consultants", areaServed: "United Arab Emirates" },
    workLocation: { "@id": url + "#office" },
    worksFor: { "@id": url + "#office" },
  };
  const office = {
    "@type": ["LegalService", "LocalBusiness"],
    "@id": url + "#office",
    name: b.name,
    url,
    image: img,
    logo: { "@type": "ImageObject", url: s.siteUrl + "/icon-512.png", width: 512, height: 512 },
    description: s.description,
    founder: { "@id": url + "#sarfraz-khan" },
    areaServed: b.areaServed || undefined,
    knowsLanguage: b.languages ? b.languages.split(",").map((x) => x.trim()).filter(Boolean) : undefined,
    email: b.email || undefined,
    telephone: b.phone || undefined,
    openingHours: b.hours || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.street || undefined,
      addressLocality: b.city || undefined,
      addressRegion: b.region || undefined,
      addressCountry: b.country || undefined,
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Legal services",
      itemListElement: SERVICES.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
    },
  };
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": url + "#website", url, name: "Adv. Sarfraz Khan", inLanguage: "en", publisher: { "@id": url + "#office" } },
      {
        "@type": ["WebPage", "ProfilePage"],
        "@id": url + "#webpage",
        url,
        name: s.title,
        description: s.description,
        inLanguage: "en",
        isPartOf: { "@id": url + "#website" },
        about: { "@id": url + "#sarfraz-khan" },
        mainEntity: { "@id": url + "#sarfraz-khan" },
      },
      office,
      person,
      {
        "@type": "FAQPage",
        "@id": url + "#faq",
        isPartOf: { "@id": url + "#webpage" },
        mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
  const ldJson = JSON.stringify(ld).replace(/</g, "\\u003c");

  const out = [
    `<title>${esc(s.title)}</title>`,
    `<meta name="description" content="${esc(s.description)}">`,
    s.keywords && `<meta name="keywords" content="${esc(s.keywords)}">`,
    `<meta name="robots" content="${s.robotsIndex ? "index, follow, max-image-preview:large" : "noindex, nofollow"}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta name="author" content="Adv. Sarfraz Khan">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(b.name)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:title" content="${esc(ogTitle)}">`,
    `<meta property="og:description" content="${esc(ogDesc)}">`,
    `<meta property="og:image" content="${esc(img)}">`,
    `<meta property="og:locale" content="en_AE">`,
    `<meta name="twitter:card" content="${esc(s.twitterCard)}">`,
    `<meta name="twitter:title" content="${esc(ogTitle)}">`,
    `<meta name="twitter:description" content="${esc(ogDesc)}">`,
    `<meta name="twitter:image" content="${esc(img)}">`,
    s.googleVerification && `<meta name="google-site-verification" content="${esc(s.googleVerification)}">`,
    s.googleVerification !== EXTRA_GOOGLE_VERIFICATION &&
      `<meta name="google-site-verification" content="${EXTRA_GOOGLE_VERIFICATION}">`,
    s.bingVerification && `<meta name="msvalidate.01" content="${esc(s.bingVerification)}">`,
    `<script type="application/ld+json">${ldJson}</script>`,
    `<script>window.__BOOK=${JSON.stringify({ to: s.bookingTo, key: s.web3formsKey }).replace(/</g, "\\u003c")}</script>`,
    s.gaId &&
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${s.gaId}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${s.gaId}');</script>`,
    s.extraHead,
  ];
  return out.filter(Boolean).join("\n");
}

export const SEO_START = "<!--SEO:START-->";
export const SEO_END = "<!--SEO:END-->";

export function injectHead(html, settings) {
  const i = html.indexOf(SEO_START);
  const j = html.indexOf(SEO_END);
  if (i < 0 || j < i) return html;
  return html.slice(0, i + SEO_START.length) + "\n" + buildHead(settings) + "\n" + html.slice(j);
}
