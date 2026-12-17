// Cloudflare Worker: Bot Detection & Prerender Proxy
// Custom Domain: b2bgroeimachine.io
//
// Required environment variables (Worker Settings > Variables and Secrets):
//   SUPABASE_ANON_KEY  -- publishable key van het Lovable Cloud-project
//                         (VITE_SUPABASE_PUBLISHABLE_KEY in .env)
//   PRERENDER_SECRET   -- optional shared secret validated by your Supabase function

// De canonieke host van de site. Staat hier als losse constante zodat een
// eventuele overstap naar www (of terug) op één plek gebeurt -- let op: de
// sitemap, index.html en de prerender-functie moeten dan mee.
const SITE_ORIGIN          = "https://www.b2bgroeimachine.io";
const DEFAULT_OG_IMAGE     = `${SITE_ORIGIN}/og/default.png`;

// Prerender, sitemap en rss draaien op het Lovable Cloud-project: daar staan
// ook blog_posts, playbooks en glossary_terms. Het losse Supabase-project
// (sdhsblejnzfacqafzbuc) heeft deze functies niet en een lege content-tabel;
// wijs hier dus nooit meer naartoe.
const FUNCTIONS_BASE       = "https://snymrcialncxkcsibkjv.supabase.co/functions/v1";
const PRERENDER_URL        = `${FUNCTIONS_BASE}/prerender`;
const SITEMAP_URL          = `${FUNCTIONS_BASE}/sitemap`;
const RSS_URL              = `${FUNCTIONS_BASE}/rss`;
const ORIGIN_URL           = "https://eco-signal-link.lovable.app";
const PRERENDER_TIMEOUT_MS = 5000;
const CACHE_TTL_EDGE       = 86400; // 24h CDN cache
const CACHE_TTL_WORKER     = 3600;  // 1h  Worker cache

const BOT_AGENTS = [
  'googlebot', 'google-inspectiontool', 'googleweblight',
  'bingbot', 'yandexbot', 'duckduckbot', 'baiduspider',
  'slurp', 'facebot', 'facebookexternalhit', 'twitterbot', 'linkedinbot',
  'whatsapp', 'telegrambot', 'applebot', 'semrushbot', 'ahrefsbot',
  'mj12bot', 'dotbot', 'petalbot', 'bytespider', 'gptbot', 'chatgpt',
  'claudebot', 'claudeai', 'anthropic', 'ia_archiver', 'pinterest',
  'slackbot', 'discordbot', 'embedly', 'quora link preview', 'showyoubot',
  'outbrain', 'rogerbot', 'seznambot', 'developers.google.com',
  'mediapartners-google', 'adsbot-google', 'screaming frog',
  'chrome-lighthouse',
  // AI-zoekmachines en -assistenten: voeren geen JavaScript uit, dus zonder
  // prerender zien zij een lege <div id="root">.
  'oai-searchbot', 'chatgpt-user', 'perplexitybot', 'perplexity-user',
  'claude-searchbot', 'claude-user', 'meta-externalagent', 'amazonbot',
  'cohere-ai', 'youbot', 'duckassistbot', 'mistralai-user', 'ccbot',
];

// Crawlers die JavaScript zelf renderen. Zij krijgen de echte SPA (met een
// server-side gecorrigeerde canonical), zodat Google exact dezelfde inhoud
// indexeert als bezoekers zien en er geen verschil met de (soberder)
// prerender-HTML ontstaat.
const RENDERING_BOTS = [
  'googlebot', 'google-inspectiontool', 'googleweblight', 'storebot-google',
  'adsbot-google', 'mediapartners-google', 'developers.google.com',
  'chrome-lighthouse', 'bingbot', 'bingpreview', 'applebot',
];

function isRenderingBot(userAgent) {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return RENDERING_BOTS.some(bot => ua.includes(bot));
}

const STATIC_EXTENSIONS = /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?|ttf|eot|map|webp|avif|json)$/i;

// Supported language prefixes for Weglot subdirectory routing.
// /en/* and /en  -> origin path stripped, English version served.
// All other paths default to Dutch (no prefix).
const LANG_PREFIXES = ['en'];

function parseLangPrefix(pathname) {
  const match = pathname.match(/^\/([a-z]{2})(\/.*)?$/);
  if (match && LANG_PREFIXES.includes(match[1])) {
    return { lang: match[1], rest: match[2] || '/' };
  }
  return null;
}

// HTMLRewriter handler: injects window.__WG_LANG + hreflang + canonical for translated subpaths.
class LangInjector {
  constructor(lang, pathWithoutPrefix) {
    this.lang = lang;
    this.path = pathWithoutPrefix;
    this.injectedHead = false;
    this.replacedCanonical = false;
  }
  element(element) {
    if (element.tagName === 'head' && !this.injectedHead) {
      this.injectedHead = true;
      const base = SITE_ORIGIN;
      element.prepend(
        `<script>window.__WG_LANG=${JSON.stringify(this.lang)};</script>` +
        `<link rel="alternate" hreflang="nl" href="${base}${this.path}">` +
        `<link rel="alternate" hreflang="en" href="${base}/${this.lang}${this.path === '/' ? '' : this.path}">` +
        `<link rel="alternate" hreflang="x-default" href="${base}${this.path}">`,
        { html: true }
      );
    }
    if (element.tagName === 'link' && element.getAttribute('rel') === 'canonical' && !this.replacedCanonical) {
      this.replacedCanonical = true;
      const base = SITE_ORIGIN;
      element.setAttribute('href', `${base}/${this.lang}${this.path === '/' ? '' : this.path}`);
    }
    if (element.tagName === 'html') {
      element.setAttribute('lang', this.lang);
    }
  }
}

function rewriteForLang(response, lang, pathWithoutPrefix) {
  return new HTMLRewriter()
    .on('head', new LangInjector(lang, pathWithoutPrefix))
    .on('link[rel="canonical"]', new LangInjector(lang, pathWithoutPrefix))
    .on('html', new LangInjector(lang, pathWithoutPrefix))
    .transform(response);
}

// 301 redirects for removed routes -> most relevant live page
// Let op: /pricing en /hoe-het-werkt zijn weer live pagina's en mogen hier
// nooit meer in staan.
const REDIRECTS_301 = {
  '/datahub': '/pipeline-equation',
};

// BEGIN BLOG_REDIRECTS (gegenereerd)
const BLOG_REDIRECTS = {
  "automatiseer-uw-b2b-data-integratie-stappenplan": "data-integratie-oplossingen-b2b-kies-juiste-model",
  "b2b-crm-attributie-inzichten-datagedreven-marketing": "crm-optimalisatie-b2b-integratie-sales-engagement-tools",
  "b2b-data-integriteit-checks-automatiseren": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "b2b-data-integriteit-verbeteren-fundering-groei": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "b2b-data-kwaliteit-checker-crm-scan-automatisering": "crm-data-opschonen-b2b-praktisch-stappenplan",
  "b2b-datakwaliteit-stappenplan": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "b2b-datakwaliteit-strategie-betrouwbare-groei": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "b2b-growth-engine-bouwen-voorspelbare-groei": "strategisch-groeimodel-bouwen-voorspelbare-b2b-groei",
  "b2b-intent-data-gebruiken-koopsignalen-herkennen": "b2b-intent-data-gebruiken-bedrijven-herkennen",
  "b2b-klantretentie-strategie-winstgevende-klanten-behouden": "churn-reductie-strategie-b2b-data-analyse-klantgedrag",
  "b2b-klantsegmentatie-dynamisch-hyper-persoonlijk": "b2b-klantsegmentatie-dynamisch",
  "b2b-klantsegmentatie-engine-bouwen-gids": "b2b-klantsegmentatie-dynamisch",
  "b2b-klantsegmentatie-van-statisch-naar-dynamisch-goud": "b2b-klantsegmentatie-dynamisch",
  "b2b-klantwaarde-berekenen-maximaliseer-winstpotentieel": null,
  "b2b-klantwaarde-maximaliseer-winstpotentieel": null,
  "b2b-klantwaarde-verhogen-maximaliseer-groeipotentieel": null,
  "b2b-klantwerving-automatiseren-systematisch-nieuwe-klanten-vinden": "systematische-leadgeneratie-mkb-stappenplan-constante-pijplijn",
  "b2b-koopsignalen-herkennen-van-data-naar-actie": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "b2b-lead-opvolgen-automatisering": "leadopvolging-automatiseren-praktische-b2b-gids",
  "b2b-lead-scoring-model-configurator-kwalificatie-criteria": "b2b-lead-scoring-model-configurator",
  "b2b-marketing-data-integratie-automatiseren": "marketing-sales-workflow-automatisering",
  "b2b-prospect-zoekmachine-nieuwe-klanten-systematisch-vinden": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "b2b-prospecting-signalen-herkennen-acquisitie": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "b2b-prospectselectie-automatiseren-vind-nieuwe-klanten-systematisch": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "b2b-prospectselectie-automatiseren-vind-snel-nieuwe-klanten": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "b2b-prospectselectie-methoden": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "b2b-sales-outreach-signal-based-targeting": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "b2b-upsell-signalen-herkennen-praktische-gids": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "betere-kwaliteit-leads-aan-sales-leveren-praktische-gids": "leadkwaliteit-meten-b2b-praktische-gids",
  "conversie-optimalisatie-definitie-essentie-b2b-groei": "website-personalisatie-b2b-verhoog-conversie-met-signalen",
  "crm-data-integratie-via-api-praktische-b2b-gids": "data-integratie-oplossingen-b2b-kies-juiste-model",
  "customer-lifetime-value-b2b-calculator": null,
  "customer-lifetime-value-b2b-calculator-werkelijke-waarde-klantrelaties": null,
  "datakwaliteit-automatiseren-van-data-inzicht-naar-actie": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-b2b-groei-automatiseren-analyse": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-b2b-integratie-fouten-vermijden": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-b2b-integratie-succesvolle-data-synchronisatie": "data-synchronisatie-b2b-omnichannel-ervaring",
  "datakwaliteit-b2b-marketing-segmentatie-verbeteren": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-b2b-sales-automatiseren-verbetering": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-b2b-sales-conversie-verhogen": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-b2b-verbeteren-stappen-voor-betrouwbare-groei": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-engineering-bureaus-groei-accurate-leads": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-engineering-bureaus-groei-betrouwbare-leads": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-integratie-b2b-succes-betrouwbare-data": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-marketing-automatiseren": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-sales-optimaliseren-stappenplan": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-verbeteren-b2b-strategie-implementatie": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-b2b-marketing-van-analyse-tot-actie": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-engineering-bureaus-b2b-prospectie-verbeteren": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-marketing-gids-b2b-groei": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-marketing-optimaliseren-b2b": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-marketingdoeleinden-verbeteren": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-marketingdoeleinden-verbeteren-stappenplan": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-sales-b2b-prospectselectie-verbeteren": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-sales-efficienter-leads-selecteren": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-sales-verbeteren-praktische-aanpak-b2b": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-voor-salesteams-verhoog-conversie": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "datakwaliteit-waarborgen-b2b-strategie-praktijk": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "engineering-lead-generatie-automatiseren-stappenplan": "systematische-leadgeneratie-mkb-stappenplan-constante-pijplijn",
  "fases-demand-generation": null,
  "geautomatiseerde-leadopvolging-b2b-sales-succes": "leadopvolging-automatiseren-praktische-b2b-gids",
  "geautomatiseerde-outreach-b2b-efficientie-vs-spam": "geautomatiseerde-outreach-mkb-strategie",
  "groeipotentieel-meten-b2b-verborgen-kansen": null,
  "hoe-meet-u-datakwaliteit-b2b-gids": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "intent-data-analyse-b2b-conversie-gids": "intent-data-inzetten-b2b-sales-praktische-gids",
  "leadgeneratie-strategie-mkb-systematische-instroom": "systematische-leadgeneratie-mkb-stappenplan-constante-pijplijn",
  "leadopvolging-automatiseren-b2b": "leadopvolging-automatiseren-praktische-b2b-gids",
  "leadopvolging-automatiseren-met-signalen": "leadopvolging-automatiseren-praktische-b2b-gids",
  "marketing-data-b2b-segmentatie-conversie-verhogen": "groei-met-marketing-intelligence-b2b-data-naar-conversie",
  "marketing-data-integreren-b2b-leads-opvolgen": "dmu-data-integreren-in-uw-crm-praktische-b2b-gids",
  "marketing-data-integreren-b2b-strategische-groei": "dmu-data-integreren-in-uw-crm-praktische-b2b-gids",
  "marketing-data-integreren-b2b-van-silo-naar-synergie": "dmu-data-integreren-in-uw-crm-praktische-b2b-gids",
  "marketing-data-koppelen-b2b-integratie-roi": "marketingdata-b2b-context-analyse-actie",
  "marketing-data-koppelen-b2b-segmentatie-roi": "marketingdata-b2b-context-analyse-actie",
  "marketing-data-kwaliteit-check-b2b": "datakwaliteit-voor-marketing-verbeteren-praktische-gids",
  "marketingdata-in-b2b-context-diepgaande-analyse-actie": "marketingdata-b2b-context-analyse-actie",
  "marketingdata-maakindustrie-gerichte-campagnes": "marketing-maakindustrie-groei-strategie-niche-markten",
  "predictive-analytics-b2b-churn-voorspellen": "klantgezondheidsscore-berekenen-voorkom-b2b-churn",
  "prospectselectie-automatiseren-b2b-groei-gids": "signaalgebaseerde-prospecting-b2b-koopsignalen-herkennen",
  "sales-pipeline-velocity-verhogen-praktische-b2b-gids": null,
  "segmentatie-versus-targeting-b2b": "b2b-klantsegmentatie-dynamisch",
  "talent-acquisitie-systeem-optimaliseren-technische-profielen": "talent-acquisitie-automatisering-mkb",
  "upselling-cross-selling-b2b-strategieen-datasignalen": null,
  "van-lead-tot-klant-b2b-salessucces": "b2b-leadkwalificatie-checklist-sql-definitie",
  "van-mql-naar-sql-lead-kwalificatie-systeem-bouwen": "b2b-leadkwalificatie-checklist-sql-definitie",
  "voorspelbare-b2b-groei-structuur-boven-talent": "strategisch-groeimodel-bouwen-voorspelbare-b2b-groei",
  "waarom-een-kanaal-niet-genoeg-is": "b2b-sales-cadans-inrichten-praktische-multichannel-gids"
};
// END BLOG_REDIRECTS

// Verwijderde blogartikelen -> meest verwante live artikel (of /blog).
function blogRedirectTarget(path) {
  const m = path.match(/^\/blog\/([^/]+)\/?$/);
  if (!m || !(m[1] in BLOG_REDIRECTS)) return null;
  const target = BLOG_REDIRECTS[m[1]];
  return target ? `/blog/${target}` : '/blog';
}

// De SPA-shell van Lovable heeft voor elke URL de canonical en og:url van de
// homepage. Dat is een tegenstrijdig signaal vóór het renderen; zet ze hier
// server-side op het eigen pad (zonder querystring).
class CanonicalFixer {
  constructor(canonicalUrl) { this.canonicalUrl = canonicalUrl; }
  element(element) {
    if (element.tagName === 'link') element.setAttribute('href', this.canonicalUrl);
    else element.setAttribute('content', this.canonicalUrl);
  }
}

function fixCanonical(response, pathname) {
  const ct = response.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return response;
  const fixer = new CanonicalFixer(`${SITE_ORIGIN}${pathname}`);
  return new HTMLRewriter()
    .on('link[rel="canonical"]', fixer)
    .on('meta[property="og:url"]', fixer)
    .transform(response);
}

function isBot(userAgent) {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return BOT_AGENTS.some(bot => ua.includes(bot));
}

// Scrapers die alleen een linkpreview bouwen. Voor hen is een 503 het einde
// van het verhaal -- ze tonen dan niets en onthouden dat ook nog even. Zoek-
// crawlers krijgen bij een storing juist wel een 503, zodat er geen dunne
// pagina in de index belandt.
const SOCIAL_AGENTS = [
  'facebookexternalhit', 'facebot', 'twitterbot', 'linkedinbot', 'whatsapp',
  'telegrambot', 'slackbot', 'discordbot', 'embedly', 'pinterest',
  'quora link preview', 'showyoubot', 'applebot',
];

function isSocialScraper(userAgent) {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return SOCIAL_AGENTS.some(bot => ua.includes(bot));
}

function isStaticAsset(pathname) {
  return (
    STATIC_EXTENSIONS.test(pathname) ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/_') ||
    pathname.startsWith('/assets/')
  );
}

// Forward to Lovable origin, preserving path and query string.
function toOrigin(request, url) {
  return new Request(
    `${ORIGIN_URL}${url.pathname}${url.search}`,
    {
      method: request.method,
      headers: request.headers,
      body: request.body,
      redirect: 'follow',
    }
  );
}

// Minimal fallback for bots when prerender is unavailable.
function botFallback(pathname, userAgent) {
  return new Response(
    `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex">
  <title>B2B Groeimachine | Van omzetdoel naar opportunity flow</title>
  <meta name="description" content="Wij bouwen een commerciële opportunity-engine: een digitale medewerker die nieuwe kansen creëert, bewijs stapelt en uw verkopers stuurt naar het account dat nu telt.">
  <link rel="canonical" href="${SITE_ORIGIN}${pathname}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="B2B Groeimachine | Van omzetdoel naar opportunity flow">
  <meta property="og:description" content="Wij bouwen een commerciële opportunity-engine: een digitale medewerker die nieuwe kansen creëert, bewijs stapelt en uw verkopers stuurt naar het account dat nu telt.">
  <meta property="og:url" content="${SITE_ORIGIN}${pathname}">
  <meta property="og:image" content="${DEFAULT_OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:type" content="image/png">
  <meta property="og:locale" content="nl_NL">
  <meta property="og:site_name" content="B2BGroeiMachine">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${DEFAULT_OG_IMAGE}">
</head>
<body>
  <h1>B2B Groeimachine</h1>
  <p>Van omzetdoel naar opportunity flow</p>
</body>
</html>`,
    {
      // 200 voor een linkpreview, 503 voor een zoekcrawler: zie SOCIAL_AGENTS.
      status: isSocialScraper(userAgent) ? 200 : 503,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Prerendered': 'fallback',
        'Cache-Control': 'no-store',
      },
    }
  );
}

async function fetchPrerendered(pathname, userAgent, anonKey, secret) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PRERENDER_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${PRERENDER_URL}?path=${encodeURIComponent(pathname)}`,
      {
        signal: controller.signal,
        headers: {
          'User-Agent': userAgent,
          'Accept': 'text/html',
          'Authorization': `Bearer ${anonKey}`,
          'X-Forwarded-Host': 'www.b2bgroeimachine.io',
          'X-Original-Path': pathname,
          ...(secret ? { 'X-Prerender-Secret': secret } : {}),
        },
      }
    );
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const userAgent = request.headers.get('user-agent') || '';

    // 0-pre-pre. Alles naar www. Google indexeert www, en zolang de kale host
    // ook antwoordt verdeelt hij zijn signalen over twee hosts. Kan niet lussen:
    // het doel heeft altijd www.
    if (url.hostname === 'b2bgroeimachine.io') {
      return Response.redirect(`${SITE_ORIGIN}${url.pathname}${url.search}`, 301);
    }

    // 0-pre. Language subdirectory handling (Weglot subdirectory mode)
    // /en/foo -> origin /foo + injected EN language + SEO tags.
    const langInfo = parseLangPrefix(url.pathname);
    let activeLang = null;
    let internalPath = url.pathname;
    if (langInfo) {
      activeLang = langInfo.lang;
      internalPath = langInfo.rest;
    }

    // 0a. Permanent redirects for removed routes
    const redirectTarget = REDIRECTS_301[internalPath] || blogRedirectTarget(internalPath);
    if (redirectTarget) {
      const prefix = activeLang ? `/${activeLang}` : '';
      return Response.redirect(`${SITE_ORIGIN}${prefix}${redirectTarget}`, 301);
    }

    // 0. Proxy /sitemap.xml to dynamic Edge Function
    if (url.pathname === '/sitemap.xml') {
      try {
        const sitemapRes = await fetch(SITEMAP_URL, {
          headers: { 'Accept': 'application/xml', 'apikey': env.SUPABASE_ANON_KEY || '' },
        });
        // Bij een storing de statische sitemap uit de build serveren in plaats
        // van een foutmelding met status 200.
        if (!sitemapRes.ok) return fetch(toOrigin(request, url));
        return new Response(sitemapRes.body, {
          status: 200,
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      } catch (e) {
        return new Response('Sitemap error', { status: 502 });
      }
    }

    // 0b. Serve robots.txt directly (bypass origin)
    if (url.pathname === '/robots.txt') {
      return fetch(toOrigin(request, url));
    }

    // 0c. Proxy /rss.xml to dynamic Edge Function
    if (url.pathname === '/rss.xml') {
      try {
        const rssRes = await fetch(RSS_URL, {
          headers: { 'apikey': env.SUPABASE_ANON_KEY || '' },
        });
        return new Response(await rssRes.text(), {
          status: rssRes.status,
          headers: {
            'Content-Type': 'application/rss+xml; charset=utf-8',
            'Cache-Control': `public, max-age=${CACHE_TTL_WORKER}`,
          },
        });
      } catch {
        return new Response('RSS feed unavailable', { status: 502 });
      }
    }

    // 1. Static assets -> straight to Lovable origin
    if (isStaticAsset(url.pathname)) {
      return fetch(toOrigin(request, url));
    }

    // 2. Bezoekers en JS-renderende crawlers (Google, Bing) -> Lovable origin
    if (!isBot(userAgent) || isRenderingBot(userAgent)) {
      const originUrl = new URL(url.toString());
      originUrl.pathname = internalPath;
      const originResp = await fetch(toOrigin(request, originUrl));
      const ct = originResp.headers.get('content-type') || '';
      if (!ct.includes('text/html')) return originResp;
      if (activeLang) return rewriteForLang(originResp, activeLang, internalPath);
      return fixCanonical(originResp, internalPath);
    }

    // 3. Bot path: check Worker cache first
    const cache = caches.default;
    const cacheKey = new Request(
      `https://prerender-cache.internal${url.pathname}`,
      { method: 'GET' }
    );

    const cached = await cache.match(cacheKey);
    if (cached) {
      return new Response(cached.body, {
        status: cached.status,
        headers: cached.headers,
      });
    }

    // 4. Cache miss: fetch from Supabase prerender function
    if (!env.SUPABASE_ANON_KEY) {
      console.error('[prerender] SUPABASE_ANON_KEY is not set');
      return botFallback(url.pathname, userAgent);
    }

    let prerenderResponse;
    try {
      prerenderResponse = await fetchPrerendered(
        internalPath,
        userAgent,
        env.SUPABASE_ANON_KEY,
        env.PRERENDER_SECRET ?? null
      );
    } catch (err) {
      console.error(`[prerender] fetch error for ${url.pathname}:`, err?.message ?? err);
      return botFallback(url.pathname, userAgent);
    }

    // Een 404/410 van de prerender is een echt antwoord (verwijderd artikel,
    // onbekende route): doorgeven, niet vervangen door de 503-fallback.
    if (prerenderResponse.status === 404 || prerenderResponse.status === 410) {
      return new Response(await prerenderResponse.text(), {
        status: prerenderResponse.status,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Prerendered': 'not-found',
          'Cache-Control': `public, max-age=${CACHE_TTL_WORKER}`,
        },
      });
    }

    if (!prerenderResponse.ok) {
      console.warn(`[prerender] non-OK ${prerenderResponse.status} for ${url.pathname}`);
      return botFallback(url.pathname, userAgent);
    }

    const html = await prerenderResponse.text();
    if (!html || html.trim().length < 100) {
      console.warn(`[prerender] empty body for ${url.pathname}`);
      return botFallback(url.pathname, userAgent);
    }

    let response = new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Prerendered': 'true',
        'Cache-Control': `public, max-age=${CACHE_TTL_WORKER}, s-maxage=${CACHE_TTL_EDGE}`,
      },
    });

    if (activeLang) {
      response = rewriteForLang(response, activeLang, internalPath);
    }

    // 5. Store in Worker cache without blocking the response
    ctx.waitUntil(cache.put(cacheKey, response.clone()));

    return response;
  },
};
