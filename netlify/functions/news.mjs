// netlify/functions/news.mjs
//
// League news API for the EBLL website.
//
//   GET  /api/news                 -> newest active, board-approved posts (up to 5)
//   GET  /api/news?archive=true    -> every stored board-approved post, newest first
//   POST /api/news                 -> store one board-approved post (called by n8n)
//
// Posts live in Netlify Blobs (store "ebll-news"), so new posts appear on the
// site without a rebuild or redeploy.
//
// Human review is enforced: a POST is rejected unless it names the board
// member who approved it ("approvedBy"). Nothing is published automatically.

import { getStore } from "@netlify/blobs";

const STORE_NAME = "ebll-news";
const INDEX_KEY = "posts";
const HOME_LIMIT = 5;
const SOURCES = ["facebook", "email", "manual"];
const TOPICS = ["registration", "openingDay", "rainouts", "volunteers", "fundraising", "allStars", "pictureDay", "safety", "sponsors", "winterSkills"];
const MAX_BODY = 20000;

// Clearly labeled sample stories from the board-reviewed mockup. Returned only
// while no approved posts are stored (or when running without Netlify Blobs).
const SAMPLE_POSTS = [
  { id: "sample-1", sample: true, source: "facebook", topic: "registration", publishedAt: null, expiresAt: null, pinned: false, title: "Sample story: Getting ready for spring registration", body: "Sample story. When spring registration opens, families sign up and pay through Sports Connect, the league's registration system. Dates and division details will be posted here once the board confirms them." },
  { id: "sample-2", sample: true, source: "email", topic: "pictureDay", publishedAt: null, expiresAt: null, pinned: false, title: "Sample story: Picture Day and volunteer sign-ups", body: "Sample story. This shows how a longer league email looks once a board member approves it. A real post would list the Picture Day schedule by team, what to wear, and how parents can sign up to help on the day. Longer posts are shortened to three lines with a Read more link, so the news column stays tidy and easy to scan on a phone. Nothing in this sample is a real date, time or location." },
  { id: "sample-3", sample: true, source: "facebook", topic: "sponsors", publishedAt: null, expiresAt: null, pinned: false, title: "Sample story: Thank you to our community sponsors", body: "Sample story. Sponsor shout-outs shared on Facebook would appear here after board review, with a link back to the original post." },
  { id: "sample-4", sample: true, source: "email", topic: "safety", publishedAt: null, expiresAt: null, pinned: false, title: "Sample story: Coaches meeting reminder", body: "Sample story. A reminder email to managers and coaches would appear here once approved. The meeting date and location come from the board." },
  { id: "sample-5", sample: true, source: "facebook", topic: "volunteers", publishedAt: null, expiresAt: null, pinned: false, title: "Sample story: Thank you, field day volunteers", body: "Sample story. A thank-you post after a volunteer field day would appear here once approved." },
];

const json = (status, data, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", ...headers },
  });

function openStore() {
  try {
    return getStore({ name: STORE_NAME, consistency: "strong" });
  } catch {
    return null; // Blobs not available (e.g. plain local run)
  }
}

async function readPosts(store) {
  if (!store) return [];
  try {
    const list = await store.get(INDEX_KEY, { type: "json" });
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// "YYYY-MM-DD" -> that calendar date; anything else -> parsed timestamp.
function dayString(value) {
  if (typeof value !== "string") return null;
  const m = /^(\d{4}-\d{2}-\d{2})$/.exec(value.trim());
  if (m) return m[1];
  const t = Date.parse(value);
  if (Number.isNaN(t)) return null;
  // League dates are Eastern time.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));
}

function todayEastern(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

// A dated post stays up through its event date (expiresAt, or eventDate) and
// drops off the Home page the day after. The archive keeps it.
function isExpired(post, today) {
  const end = dayString(post.expiresAt) || dayString(post.eventDate);
  return end !== null && today > end;
}

function sortPosts(posts) {
  return [...posts].sort((a, b) => {
    if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
    return (Date.parse(b.publishedAt || b.storedAt || 0) || 0) - (Date.parse(a.publishedAt || a.storedAt || 0) || 0);
  });
}

function timingSafeEqual(a, b) {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

function authorized(req) {
  const secret = process.env.EBLL_AUTOMATION_SECRET || "";
  if (!secret) return { ok: false, status: 503, error: "EBLL_AUTOMATION_SECRET is not set on this site." };
  const header = req.headers.get("authorization") || "";
  const m = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!m || !timingSafeEqual(m[1].trim(), secret)) return { ok: false, status: 401, error: "Missing or invalid bearer token." };
  return { ok: true };
}

function cleanText(v, max) {
  return typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "";
}

function validDate(v) {
  if (v === undefined || v === null || v === "") return true;
  return typeof v === "string" && !Number.isNaN(Date.parse(v));
}

async function handleGet(req) {
  const url = new URL(req.url);
  const archive = url.searchParams.get("archive") === "true";
  const store = openStore();
  const all = sortPosts(await readPosts(store));
  if (all.length === 0) {
    return json(200, { sample: true, configured: !!store, archive, posts: archive ? SAMPLE_POSTS : SAMPLE_POSTS.slice(0, 3) });
  }
  const today = todayEastern();
  const posts = archive ? all : all.filter((p) => !isExpired(p, today)).slice(0, HOME_LIMIT);
  return json(200, { sample: false, configured: true, archive, posts });
}

async function handlePost(req) {
  const auth = authorized(req);
  if (!auth.ok) return json(auth.status, { error: auth.error });

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Body must be JSON." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "Body must be a JSON object." });

  const approvedBy = cleanText(body.approvedBy, 120);
  if (!approvedBy) return json(422, { error: "approvedBy is required: a board member must review and approve every post before it is published." });

  const title = cleanText(body.title, 200);
  const text = cleanText(body.body, MAX_BODY);
  if (!title || !text) return json(400, { error: "title and body are required." });

  const source = SOURCES.includes(body.source) ? body.source : null;
  if (!source) return json(400, { error: 'source must be one of "facebook", "email", or "manual".' });

  for (const k of ["publishedAt", "expiresAt", "eventDate"]) {
    if (!validDate(body[k])) return json(400, { error: k + " must be an ISO date (YYYY-MM-DD) or date-time." });
  }
  const link = cleanText(body.link, 500);
  if (link && !/^https:\/\//.test(link)) return json(400, { error: "link must start with https://" });

  const store = openStore();
  if (!store) return json(503, { error: "Netlify Blobs is not available." });

  const now = new Date().toISOString();
  const id = cleanText(body.id, 120) || (source + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8));
  const post = {
    id,
    source,
    title,
    body: text,
    topic: TOPICS.includes(body.topic) ? body.topic : "registration",
    publishedAt: body.publishedAt || now,
    expiresAt: body.expiresAt || body.eventDate || null,
    pinned: body.pinned === true,
    approvedBy,
    approvedAt: validDate(body.approvedAt) && body.approvedAt ? body.approvedAt : now,
    link: link || null,
    storedAt: now,
    sample: false,
  };

  const posts = await readPosts(store);
  const existing = posts.findIndex((p) => p.id === id);
  if (existing >= 0) posts[existing] = post; // same id = corrected re-post
  else posts.push(post);
  await store.setJSON(INDEX_KEY, posts);

  return json(201, { ok: true, post, count: posts.length });
}

export default async (req) => {
  if (req.method === "GET" || req.method === "HEAD") return handleGet(req);
  if (req.method === "POST") return handlePost(req);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { Allow: "GET, HEAD, POST, OPTIONS" } });
  return json(405, { error: "Method not allowed." }, { Allow: "GET, HEAD, POST, OPTIONS" });
};

