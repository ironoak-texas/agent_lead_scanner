import type { AppSettings, KeywordGroup, Lead } from "./types";

let counter = 0;
export const uid = (prefix = "id") =>
  `${prefix}_${Date.now().toString(36)}_${(counter++).toString(36)}`;

const kw = (term: string, weight = 3) => ({ id: uid("kw"), term, weight });

export const DEFAULT_KEYWORD_GROUPS: KeywordGroup[] = [
  {
    id: "website-marketing",
    name: "Website Marketing",
    keywords: [kw("website marketing", 5), kw("web marketing", 4), kw("conversion optimization", 3), kw("landing page", 2)],
  },
  {
    id: "content-marketing",
    name: "Content Marketing",
    keywords: [kw("content marketing", 5), kw("content marketer", 5), kw("blog", 2), kw("editorial", 2)],
  },
  {
    id: "digital-marketing",
    name: "Digital Marketing",
    keywords: [kw("digital marketing", 5), kw("growth marketing", 3), kw("email marketing", 3), kw("social media", 2)],
  },
  {
    id: "content-creation",
    name: "Content Creation",
    keywords: [kw("content creator", 4), kw("content creation", 4), kw("copywriter", 4), kw("copywriting", 3)],
  },
  {
    id: "seo",
    name: "SEO",
    keywords: [kw("seo", 5), kw("search engine optimization", 5), kw("keyword research", 3), kw("on-page", 2)],
  },
  {
    id: "content-strategy",
    name: "Content Strategy",
    keywords: [kw("content strategy", 5), kw("content strategist", 5), kw("content calendar", 2)],
  },
  {
    id: "website-management",
    name: "Website Management",
    keywords: [kw("website manager", 5), kw("webmaster", 4), kw("wordpress", 3), kw("cms", 2)],
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  browserSpeed: "careful",
  maxPagesPerSite: 3,
  scanIntervalMinutes: 60,
  autoSendToTelegram: true,
  minScore: 40,
  excludeTerms: ["unpaid", "internship"],
  sites: [
    { id: "practice", name: "Practice Site (books.toscrape.com)", url: "https://books.toscrape.com", enabled: true, requiresLogin: false, note: "Safe site for testing the browser automation" },
    { id: "indeed", name: "Indeed", url: "https://www.indeed.com", enabled: false, requiresLogin: true, note: "Uses your signed-in account in the Lead Hunter browser" },
    { id: "ziprecruiter", name: "ZipRecruiter", url: "https://www.ziprecruiter.com", enabled: false, requiresLogin: true, note: "Uses your signed-in account in the Lead Hunter browser" },
    { id: "linkedin", name: "LinkedIn Jobs", url: "https://www.linkedin.com/jobs", enabled: false, requiresLogin: true, note: "Uses your signed-in account. Keep pacing on Careful." },
  ],
};

// Placeholder leads so the Lead Feed can be designed before the backend exists.
// Removed once the Python backend supplies real data (Phase 2+).
export const SAMPLE_LEADS: Lead[] = [
  {
    id: "sample_1",
    title: "Content Marketing Manager",
    company: "Northwind Studio",
    location: "Remote (US)",
    description: "Own our content strategy, SEO roadmap and editorial calendar across blog and newsletter.",
    url: "https://example.com/jobs/1",
    source: "Sample",
    matchedKeywords: ["content marketing", "content strategy", "seo", "editorial"],
    score: 92,
    foundAt: Date.now() - 1000 * 60 * 12,
    status: "new",
  },
  {
    id: "sample_2",
    title: "SEO & Website Specialist",
    company: "Bluebird Commerce",
    location: "Austin, TX · Hybrid",
    description: "Manage our WordPress site, run keyword research and improve conversion on landing pages.",
    url: "https://example.com/jobs/2",
    source: "Sample",
    matchedKeywords: ["seo", "wordpress", "keyword research", "landing page"],
    score: 78,
    foundAt: Date.now() - 1000 * 60 * 47,
    status: "sent",
  },
  {
    id: "sample_3",
    title: "Social Media Coordinator",
    company: "Maple & Co.",
    location: "Toronto, ON",
    description: "Create short-form content and support our digital marketing team.",
    url: "https://example.com/jobs/3",
    source: "Sample",
    matchedKeywords: ["social media", "digital marketing"],
    score: 46,
    foundAt: Date.now() - 1000 * 60 * 130,
    status: "new",
  },
];
