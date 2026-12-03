import * as cheerio from 'cheerio';

export interface ContestResult { name: string; date: string; rating: number; rank: number | null }
export interface PlatformStats {
  username: string;
  profileUrl: string;
  rating: number | null;
  maxRating: number | null;
  title: string | null;
  globalRank: number | null;
  countryRank: number | null;
  contests: ContestResult[];
}

/** A failure whose message is safe to show to the mentor. */
export class StatsError extends Error {}

const request = async (url: string) => {
  try {
    return await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(15_000),
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
  } catch {
    throw new StatsError('The site could not be reached. Try again later.');
  }
};

const toNumber = (text: unknown) => {
  const digits = String(text ?? '').replace(/,/g, '').match(/\d+/);
  return digits ? Number(digits[0]) : null;
};

export function parseCodechef(html: string, username: string): PlatformStats {
  const $ = cheerio.load(html);
  const block = $('#rating-block-all').length ? $('#rating-block-all') : $('.rating-header').first().parent();
  const history = html.match(/var all_rating = (\[.*?\]);\s*$/m);
  if (!block.length && !history) throw new StatsError('CodeChef returned a page that could not be read.');

  let contests: ContestResult[] = [];
  if (history) {
    try {
      const entries = JSON.parse(history[1]) as Record<string, string>[];
      contests = entries.map((c) => ({
        name: c.name,
        date: new Date(`${c.end_date.replace(' ', 'T')}+05:30`).toISOString(),
        rating: Number(c.rating),
        rank: toNumber(c.rank),
      }));
    } catch {
      throw new StatsError('CodeChef changed its page format, so its history could not be read.');
    }
  }
  const stars = block.find('.rating-star span').length;
  const ranks = block.find('.rating-ranks strong').map((_, el) => $(el).text()).get();
  return {
    username,
    profileUrl: `https://www.codechef.com/users/${encodeURIComponent(username)}`,
    rating: toNumber(block.find('.rating-number').first().contents().first().text()),
    maxRating: toNumber(block.find('small').first().text()),
    title: stars ? `${stars}★` : null,
    globalRank: toNumber(ranks[0]),
    countryRank: toNumber(ranks[1]),
    contests,
  };
}

async function fetchCodechef(username: string) {
  const res = await request(`https://www.codechef.com/users/${encodeURIComponent(username)}`);
  if (res.status === 404 || (res.status >= 300 && res.status < 400)) {
    throw new StatsError(`No CodeChef user named "${username}".`);
  }
  if (!res.ok) throw new StatsError('CodeChef is not responding right now. Try again later.');
  return parseCodechef(await res.text(), username);
}

async function codeforcesCall<T>(path: string, username: string): Promise<T> {
  const res = await request(`https://codeforces.com/api/${path}${encodeURIComponent(username)}`);
  const body = await res.json().catch(() => null) as { status: string; comment?: string; result: T } | null;
  if (body?.status === 'OK') return body.result;
  if (/not found/i.test(body?.comment ?? '')) throw new StatsError(`No Codeforces user named "${username}".`);
  throw new StatsError('Codeforces is not responding right now. Try again later.');
}

async function fetchCodeforces(username: string): Promise<PlatformStats> {
  const [user] = await codeforcesCall<{ handle: string; rating?: number; maxRating?: number; rank?: string }[]>(
    'user.info?handles=', username);
  const history = await codeforcesCall<
    { contestName: string; rank: number; ratingUpdateTimeSeconds: number; newRating: number }[]
  >('user.rating?handle=', username);
  return {
    username: user.handle,
    profileUrl: `https://codeforces.com/profile/${encodeURIComponent(user.handle)}`,
    rating: user.rating ?? null,
    maxRating: user.maxRating ?? null,
    title: user.rank ?? null,
    globalRank: null,
    countryRank: null,
    contests: history.map((c) => ({
      name: c.contestName,
      date: new Date(c.ratingUpdateTimeSeconds * 1000).toISOString(),
      rating: c.newRating,
      rank: c.rank,
    })),
  };
}

// Successful results are cached for 15 minutes; concurrent requests share one fetch.
const TTL = 15 * 60_000;
const cache = new Map<string, { expires: number; data: Promise<PlatformStats> }>();

export function getStats(platform: 'codechef' | 'codeforces', username: string) {
  const key = `${platform}:${username.toLowerCase()}`;
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expires > now) return hit.data;
  for (const [k, entry] of cache) if (entry.expires <= now) cache.delete(k);
  const data = platform === 'codechef' ? fetchCodechef(username) : fetchCodeforces(username);
  cache.set(key, { expires: now + TTL, data });
  data.catch(() => cache.delete(key));
  return data;
}
