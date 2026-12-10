const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const keyPath = path.resolve(__dirname, '..', 'gsc-service-account.json');
const statePath = path.resolve(__dirname, 'data', 'indexing-submitted.json');

function b64(s) {
  return Buffer.from(s).toString('base64url');
}

async function getToken(key, scope) {
  const now = Math.floor(Date.now() / 1000);
  const h = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const c = b64(JSON.stringify({ iss: key.client_email, scope, aud: 'https://oauth2.googleapis.com/token', exp: now + 3600, iat: now }));
  const sig = crypto.sign('RSA-SHA256', Buffer.from(`${h}.${c}`), key.private_key).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${h}.${c}.${sig}`,
  });
  const data = await res.json();
  if (!data.access_token) throw new Error(JSON.stringify(data));
  return data.access_token;
}

async function main() {
  const key = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
  fs.mkdirSync(path.dirname(statePath), { recursive: true });

  const submitted = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {};
  const jobsXml = await (await fetch('https://talentxcel.in/sitemap-jobs.xml')).text();
  const entries = [...jobsXml.matchAll(/<url>\s*<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g)].map((m) => ({
    url: m[1],
    lastmod: m[2],
  }));

  const indiaEntries = entries.filter(
    (e) =>
      !submitted[e.url] &&
      /india|bangalore|bengaluru|mumbai|delhi|hyderabad|pune|chennai|noida|gurgaon|gurugram|varanasi|trichy|salem|calicut|patiala|belgaum|kolkata|ahmedabad|jaipur|lucknow|chandigarh|kochi|indore|bhopal|nagpur|-in-/i.test(
        e.url
      )
  );

  const highIntentRe = /bhel|wipro|tcs|cognizant|infosys|deloitte|amazon|hdfc|airtel|swiggy|varanasi|trichy|salem|calicut|patiala|belgaum|ongc|mrpl|sbi|data-analyst|software-engineer|digital-marketing|graduate-engineer-trainee|fresher/i;
  indiaEntries.sort((a, b) => {
    const aBoost = highIntentRe.test(a.url) ? 1 : 0;
    const bBoost = highIntentRe.test(b.url) ? 1 : 0;
    if (aBoost !== bBoost) return bBoost - aBoost;
    return b.lastmod.localeCompare(a.lastmod);
  });

  const batch = indiaEntries.slice(0, 195).map((e) => e.url);
  if (batch.length === 0) {
    console.log('All India job URLs in sitemap-jobs.xml have already been submitted!');
    return;
  }

  const token = await getToken(key, 'https://www.googleapis.com/auth/indexing');
  let ok = 0;
  let quotaHit = false;

  for (let i = 0; i < batch.length && !quotaHit; i += 10) {
    const chunk = batch.slice(i, i + 10);
    const results = await Promise.all(
      chunk.map(async (url) => {
        const res = await fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ url, type: 'URL_UPDATED' }),
        });
        return { status: res.status, url };
      })
    );
    for (const r of results) {
      if (r.status === 200) {
        submitted[r.url] = new Date().toISOString();
        ok++;
      } else if (r.status === 429) {
        quotaHit = true;
      }
    }
  }

  fs.writeFileSync(statePath, JSON.stringify(submitted, null, 2));
  console.log(`Daily Indexing Blitz: ${ok} submitted today | Total tracked: ${Object.keys(submitted).length} | quotaHit=${quotaHit}`);
}

main().catch(console.error);
