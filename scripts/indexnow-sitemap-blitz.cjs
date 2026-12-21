/**
 * scripts/indexnow-sitemap-blitz.cjs
 * Reads all verified live URLs from public/sitemap-*.xml and submits them
 * in batches of 10,000 to https://api.indexnow.org/indexnow.
 */
const fs = require('fs');
const path = require('path');

const HOST = 'talentxcel.in';
const KEY = 'e8f4a1b2c3d54e6f9a0b1c2d3e4f5a6b';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

function extractUrlsFromSitemaps(publicDir) {
  const files = fs
    .readdirSync(publicDir)
    .filter((f) => /^sitemap-.*\.xml$/i.test(f) && f !== 'sitemap-root.xml');

  const urlSet = new Set();
  for (const file of files) {
    const xml = fs.readFileSync(path.join(publicDir, file), 'utf8');
    const matches = xml.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/g);
    for (const m of matches) {
      urlSet.add(m[1].trim());
    }
  }
  return Array.from(urlSet);
}

async function main() {
  const publicDir = path.join(process.cwd(), 'public');
  const urls = extractUrlsFromSitemaps(publicDir);
  console.log(`Found ${urls.length} unique live sitemap URLs.`);

  if (urls.length === 0) return;

  const BATCH_SIZE = 10000;
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE);
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: KEY_LOCATION,
        urlList: batch,
      }),
    });
    const text = await res.text();
    console.log(
      `Batch ${Math.floor(i / BATCH_SIZE) + 1}: submitted ${batch.length} URLs -> HTTP ${res.status} ${text}`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
