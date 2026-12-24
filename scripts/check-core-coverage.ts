import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Fails the build if a prerendered page renders a character that the preloaded JuliaMono
// core layer cannot draw but the unpreloaded full layer can.
//
// The core layer (see scripts/subset-fonts.ts) is cut to the characters that occur
// outside the media dataset, on the reasoning that an entry title is never on screen at
// first paint. When that reasoning holds, a cold visit paints entirely from preloaded
// faces. When it stops holding — a new UI string with an unusual glyph, a subregion name
// gaining a diacritic, a dataset value leaking into chrome — the page still renders, but
// that character now waits on an unpreloaded 75 KB face and flashes in the fallback
// first. That is exactly the regression the subsetting work exists to prevent, and it is
// invisible on a warm local connection, so it is asserted here instead.
//
// Only the gap between the layers counts. A character neither layer can draw (JuliaMono
// has no ﷺ, ＋ or CJK) has always come straight from the OS font and costs nothing, so
// flagging those would be noise — which is why this reads the coverage the subsetter
// measured off each cut font's cmap rather than just the core's unicode-range.
//
// Static routes only, which is the point: entry pages are server-rendered on demand and
// are where non-core glyphs are expected to live.
//
// Fix a failure by widening the core set (DATASET_SOURCES in subset-fonts.ts) and
// re-running `pnpm subset-fonts`, or by changing the offending string.

const APP_DIR = join(process.cwd(), ".next/server/app");
const COVERAGE_FILE = join(process.cwd(), "scripts/julia-coverage.json");

function parseRange(value: string): Set<number> {
  const set = new Set<number>();
  if (!value) return set;
  for (const part of value.split(",")) {
    const [lo, hi] = part.trim().replace(/^U\+/, "").split("-").map((h) => parseInt(h, 16));
    for (let cp = lo; cp <= (hi ?? lo); cp++) set.add(cp);
  }
  return set;
}

/** What each layer can draw, as measured when the fonts were cut. */
function coverage(): { core: Set<number>; fullOnly: Set<number> } {
  let raw: string;
  try {
    raw = readFileSync(COVERAGE_FILE, "utf8");
  } catch {
    throw new Error(`${COVERAGE_FILE} missing — run \`pnpm subset-fonts --force\` first`);
  }
  const parsed = JSON.parse(raw) as { core: string; fullOnly: string };
  return { core: parseRange(parsed.core), fullOnly: parseRange(parsed.fullOnly) };
}

function htmlFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) htmlFiles(full, acc);
    else if (entry.name.endsWith(".html")) acc.push(full);
  }
  return acc;
}

/** Rendered text of a page: markup, inline script/style and SVG path data removed. */
function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&[a-z]+;/g, " ");
}

function main(): void {
  const { core, fullOnly } = coverage();
  const pages = htmlFiles(APP_DIR);
  if (!pages.length) throw new Error(`no prerendered pages under ${APP_DIR} — run the build first`);

  const offenders = new Map<number, Set<string>>();
  for (const page of pages) {
    const name = page.slice(APP_DIR.length + 1);
    for (const ch of visibleText(readFileSync(page, "utf8"))) {
      const cp = ch.codePointAt(0)!;
      if (cp < 0x20 || !fullOnly.has(cp)) continue;
      if (!offenders.has(cp)) offenders.set(cp, new Set());
      offenders.get(cp)!.add(name);
    }
  }

  if (offenders.size) {
    console.error(
      `[check-core-coverage] ${offenders.size} character(s) render on a prerendered page ` +
        `but sit in the gap between the layers — each waits on an unpreloaded face and flashes:`,
    );
    for (const [cp, where] of offenders) {
      const list = [...where];
      console.error(
        `  ${JSON.stringify(String.fromCodePoint(cp))} U+${cp.toString(16).toUpperCase().padStart(4, "0")} ` +
          `on ${list.slice(0, 3).join(", ")}${list.length > 3 ? ` (+${list.length - 3} more)` : ""}`,
      );
    }
    process.exit(1);
  }

  console.log(`[check-core-coverage] ok — ${pages.length} prerendered pages; core draws ${core.size} codepoints, ${fullOnly.size} more reachable only via the full layer.`);
}

main();
