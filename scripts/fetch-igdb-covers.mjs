// Downloads game covers from the IGDB API into public/images/games.
//
//   npm run fetch:covers             download covers that are still missing
//   npm run fetch:covers -- --refresh  download every cover again
//
// Needs IGDB_CLIENT_ID and IGDB_CLIENT_SECRET in .env.local (a free app from dev.twitch.tv).
// Run it by hand when games are added. The website never calls IGDB.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imageDir = path.join(root, 'public', 'images', 'games');
const idsPath = path.join(root, 'lib', 'igdb-cover-ids.ts');
const sourcesPath = path.join(root, 'lib', 'igdb-cover-sources.json');
const refresh = process.argv.includes('--refresh');

// These covers come from official press kits, see lib/game-covers.ts.
const PRESS_KIT = new Set(['arc-raiders', 'satisfactory']);

// Covers to take off the site, e.g. when a publisher asks. Add the game id and run the script again:
// the image is deleted and the game goes back to the generated card.
const REMOVED = new Set([]);

// Our name differs from IGDB's name.
const IGDB_NAMES = {
  'gta-v-enhanced': 'Grand Theft Auto V',
  'the-last-of-us-part-i': 'The Last of Us Part I',
  'fortnite-ue5-creative': 'Fortnite',
  'the-witcher-3-nextgen': 'The Witcher 3: Wild Hunt',
  'resident-evil-4-remake': 'Resident Evil 4',
  'minecraft-rtx': 'Minecraft: Java Edition',
};

// Exact IGDB slug for a game the script cannot match on its own, e.g. 'delta-force': 'delta-force--1'.
const IGDB_SLUGS = {
  'delta-force': 'delta-force--1',
  'fortnite': 'fortnite', // 'fortnite--2' is the Chinese release
  'crimson-desert': 'crimson-desert-enhanced--1',
  'dragons-dogma-2': 'dragons-dogma-ii',
  'senua-saga-hellblade-ii': 'hellblade-ii-senuas-saga',
  'warhammer-40000-space-marine-2': 'warhammer-40000-space-marine-ii',
  'baldurs-gate-3': 'baldurs-gate-iii',
  'alan-wake-2': 'alan-wake-ii',
  'overwatch-2': 'overwatch--1',
};

const normalize = (name) => name
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();
const quote = (text) => `"${text.replace(/["\\]/g, '')}"`;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const releaseYear = (game) => game.first_release_date
  ? new Date(game.first_release_date * 1000).getUTCFullYear()
  : undefined;

function readGames() {
  const source = fs.readFileSync(path.join(root, 'lib', 'hardware-client-data.ts'), 'utf8');
  const json = source.match(/export const allGames: Game\[\] = (\[.*?\]);\r?\n/s)?.[1];
  if (!json) throw new Error('Could not read allGames. Run "npm run generate:hardware-client" first.');
  return JSON.parse(json);
}

async function getToken(clientId, clientSecret) {
  const response = await fetch('https://id.twitch.tv/oauth2/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: 'client_credentials' }),
  });
  if (!response.ok) throw new Error(`Twitch refused the keys (HTTP ${response.status}). Check IGDB_CLIENT_ID and IGDB_CLIENT_SECRET.`);
  return (await response.json()).access_token;
}

function createClient(clientId, token) {
  return async (body) => {
    await wait(300); // IGDB allows 4 requests per second.
    const response = await fetch('https://api.igdb.com/v4/games', {
      method: 'POST',
      headers: { 'Client-ID': clientId, Authorization: `Bearer ${token}`, Accept: 'application/json' },
      body: `fields name,slug,url,first_release_date,cover.image_id; ${body}`,
    });
    if (!response.ok) throw new Error(`IGDB request failed (HTTP ${response.status}): ${(await response.text()).slice(0, 200)}`);
    return response.json();
  };
}

/** The exact-name result whose release year is closest to ours, or null when that is not clear. */
function pickMatch(game, name, candidates) {
  const wanted = normalize(name);
  const ranked = candidates
    .filter((candidate) => candidate.cover?.image_id && normalize(candidate.name) === wanted)
    .map((candidate) => ({ candidate, gap: Math.abs((releaseYear(candidate) ?? Infinity) - game.releaseYear) }))
    .sort((a, b) => a.gap - b.gap);
  if (!ranked.length || (ranked.length > 1 && ranked[0].gap === ranked[1].gap)) return null;
  return ranked[0].candidate;
}

async function downloadCover(id, imageId) {
  const response = await fetch(`https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${imageId}.jpg`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const image = await sharp(Buffer.from(await response.arrayBuffer()))
    .resize(300, 400, { fit: 'cover' })
    .webp({ quality: 78 })
    .toBuffer();
  fs.writeFileSync(path.join(imageDir, `${id}.webp`), image);
}

function saveIndex(sources) {
  const ids = Object.keys(sources).sort();
  fs.writeFileSync(sourcesPath, `${JSON.stringify(Object.fromEntries(ids.map((id) => [id, sources[id]])), null, 2)}\n`);
  fs.writeFileSync(idsPath, [
    '// Generated by scripts/fetch-igdb-covers.mjs. The IGDB page of each cover is in igdb-cover-sources.json.',
    `export const IGDB_COVER_IDS: readonly string[] = ${JSON.stringify(ids)};`,
    '',
  ].join('\n'));
}

async function main() {
  const envPath = path.join(root, '.env.local');
  if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
  const { IGDB_CLIENT_ID: clientId, IGDB_CLIENT_SECRET: clientSecret } = process.env;

  const previous = fs.existsSync(sourcesPath) ? JSON.parse(fs.readFileSync(sourcesPath, 'utf8')) : {};
  const games = readGames();
  for (const id of REMOVED) fs.rmSync(path.join(imageDir, `${id}.webp`), { force: true });
  const sources = Object.fromEntries(Object.entries(previous).filter(([id]) => (
    !PRESS_KIT.has(id) && fs.existsSync(path.join(imageDir, `${id}.webp`))
  )));
  saveIndex(sources);

  const pending = games.filter(({ id }) => !PRESS_KIT.has(id) && !REMOVED.has(id) && (refresh || !sources[id]));
  if (!pending.length) {
    console.log(`Nothing to download. ${Object.keys(sources).length} IGDB covers are in place.`);
    return;
  }
  if (!clientId || !clientSecret) throw new Error('Add IGDB_CLIENT_ID and IGDB_CLIENT_SECRET to .env.local first.');

  const query = createClient(clientId, await getToken(clientId, clientSecret));
  const problems = [];
  let saved = 0;

  for (const game of pending) {
    const name = IGDB_NAMES[game.id] ?? game.name;
    const slug = IGDB_SLUGS[game.id];
    let match;
    let candidates;
    if (slug) {
      candidates = await query(`where slug = ${quote(slug)};`);
      match = candidates.find((candidate) => candidate.cover?.image_id);
    } else {
      candidates = await query(`where name ~ ${quote(name)}; limit 50;`);
      match = pickMatch(game, name, candidates);
      if (!match && !candidates.length) {
        candidates = await query(`search ${quote(name)}; limit 10;`);
        match = pickMatch(game, name, candidates);
      }
    }
    if (!match) {
      const options = candidates.slice(0, 5).map((item) => `${item.slug} (${releaseYear(item) ?? 'no date'}${item.cover ? '' : ', no cover'})`);
      problems.push(`${game.id}: no clear match. Options: ${options.join(', ') || 'none'}`);
      continue;
    }
    try {
      await downloadCover(game.id, match.cover.image_id);
      sources[game.id] = { name: match.name, url: match.url, imageId: match.cover.image_id };
      saved += 1;
      console.log(`${game.id} <- ${match.slug} (${releaseYear(match) ?? 'no date'})`);
    } catch (error) {
      problems.push(`${game.id}: download failed, ${error.message}`);
    }
  }

  saveIndex(sources);
  console.log(`\nSaved ${saved} covers. ${Object.keys(sources).length} IGDB covers are in place.`);
  if (problems.length) {
    console.log(`\n${problems.length} games keep the generated card. Put the right slug in IGDB_SLUGS and run again:`);
    for (const problem of problems) console.log(`- ${problem}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
