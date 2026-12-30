#!/usr/bin/env node
// Writes public/data/filings.json: for every company in the knowledge base, the
// newest annual and quarterly reports (with links), a few reported figures and
// an estimated date for the next results. Source: the SEC's public JSON API
// (data.sec.gov), which asks for an identifying User-Agent and < 10 requests/s.
// Best effort: a company that fails keeps its previous entry.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { cik10, summarize } from "./lib/filings.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(root, "public", "data", "filings.json");
const KNOWLEDGE = path.join(root, "src", "lib", "serenity", "knowledge.ts");
// The SEC refuses requests that do not name a contact address. It must be a
// real one, so it comes from a repository secret and this step waits for it.
const CONTACT = process.env.SEC_CONTACT_EMAIL?.trim();
const UA = `SerenityStock ${CONTACT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    await sleep(attempt ? 2000 * attempt : 150);
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
    if (res.ok) return res.json();
    if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status}`);
  }
  throw new Error("gave up after retries");
}

async function main() {
  if (!CONTACT) {
    console.log("SEC_CONTACT_EMAIL is not set; skipping filings (the app falls back to its checked sources).");
    return;
  }
  const source = await readFile(KNOWLEDGE, "utf8");
  const tickers = [...source.matchAll(/^ {2}([A-Z]{1,5}): \{$/gm)].map((m) => m[1]);
  if (!tickers.length) throw new Error("no tickers found in knowledge.ts");

  let previous = {};
  try {
    previous = JSON.parse(await readFile(OUT, "utf8")).companies ?? {};
  } catch {
    /* first run */
  }

  const today = new Date().toISOString().slice(0, 10);
  const map = new Map(
    Object.values(await get("https://www.sec.gov/files/company_tickers.json")).map((c) => [c.ticker, c.cik_str]),
  );

  const companies = {};
  const missing = [];
  let ok = 0;
  for (const ticker of tickers) {
    const cik = map.get(ticker);
    if (!cik) {
      missing.push(ticker);
      continue;
    }
    try {
      const submissions = await get(`https://data.sec.gov/submissions/CIK${cik10(cik)}.json`);
      const facts = await get(`https://data.sec.gov/api/xbrl/companyfacts/CIK${cik10(cik)}.json`).catch(() => null);
      const s = summarize({ ticker, cik, submissions, facts, today });
      if (s) {
        companies[ticker] = { ...s, checked: today };
        ok++;
      }
    } catch (err) {
      console.error(`${ticker}: ${err.message}`);
      if (previous[ticker]) companies[ticker] = previous[ticker];
    }
  }
  if (!ok) {
    console.error("No filings fetched; keeping the existing file.");
    return;
  }
  await writeFile(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), companies }, null, 1) + "\n");
  console.log(`Filings for ${ok}/${tickers.length} companies. Not at the SEC: ${missing.join(", ") || "none"}.`);
}

main().catch((err) => {
  // Never fail the daily pipeline over an optional source.
  console.error("Filings step skipped:", err.message);
});
