// netlify/edge-functions/preview-password.ts
//
// OPTIONAL shared password for the board preview (works on Netlify Free).
//
// It stays OFF unless the environment variable EBLL_PREVIEW_PASSWORD is set.
// When it is set, visitors must enter any username plus that password
// (HTTP Basic Auth) before they can see the site.
//
// The /api/ routes are left open so n8n can post approved news with its own
// bearer secret (EBLL_AUTOMATION_SECRET).
//
// GO-LIVE (Jan 14): delete EBLL_PREVIEW_PASSWORD from Netlify env vars.

import type { Config, Context } from "@netlify/edge-functions";

export default async (request: Request, context: Context) => {
  const password = Netlify.env.get("EBLL_PREVIEW_PASSWORD");
  if (!password) return context.next();

  const header = request.headers.get("authorization") || "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(":") + 1);
      if (given === password) return context.next();
    } catch {
      // fall through to the prompt
    }
  }
  return new Response("This is a private board preview of the East Bridgewater Little League website.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="EBLL board preview", charset="UTF-8"',
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};

export const config: Config = {
  path: "/*",
  excludedPath: ["/api/*", "/.netlify/functions/*"],
};
