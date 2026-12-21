// netlify/functions/schedule.mjs
//
// Schedule API for the EBLL website.
//
//   GET /api/schedule   -> games and practices from the Sports Connect calendar feeds
//
// Set SPORTS_CONNECT_FEEDS in Netlify environment variables to the Sports
// Connect "Export" calendar links, either comma-separated or as a JSON array.
// webcal:// links are converted to https:// automatically.
//
// Responses are cached for 10 minutes (Cache-Control: public, max-age=600).
// When no feeds are set yet, it returns { configured: false, events: [] } and
// the site keeps its sample calendar.

const CACHE = "public, max-age=600";
const FETCH_TIMEOUT_MS = 8000;

const json = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": CACHE, "X-Robots-Tag": "noindex, nofollow" },
  });

function parseFeeds(raw) {
  if (!raw || !raw.trim()) return [];
  const text = raw.trim();
  let list;
  if (text.startsWith("[")) {
    try {
      const arr = JSON.parse(text);
      list = Array.isArray(arr) ? arr.map((x) => (typeof x === "string" ? x : x && typeof x.url === "string" ? x.url : "")) : [];
    } catch {
      list = [];
    }
  } else {
    list = text.split(/[\s,]+/);
  }
  return list
    .map((u) => u.trim())
    .filter(Boolean)
    .map((u) => u.replace(/^webcal:\/\//i, "https://"))
    .filter((u) => /^https?:\/\//i.test(u));
}

// Undo RFC 5545 line folding: a line that starts with a space or tab continues the previous line.
function unfold(ics) {
  return ics.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
}

function unescapeText(v) {
  return v
    .replace(/\\n/gi, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\");
}

function parseLine(line) {
  const colon = line.indexOf(":");
  if (colon < 0) return null;
  const left = line.slice(0, colon);
  const value = line.slice(colon + 1);
  const [name, ...paramParts] = left.split(";");
  const params = {};
  for (const p of paramParts) {
    const eq = p.indexOf("=");
    if (eq > 0) params[p.slice(0, eq).toUpperCase()] = p.slice(eq + 1).replace(/^"|"$/g, "");
  }
  return { name: name.toUpperCase(), params, value };
}

// Returns { value, allDay, tzid } for DTSTART / DTEND.
function parseDate(prop) {
  const v = prop.value.trim();
  const tzid = prop.params.TZID || null;
  let m = /^(\d{4})(\d{2})(\d{2})$/.exec(v);
  if (m) return { value: m[1] + "-" + m[2] + "-" + m[3], allDay: true, tzid: null };
  m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/.exec(v);
  if (m) return { value: m[1] + "-" + m[2] + "-" + m[3] + "T" + m[4] + ":" + m[5] + ":" + m[6] + m[7], allDay: false, tzid: m[7] ? "UTC" : tzid };
  return { value: v, allDay: false, tzid };
}

export function parseICS(ics, feed) {
  const events = [];
  let cur = null;
  for (const line of unfold(ics)) {
    const p = parseLine(line);
    if (!p) continue;
    if (p.name === "BEGIN" && p.value.trim() === "VEVENT") {
      cur = {};
      continue;
    }
    if (p.name === "END" && p.value.trim() === "VEVENT") {
      if (cur && cur.start) {
        events.push({
          uid: cur.uid || null,
          summary: cur.summary || "",
          start: cur.start.value,
          end: cur.end ? cur.end.value : null,
          allDay: cur.start.allDay,
          timeZone: cur.start.tzid,
          location: cur.location || "",
          status: cur.status || "CONFIRMED",
          description: cur.description || "",
          feed: feed || null,
        });
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    switch (p.name) {
      case "UID": cur.uid = p.value.trim(); break;
      case "SUMMARY": cur.summary = unescapeText(p.value).trim(); break;
      case "LOCATION": cur.location = unescapeText(p.value).trim(); break;
      case "DESCRIPTION": cur.description = unescapeText(p.value).trim(); break;
      case "STATUS": cur.status = p.value.trim().toUpperCase(); break;
      case "DTSTART": cur.start = parseDate(p); break;
      case "DTEND": cur.end = parseDate(p); break;
    }
  }
  return events;
}

async function fetchFeed(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "text/calendar, text/plain;q=0.9, */*;q=0.5" } });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return new Response(JSON.stringify({ error: "Method not allowed." }), { status: 405, headers: { "Content-Type": "application/json", Allow: "GET, HEAD" } });
  }
  const feeds = parseFeeds(process.env.SPORTS_CONNECT_FEEDS);
  if (feeds.length === 0) {
    return json(200, { configured: false, events: [], message: "No Sports Connect feeds configured yet (set SPORTS_CONNECT_FEEDS)." });
  }
  const results = await Promise.allSettled(feeds.map((u) => fetchFeed(u)));
  const events = [];
  const errors = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") events.push(...parseICS(r.value, "feed-" + (i + 1)));
    else errors.push({ feed: "feed-" + (i + 1), error: String(r.reason && r.reason.message ? r.reason.message : r.reason) });
  });
  events.sort((a, b) => String(a.start).localeCompare(String(b.start)));
  return json(200, { configured: true, feeds: feeds.length, failed: errors.length, errors, updatedAt: new Date().toISOString(), events });
};
