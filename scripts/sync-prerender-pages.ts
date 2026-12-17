/**
 * Genereert supabase/functions/_shared/spaPages.ts: titel, beschrijving en
 * leesbare inhoud voor SPA-pagina's die de prerender anders als lege shell met
 * de homepage-titel zou tonen. De edge function kan niet uit src importeren,
 * dus deze gegevens worden hier uit de React-bron gehaald.
 *
 * Draaien na een wijziging aan deze pagina's: npx tsx scripts/sync-prerender-pages.ts
 */
import { readFileSync, writeFileSync } from "fs";
import { seoLandingPages } from "../src/data/seoLandingPages";
import { BREIN_DIENSTEN } from "../src/data/breinDiensten";
import { sectors } from "../src/data/sectors";

/** Route → paginabestand met een usePageMeta({ title, description }). */
const PAGE_FILES: Record<string, string> = {
  "/de-engine": "src/pages/DeEngine.tsx",
  "/werkomgeving": "src/pages/Werkomgeving.tsx",
  "/signalen": "src/pages/Signalen.tsx",
  "/hoe-het-werkt": "src/pages/HoeHetWerktV2.tsx",
  "/privacy": "src/pages/Privacy.tsx",
  "/terms": "src/pages/Terms.tsx",
  "/cookies": "src/pages/Cookies.tsx",
  "/demo": "src/pages/Demo.tsx",
  "/give-aways": "src/pages/GiveAways.tsx",
  "/hcm-arnhem": "src/pages/HcmArnhemPage.tsx",
  "/tools/funnel-calculator": "src/pages/FunnelCalculatorPage.tsx",
  "/tools/pipeline-value": "src/pages/PipelineValuePage.tsx",
  "/cheatsheet/signal-prospecting": "src/pages/SignalCheatsheet.tsx",
  "/cheatsheet/linkedin-outreach": "src/pages/LinkedInOutreach.tsx",
  "/cheatsheet/hubspot-pipeline": "src/pages/HubSpotPipeline.tsx",
  "/cheatsheet/icp-ai": "src/pages/IcpAi.tsx",
  "/cheatsheet/multichannel-sequencing": "src/pages/MultichannelSequencing.tsx",
  "/cheatsheet/gamma-presentaties": "src/pages/GammaCheatsheet.tsx",
};

interface SpaPage {
  title: string;
  description: string;
  h1: string;
  /** Platte tekstblokken; de prerender escapet en zet ze in <p>/<h2>/<ul>. */
  sections: { heading?: string; paragraphs?: string[]; list?: string[] }[];
  faqs?: { q: string; a: string }[];
}

/** Leest een string-literal ("…", '…' of `…` zonder ${}) na `key:`. */
function readLiteral(src: string, key: string): string | null {
  const m = src.match(new RegExp(`${key}:\\s*(?:\\n\\s*)?(["'\`])((?:\\\\.|(?!\\1)[\\s\\S])*)\\1`));
  if (!m || m[2].includes("${")) return null;
  return m[2].replace(/\\(["'`\\])/g, "$1").replace(/\s+/g, " ").trim();
}

function h1FromTitle(title: string): string {
  return title.split(/\s[|·—]\s/)[0].trim();
}

const pages: Record<string, SpaPage> = {};

for (const [route, file] of Object.entries(PAGE_FILES)) {
  const src = readFileSync(file, "utf8");
  const call = src.slice(src.indexOf("usePageMeta({"));
  const title = readLiteral(call, "title");
  const description = readLiteral(call, "description");
  if (!title || !description) throw new Error(`Geen statische title/description in ${file}`);
  pages[route] = { title, description, h1: h1FromTitle(title), sections: [{ paragraphs: [description] }] };
}

for (const p of seoLandingPages) {
  pages[`/${p.slug}`] = {
    title: p.metaTitle,
    description: p.metaDescription,
    h1: p.h1,
    sections: [
      { paragraphs: [p.intro] },
      { heading: p.problemTitle, list: p.problems },
      { heading: p.solutionTitle, paragraphs: [p.solutionLead], list: p.features.map((f) => `${f.title}: ${f.description}`) },
      { heading: p.proofTitle, list: p.proof.map((x) => `${x.metric} ${x.label}`) },
    ],
    faqs: p.faqs,
  };
}

for (const d of BREIN_DIENSTEN) {
  pages[`/diensten/${d.slug}`] = {
    title: d.meta.title,
    description: d.meta.description,
    h1: d.hero.kop.map((regel) => regel.map((seg) => seg.text).join(" ")).join(" ").replace(/\s+/g, " ").replace(/ ([,.!?])/g, "$1").trim(),
    sections: [
      { paragraphs: [d.hero.lead] },
      { heading: d.probleem.titel, paragraphs: [d.probleem.lead], list: d.probleem.punten.map((x) => `${x.naam}: ${x.body}`) },
      { heading: d.overname.titel, paragraphs: [d.overname.lead], list: d.overname.taken.map((x) => `${x.naam}: ${x.body}`) },
      { heading: d.stappenKop?.titel ?? "Zo werkt het", list: d.stappen.map((x) => `${x.naam}: ${x.body}`) },
      { heading: d.oplevering.titel, list: d.oplevering.punten },
    ],
    faqs: d.faq.map((f) => ({ q: f.question, a: f.answer })),
  };
}

const out = `// GEGENEREERD door scripts/sync-prerender-pages.ts — niet handmatig wijzigen.
export interface SpaPage {
  title: string;
  description: string;
  h1: string;
  sections: { heading?: string; paragraphs?: string[]; list?: string[] }[];
  faqs?: { q: string; a: string }[];
}

export const SPA_PAGES: Record<string, SpaPage> = ${JSON.stringify(pages, null, 2)};
`;
writeFileSync("supabase/functions/_shared/spaPages.ts", out);
console.log(`spa pages gesynchroniseerd (${Object.keys(pages).length})`);

// Sectorpagina's (/sectoren/:slug): de prerender had hiervoor een eigen,
// handmatig bijgehouden kopie die achterliep (nieuwe sectoren gaven een 404
// aan crawlers zonder JavaScript). Nu uit dezelfde bron als de SPA.
const sectorPages = Object.fromEntries(
  sectors.map((s) => [
    s.slug,
    {
      title: s.title,
      tagline: s.tagline,
      description: s.description,
      metaTitle: s.metaTitle,
      metaDescription: s.metaDescription,
      challenges: s.challenges,
      solutions: s.solutions,
      signals: s.signals,
    },
  ]),
);

const sectorOut = `// GEGENEREERD door scripts/sync-prerender-pages.ts — niet handmatig wijzigen.
export interface SectorPage {
  title: string;
  tagline: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  challenges: string[];
  solutions: string[];
  signals: string[];
}

export const SECTOR_PAGES: Record<string, SectorPage> = ${JSON.stringify(sectorPages, null, 2)};
`;
writeFileSync("supabase/functions/_shared/sectorPages.ts", sectorOut);
console.log(`sectorpagina's gesynchroniseerd (${sectors.length})`);
