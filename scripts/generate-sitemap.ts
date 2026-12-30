// Runs before `vite dev` and `vite build` (predev/prebuild hooks).
// Writes public/sitemap.xml listing only public, indexable, canonical URLs.

import { execFileSync } from "child_process";
import { writeFileSync } from "fs";
import { resolve } from "path";
import { staticBlogPosts } from "../src/data/blogPosts";

const BASE_URL = "https://www.cailinminingcivil.com";

interface SitemapEntry {
  path: string;
  /** Source file whose last change dates the page. */
  source?: string;
  /** Explicit last-modified date (YYYY-MM-DD); wins over `source`. */
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const page = (file: string) => `src/pages/${file}.tsx`;

// Keep in sync with src/AppRoutes.tsx. Lists each page once, at its canonical
// URL. Omits admin, redirects, thank-you pages, ad landing pages and pages
// whose canonical points elsewhere (/courses/excavator, /courses/moxy,
// /rplad, /returning-student).
const entries: SitemapEntry[] = [
  { path: "/", source: page("Index"), changefreq: "weekly", priority: "1.0" },
  { path: "/about", source: page("About"), changefreq: "monthly", priority: "0.8" },
  { path: "/contact", source: page("Contact"), changefreq: "monthly", priority: "0.8" },
  { path: "/faq", source: page("FAQ"), changefreq: "monthly", priority: "0.7" },
  { path: "/courses", source: page("Courses"), changefreq: "weekly", priority: "0.9" },
  { path: "/courses/bundles", source: page("courses/TicketsTraining"), changefreq: "monthly", priority: "0.8" },
  { path: "/courses/short-courses", source: page("courses/ShortCourses"), changefreq: "monthly", priority: "0.8" },
  { path: "/courses/voc", source: page("courses/VOC"), changefreq: "monthly", priority: "0.7" },
  { path: "/courses/full-day", source: page("courses/FullDay"), changefreq: "monthly", priority: "0.7" },
  { path: "/courses/excavator-training-perth", source: page("courses/machines/ExcavatorTrainingPerth"), changefreq: "weekly", priority: "0.9" },
  { path: "/courses/wheel-loader", source: page("courses/machines/WheelLoader"), changefreq: "monthly", priority: "0.8" },
  { path: "/courses/moxy-training-perth", source: page("courses/machines/MoxyTrainingPerth"), changefreq: "weekly", priority: "0.9" },
  { path: "/courses/roller", source: page("courses/machines/Roller"), changefreq: "monthly", priority: "0.8" },
  { path: "/courses/watercart", source: page("courses/machines/Watercart"), changefreq: "monthly", priority: "0.8" },
  { path: "/courses/integrated-tool-carrier", source: page("courses/machines/IntegratedToolCarrier"), changefreq: "monthly", priority: "0.8" },
  { path: "/rpl", source: page("courses/RPL"), changefreq: "monthly", priority: "0.8" },
  { path: "/book", source: page("Book"), changefreq: "weekly", priority: "0.8" },
  { path: "/blog", source: "src/data/blogPosts.ts", changefreq: "weekly", priority: "0.7" },
  { path: "/privatecall", source: page("DiscoveryCall"), changefreq: "monthly", priority: "0.7" },
  { path: "/ctf-funding", source: page("CTFFunding"), changefreq: "monthly", priority: "0.7" },
  { path: "/recruitment", source: page("Recruitment"), changefreq: "monthly", priority: "0.6" },
  { path: "/affiliate", source: page("Affiliate"), changefreq: "monthly", priority: "0.5" },
  { path: "/ambassador", source: page("Ambassador"), changefreq: "monthly", priority: "0.5" },
  { path: "/free-returns", source: page("ReturningStudent"), changefreq: "monthly", priority: "0.6" },
  { path: "/free-return-policy", source: page("FreeReturnPolicy"), changefreq: "yearly", priority: "0.4" },
  { path: "/refresher-training", source: page("RefresherTraining"), changefreq: "monthly", priority: "0.7" },
  { path: "/rigid-haul-truck-application", source: page("RigidHaulTruckApplication"), changefreq: "weekly", priority: "0.8" },
  { path: "/rigid-haul-truck-booking", source: page("RigidHaulTruckBooking"), changefreq: "weekly", priority: "0.9" },
  { path: "/rigid-haul-truck-schedule", source: page("RigidHaulTruckSchedule"), changefreq: "weekly", priority: "0.7" },
  { path: "/migration", source: page("Migration"), changefreq: "monthly", priority: "0.7" },
  { path: "/privacypolicy", source: page("PrivacyPolicy"), changefreq: "yearly", priority: "0.3" },
  { path: "/termsandconditions", source: page("TermsAndConditions"), changefreq: "yearly", priority: "0.3" },
  // Published blog posts, dated from the post itself.
  ...staticBlogPosts
    .filter((post) => post.published)
    .map((post): SitemapEntry => ({
      path: `/blog/${post.slug}`,
      lastmod: (post.updated_at || post.published_at || post.created_at).slice(0, 10),
      changefreq: "monthly",
      priority: "0.6",
    })),
];

/** Date of the last commit that changed `file`, or undefined when git cannot say. */
function lastCommitDate(file: string): string | undefined {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", file], {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Real change dates per source file. Returns an empty map when the build has
 * no usable history (no git, a shallow clone, or every file sharing one date),
 * so the sitemap omits <lastmod> rather than publishing an inaccurate one.
 */
function sourceDates(files: string[]): Map<string, string> {
  const dates = new Map<string, string>();
  try {
    const shallow = execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (shallow !== "false") return dates;
  } catch {
    return dates;
  }
  for (const file of new Set(files)) {
    const date = lastCommitDate(file);
    if (date) dates.set(file, date);
  }
  if (new Set(dates.values()).size < 2) dates.clear();
  return dates;
}

function generateSitemap(entries: SitemapEntry[]) {
  const dates = sourceDates(entries.flatMap((e) => (e.source ? [e.source] : [])));
  const urls = entries.map((e) => {
    const lastmod = e.lastmod ?? (e.source ? dates.get(e.source) : undefined);
    return [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n");
  });

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
    ``,
  ].join("\n");
}

writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
console.log(`sitemap.xml written (${entries.length} entries)`);
