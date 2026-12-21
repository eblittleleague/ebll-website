# East Bridgewater Little League website

The new public website for the Little League of East Bridgewater (EBLL), East Bridgewater, MA.
It is built from the board-reviewed website mockup and hosted on **Netlify**.

- **League:** Little League of East Bridgewater, P.O. Box 75, East Bridgewater, MA 02333
- **League email:** Eblittleleague23@gmail.com
- **Future domain:** `eblittleleague.com` (not connected yet; the board votes on the plan first)
- **Registration and payments** stay in Sports Connect (Blue Sombrero). The site links to it; it never collects payments.

> **Status: private board preview.** The site is hidden from search engines (see [Private preview](#private-preview-hidden-from-search-engines)). It goes public only after the board approves.

---

## What's in this repository

```
.
├── index.html                  Page shell (has the noindex tag for the preview)
├── netlify.toml                Netlify build, headers, and /api redirects
├── package.json                Scripts and dependencies
├── vite.config.ts              Vite + React + Tailwind build
├── public/
│   ├── robots.txt              Blocks search engines during the preview
│   └── images/                 Logo, hero painting, Fields map, sponsor logos
├── src/
│   ├── main.tsx                Starts the React app
│   ├── App.tsx                 The whole site (all pages), converted from the mockup
│   ├── canvas-compat.tsx       Small stand-ins for the mockup's Image / Floating helpers
│   ├── config.ts               Site switches, including SHOW_HOME_FIELD_STATUS
│   ├── news.ts                 Loads board-approved news from /api/news
│   └── index.css               Base styles (Tailwind without its reset, to keep the mockup look)
├── netlify/
│   ├── functions/
│   │   ├── news.mjs            GET/POST /api/news (Netlify Blobs)
│   │   └── schedule.mjs        GET /api/schedule (Sports Connect calendar feeds)
│   └── edge-functions/
│       └── preview-password.ts Optional shared password for the preview (off unless set)
└── README.md                   This file
```

Built with Vite, React 19, TypeScript and Tailwind CSS 4. All pages are in `src/App.tsx` and switch with the menu buttons, like the mockup.

### Images

Only these images are used, all copied from the mockup:

| File | What it is |
| --- | --- |
| `public/images/ebll-logo.png` | Round EBLL Viking logo (header) |
| `public/images/hero-brewster-v5.jpg` | Painted Brewster Field hero image (v16; no people) |
| `public/images/fields-map-illustrated-v3.jpg` | Illustrated map of the fields (no people) |
| `public/images/sponsors/*.png` | Five sponsor logos |

**Child protection:** never add photos of children, or children's names or contact details, without parent consent and board approval. News posts from the feed always show the topic illustration, never a photo.

---

## Everyday settings

Open `src/config.ts`:

- `SHOW_HOME_FIELD_STATUS`: `false` hides the Home page field-status strip (off-season, current setting). Change it to `true` when the spring season opens, and back to `false` after the season.

Commit the change and Netlify rebuilds the site.

---

## Work on the site locally

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install        # once
npm run dev        # opens the site at http://localhost:5173 (news shows the sample stories)
npm run build      # checks types and builds the site into dist/
```

To also run the `/api/news` and `/api/schedule` functions locally, install the Netlify CLI (`npm install -g netlify-cli`) and run:

```bash
netlify dev        # site + functions at http://localhost:8888
```

For local function testing, put test values in a `.env` file (never commit it; see `.env.example`).

---

## Put the private preview online (Netlify Free)

Nothing here costs money on Netlify's Free plan at the time of writing. Check current limits at <https://www.netlify.com/pricing/>.

1. Sign in at <https://app.netlify.com/> with the **league** account (use `Eblittleleague23@gmail.com` until Google Workspace is set up).
2. Click **Add new project** (or **Add new site**) → **Import an existing project** → **GitHub**, and allow access to the `eblittleleague` organization.
3. Pick the repository **`eblittleleague/ebll-website`**.
4. Build settings are read from `netlify.toml`: build command `npm run build`, publish directory `dist`, functions `netlify/functions`. Leave them as they are.
5. Click **Deploy**. Netlify gives the site an address like `https://<random-name>.netlify.app`. You can rename it under **Project configuration → Project details → Change project name** (for example `ebll-preview`).
6. Share that address only with board members. Every push to `main` redeploys the preview automatically.

Do **not** add the `eblittleleague.com` domain until the board approves going live.

### Environment variables

In Netlify: **Project configuration → Environment variables → Add a variable**. After adding or changing a variable, redeploy once (**Deploys → Trigger deploy → Deploy project**) so the functions pick it up.

| Name | What it is |
| --- | --- |
| `EBLL_AUTOMATION_SECRET` | A long random password that n8n sends when it posts approved news. Make one with a password manager (32+ random characters). Keep it out of email, texts and documents. |
| `SPORTS_CONNECT_FEEDS` | Sports Connect calendar **Export** links, separated by commas, or a JSON array such as `["webcal://...","webcal://..."]`. Leave empty until the links are collected. |
| `EBLL_PREVIEW_PASSWORD` | Optional. If set, visitors must enter this shared password to see the preview (see below). |

---

## How news gets onto the site (n8n + board approval)

1. League emails and Facebook posts are collected by n8n and turned into a draft.
2. A **board member reviews and approves** the draft. Nothing is published without this step.
3. n8n sends the approved post to the site:

```bash
curl -X POST "https://<your-site>.netlify.app/api/news" \
  -H "Authorization: Bearer <EBLL_AUTOMATION_SECRET>" \
  -H "Content-Type: application/json" \
  -d '{
    "source": "email",
    "title": "Picture Day sign-ups are open",
    "body": "Full text of the approved post...",
    "publishedAt": "2027-03-01T09:00:00-05:00",
    "expiresAt": "2027-03-20",
    "pinned": false,
    "approvedBy": "Name of the board member who approved it"
  }'
```

In n8n, use an **HTTP Request** node: method `POST`, URL `https://<your-site>.netlify.app/api/news`, header `Authorization` = `Bearer <secret>` (store the secret in an n8n credential, not in the workflow text), body type JSON.

| Field | Required | Notes |
| --- | --- | --- |
| `approvedBy` | **Yes** | The board member who approved the post. Without it the request is rejected (HTTP 422). |
| `source` | Yes | `"facebook"`, `"email"` or `"manual"`. Shown as "From Facebook", "From league email" or "From the league". |
| `title`, `body` | Yes | Plain text. |
| `publishedAt` | No | Date-time. Defaults to the time it was received. |
| `expiresAt` (or `eventDate`) | No | For dated posts. The post stays on the Home page through this date and drops off the day after. It stays in the archive. |
| `pinned` | No | `true` keeps the post at the top. |
| `topic` | No | Picks the illustration: `registration`, `openingDay`, `rainouts`, `volunteers`, `fundraising`, `allStars`, `pictureDay`, `safety`, `sponsors`, `winterSkills`. |
| `link` | No | `https://` link to the original Facebook post. |
| `id` | No | Send the same `id` again to replace an earlier post (for corrections). |

Responses: `201` stored, `401` wrong or missing secret, `422` missing `approvedBy`, `400` bad data, `503` secret not set on the site.

Reading news:

- `GET /api/news` returns the newest active approved posts (up to 5). The Home page shows the first 3.
- `GET /api/news?archive=true` returns every stored approved post, newest first. The Announcements page uses this.
- While no approved posts are stored, both return the mockup's clearly labeled **sample stories**, and the site shows those.

Posts are stored in **Netlify Blobs** (store `ebll-news`), so new posts appear right away with no rebuild.

---

## Schedule feed (Sports Connect)

`GET /api/schedule` reads the calendar links in `SPORTS_CONNECT_FEEDS`, converts `webcal://` to `https://`, and returns the events (title, start, end, location, status). Results are cached for 10 minutes. If no feeds are set, it returns `{ "configured": false, "events": [] }`.

The Calendar page still shows the mockup's sample week. Connecting it to `/api/schedule` is the next step once real Export links are available.

---

## Coaches' Corner

The Coaches' Corner sign-in is a **preview/demo placeholder**. It is labeled that way on the page and does not protect anything; it only shows sample content. The real login-protected coaches' area (field reservations, equipment, shed key sign-out) will be linked after launch. Shed and lock codes are never put on the site; each head coach receives a physical shed key.

---

## Private preview: hidden from search engines

Three things keep the preview out of Google and other search engines:

1. `index.html` has `<meta name="robots" content="noindex, nofollow" />`.
2. `netlify.toml` sends the header `X-Robots-Tag = "noindex, nofollow"` on every page.
3. `public/robots.txt` tells search engines `Disallow: /`.

The preview address is unlisted, but anyone who has the link can open it. If the board wants a password too, use the optional shared password below.

### Optional: shared board preview password (Netlify Free)

`netlify/edge-functions/preview-password.ts` asks for a password **only if** `EBLL_PREVIEW_PASSWORD` is set in Netlify environment variables. Any username works; the password is the shared one. The `/api/` routes stay open so n8n can still post with its own secret. To turn it off, delete the variable and redeploy. Share the password with board members directly, not in public posts.

(Netlify's own site-wide password protection is a paid feature; check <https://www.netlify.com/pricing/> for current plans.)

---

## Go-live checklist (Jan 14, after board approval)

1. **Remove the noindex tag:** in `index.html`, delete the `<meta name="robots" content="noindex, nofollow" />` line and its `GO-LIVE` comment.
2. **Remove the noindex header:** in `netlify.toml`, delete the `X-Robots-Tag = "noindex, nofollow"` line (keep the other security headers).
3. **Allow search engines:** replace `public/robots.txt` with:
   ```
   User-agent: *
   Allow: /
   ```

Also before launch: remove `EBLL_PREVIEW_PASSWORD` if it was set, remove the gold "Mockup: sample content for board review" banner and the footer "Mockup for board review" line once the board signs off on the content, and connect `eblittleleague.com` in Netlify only after the board approves.

---

## Who looks after this

The site belongs to the league. The GitHub organization `eblittleleague` should have at least two board members as owners, so it never depends on one person. Keep account passwords in the league's password manager.
