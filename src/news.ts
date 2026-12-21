/*
 * Loads board-approved league news from the Netlify Function at /api/news.
 *
 * If the function is not reachable, has no approved posts yet, or returns
 * sample data, the hook returns null and the page keeps showing the mockup's
 * clearly labeled sample stories. So the site works before n8n is connected
 * and switches to real posts automatically once approved posts are stored.
 */
import { useEffect, useState } from "react";
import { NEWS_API_URL } from "./config";

export type NewsTopic = "registration" | "openingDay" | "rainouts" | "volunteers" | "fundraising" | "allStars" | "pictureDay" | "safety" | "sponsors" | "winterSkills";

export type NewsPost = {
  date: string;
  src: string;
  title: string;
  body: string;
  long?: boolean;
  ts: number;
  topic: NewsTopic;
  photo?: string;
  sample?: boolean;
  link?: string;
};

const TOPICS: NewsTopic[] = ["registration", "openingDay", "rainouts", "volunteers", "fundraising", "allStars", "pictureDay", "safety", "sponsors", "winterSkills"];

const SOURCE_LABEL: Record<string, string> = {
  facebook: "From Facebook",
  email: "From league email",
  manual: "From the league",
};

function formatDate(iso: unknown): string {
  if (typeof iso !== "string") return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" });
}

function toPost(raw: Record<string, unknown>, i: number): NewsPost | null {
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  const body = typeof raw.body === "string" ? raw.body.trim() : "";
  if (!title || !body) return null;
  const published = typeof raw.publishedAt === "string" ? Date.parse(raw.publishedAt) : NaN;
  const topic: NewsTopic = TOPICS.includes(raw.topic as NewsTopic) ? (raw.topic as NewsTopic) : "registration";
  const link = typeof raw.link === "string" && /^https:\/\//.test(raw.link) ? raw.link : undefined;
  return {
    title,
    body,
    src: SOURCE_LABEL[String(raw.source)] ?? "From the league",
    date: formatDate(raw.publishedAt),
    ts: (raw.pinned ? 1e15 : 0) + (Number.isNaN(published) ? -i : published),
    long: body.length > 220,
    topic,
    link,
    // Photos are intentionally not shown from the feed: children's photos need
    // parent consent and board approval, so the topic illustration is used.
  };
}

/** Returns live approved posts, or null when the page should keep the sample stories. */
export function useNews(archive: boolean): NewsPost[] | null {
  const [posts, setPosts] = useState<NewsPost[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    fetch(NEWS_API_URL + (archive ? "?archive=true" : ""), { signal: ctrl?.signal, headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data || data.sample !== false || !Array.isArray(data.posts)) return;
        const mapped = data.posts
          .map((p: unknown, i: number) => (p && typeof p === "object" ? toPost(p as Record<string, unknown>, i) : null))
          .filter((p: NewsPost | null): p is NewsPost => p !== null);
        if (mapped.length > 0) setPosts(mapped);
      })
      .catch(() => {
        /* offline, local dev without functions, or bad JSON: keep the sample stories */
      });
    return () => {
      cancelled = true;
      ctrl?.abort();
    };
  }, [archive]);
  return posts;
}
