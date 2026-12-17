/**
 * Vaste (niet-database) pagina's voor de sitemap. Eén lijst voor zowel de
 * build-sitemap (scripts/generate-sitemap.ts) als de dynamische
 * sitemap-functie, zodat die twee niet meer uit elkaar lopen.
 * Alleen live, indexeerbare routes uit src/App.tsx.
 */
export interface StaticSitemapEntry {
  path: string;
  changefreq: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: string;
}

export const STATIC_SITEMAP_ENTRIES: StaticSitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/de-engine", changefreq: "monthly", priority: "0.9" },
  { path: "/werkomgeving", changefreq: "monthly", priority: "0.9" },
  { path: "/signalen", changefreq: "monthly", priority: "0.8" },
  { path: "/hoe-het-werkt", changefreq: "monthly", priority: "0.8" },
  { path: "/pricing", changefreq: "monthly", priority: "0.8" },
  { path: "/groeiplan", changefreq: "monthly", priority: "0.8" },
  
  { path: "/ons-team", changefreq: "monthly", priority: "0.6" },
  { path: "/pipeline-equation", changefreq: "monthly", priority: "0.7" },
  { path: "/blog", changefreq: "daily", priority: "0.8" },
  { path: "/playbooks", changefreq: "daily", priority: "0.8" },
  { path: "/woordenboek", changefreq: "weekly", priority: "0.7" },
  { path: "/groeistack", changefreq: "monthly", priority: "0.7" },
  { path: "/diensten/ai-automation", changefreq: "monthly", priority: "0.9" },
  { path: "/diensten/outreach-as-a-service", changefreq: "monthly", priority: "0.9" },
  { path: "/diensten/reporting", changefreq: "monthly", priority: "0.9" },
  { path: "/diensten/training", changefreq: "monthly", priority: "0.9" },
  { path: "/klanten", changefreq: "monthly", priority: "0.6" },
  { path: "/tools", changefreq: "monthly", priority: "0.6" },
  { path: "/tools/funnel-calculator", changefreq: "monthly", priority: "0.7" },
  { path: "/tools/pipeline-value", changefreq: "monthly", priority: "0.7" },
  { path: "/cheatsheets", changefreq: "weekly", priority: "0.7" },
  { path: "/partners", changefreq: "monthly", priority: "0.6" },
  { path: "/brandstory", changefreq: "monthly", priority: "0.5" },
  { path: "/brandbook", changefreq: "monthly", priority: "0.4" },
  { path: "/contact", changefreq: "monthly", priority: "0.6" },
  { path: "/b2b-leadgeneratie", changefreq: "monthly", priority: "0.9" },
  { path: "/leads-genereren-b2b", changefreq: "monthly", priority: "0.8" },
  { path: "/online-leadgeneratie", changefreq: "monthly", priority: "0.8" },
  { path: "/zakelijke-leads", changefreq: "monthly", priority: "0.8" },
  { path: "/koude-acquisitie", changefreq: "monthly", priority: "0.8" },
  { path: "/acquisitie-uitbesteden", changefreq: "monthly", priority: "0.8" },
  { path: "/leadgeneratie-uitbesteden", changefreq: "monthly", priority: "0.8" },
  { path: "/cold-email-uitbesteden", changefreq: "monthly", priority: "0.8" },
  { path: "/apollo-io-partner-nederland", changefreq: "monthly", priority: "0.7" },
  { path: "/sales-automation-mkb", changefreq: "monthly", priority: "0.7" },
  { path: "/leadgeneratie-maakindustrie", changefreq: "monthly", priority: "0.7" },
  { path: "/leadgeneratie-tech-services", changefreq: "monthly", priority: "0.7" },
  { path: "/leadgeneratie-zakelijke-dienstverlening", changefreq: "monthly", priority: "0.7" },
  { path: "/give-aways", changefreq: "weekly", priority: "0.6" },
  { path: "/demo", changefreq: "monthly", priority: "0.5" },
  { path: "/hcm-arnhem", changefreq: "monthly", priority: "0.6" },
  { path: "/cheatsheet/signal-prospecting", changefreq: "monthly", priority: "0.6" },
  { path: "/cheatsheet/linkedin-outreach", changefreq: "monthly", priority: "0.6" },
  { path: "/cheatsheet/hubspot-pipeline", changefreq: "monthly", priority: "0.6" },
  { path: "/cheatsheet/icp-ai", changefreq: "monthly", priority: "0.6" },
  { path: "/cheatsheet/multichannel-sequencing", changefreq: "monthly", priority: "0.6" },
  { path: "/cheatsheet/gamma-presentaties", changefreq: "monthly", priority: "0.6" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
  { path: "/cookies", changefreq: "yearly", priority: "0.3" },
  // Sector pages
  { path: "/sectoren/profvoetbal", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/groothandel", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/leasemaatschappijen", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/engineering", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/zakelijke-dienstverlening", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/financiele-sector", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/maakindustrie", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/opleiding-training", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/it-software", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/bouw-en-renovatie", changefreq: "monthly", priority: "0.7" },
  { path: "/sectoren/technische-dienstverlening", changefreq: "monthly", priority: "0.7" },
];
