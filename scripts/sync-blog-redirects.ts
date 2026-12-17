/**
 * Kopieert src/data/blogRedirects.ts naar de plekken die niet uit src kunnen
 * importeren: de prerender-functie (Deno) en de Cloudflare-worker (één bestand).
 */
import { readFileSync, writeFileSync } from "fs";
import { BLOG_REDIRECTS } from "../src/data/blogRedirects";

const src = readFileSync("src/data/blogRedirects.ts", "utf8");
writeFileSync("supabase/functions/_shared/blogRedirects.ts", `// GEGENEREERD door scripts/sync-blog-redirects.ts — niet handmatig wijzigen.\n${src}`);

const START = "// BEGIN BLOG_REDIRECTS (gegenereerd)";
const END = "// END BLOG_REDIRECTS";
const worker = readFileSync("cloudflare-worker.js", "utf8");
const block = `${START}\nconst BLOG_REDIRECTS = ${JSON.stringify(BLOG_REDIRECTS, null, 2)};\n${END}`;
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const re = new RegExp(`${esc(START)}[\\s\\S]*?${esc(END)}`);
if (!re.test(worker)) throw new Error("Markers niet gevonden in cloudflare-worker.js");
writeFileSync("cloudflare-worker.js", worker.replace(re, block));
console.log(`blog redirects gesynchroniseerd (${Object.keys(BLOG_REDIRECTS).length})`);
