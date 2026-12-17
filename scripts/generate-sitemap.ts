import { existsSync, readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { createClient } from "@supabase/supabase-js";
import { STATIC_SITEMAP_ENTRIES } from "../supabase/functions/_shared/sitemapStatic";

// tsx laadt .env niet vanzelf. Zonder deze regel bevatte de gebouwde sitemap
// alleen de vaste pagina's (62 URL's) en geen enkel blogartikel.
try { process.loadEnvFile(resolve(".env")); } catch { /* geen .env: env van de build gebruiken */ }

const BASE_URL = "https://www.b2bgroeimachine.io";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const staticEntries: SitemapEntry[] = STATIC_SITEMAP_ENTRIES;

function formatDate(dateStr: string | null | undefined): string | undefined {
  if (!dateStr) return undefined;
  try {
    const d = new Date(dateStr);
    return d.toISOString().split("T")[0];
  } catch {
    return undefined;
  }
}

async function generateSitemap() {
  const entries: SitemapEntry[] = [...staticEntries];
  let fetchFailed = !(SUPABASE_URL && SUPABASE_KEY);

  if (SUPABASE_URL && SUPABASE_KEY) {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false },
    });

    // Fetch blog posts
    try {
      const { data: posts, error: postsError } = await supabase
        .from("blog_posts")
        .select("slug, published_at")
        .eq("status", "published")
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(1000);
      if (postsError) fetchFailed = true;
      if (postsError) console.warn("Sitemap: blog posts niet opgehaald:", postsError.message);

      if (posts && posts.length > 0) {
        for (const post of posts) {
          entries.push({
            path: `/blog/${post.slug}`,
            lastmod: formatDate(post.published_at),
            changefreq: "weekly",
            priority: "0.8",
          });
        }
      }
    } catch (err) {
      fetchFailed = true;
      console.warn("Failed to fetch blog posts for sitemap:", err);
    }

    // Fetch playbooks
    try {
      const { data: playbooks, error: playbooksError } = await supabase
        .from("playbooks")
        .select("slug, published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(1000);
      if (playbooksError) fetchFailed = true;
      if (playbooksError) console.warn("Sitemap: playbooks niet opgehaald:", playbooksError.message);

      if (playbooks && playbooks.length > 0) {
        for (const pb of playbooks) {
          entries.push({
            path: `/playbooks/${pb.slug}`,
            lastmod: formatDate(pb.published_at),
            changefreq: "weekly",
            priority: "0.8",
          });
        }
      }
    } catch (err) {
      fetchFailed = true;
      console.warn("Failed to fetch playbooks for sitemap:", err);
    }

    // Fetch glossary terms
    try {
      const { data: terms, error: termsError } = await supabase
        .from("glossary_terms")
        .select("slug, updated_at")
        .eq("status", "published")
        .order("updated_at", { ascending: false })
        .limit(2000);
      if (termsError) fetchFailed = true;
      if (termsError) console.warn("Sitemap: glossary terms niet opgehaald:", termsError.message);

      if (terms && terms.length > 0) {
        for (const t of terms) {
          entries.push({
            path: `/woordenboek/${t.slug}`,
            lastmod: formatDate(t.updated_at),
            changefreq: "monthly",
            priority: "0.6",
          });
        }
      }
    } catch (err) {
      fetchFailed = true;
      console.warn("Failed to fetch glossary terms for sitemap:", err);
    }
  } else {
    console.warn("Supabase credentials not found, generating sitemap with static entries only.");
  }

  const urls = entries.map((e) => {
    const lines = [`  <url>`, `    <loc>${BASE_URL}${e.path}</loc>`];
    if (e.lastmod) lines.push(`    <lastmod>${e.lastmod}</lastmod>`);
    if (e.changefreq) lines.push(`    <changefreq>${e.changefreq}</changefreq>`);
    if (e.priority) lines.push(`    <priority>${e.priority}</priority>`);
    lines.push(`  </url>`);
    return lines.join("\n");
  });

  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");

  // Kon de database niet worden bereikt, overschrijf dan geen vollere sitemap
  // met alleen de vaste pagina's (zo verdwenen eerder alle blogs uit de live sitemap).
  const target = resolve("public/sitemap.xml");
  if (fetchFailed && existsSync(target)) {
    const existing = (readFileSync(target, "utf8").match(/<loc>/g) || []).length;
    if (existing > entries.length) {
      console.warn(`Sitemap niet overschreven: database onbereikbaar, bestaande sitemap heeft ${existing} URL's.`);
      return;
    }
  }
  writeFileSync(target, xml);
  console.log(`sitemap.xml written (${entries.length} entries)`);
}

generateSitemap().catch((err) => {
  console.error("Sitemap generation failed:", err);
  process.exit(1);
});
