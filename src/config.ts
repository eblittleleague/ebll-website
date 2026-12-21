/*
 * EBLL site settings.
 *
 * These are the few switches a volunteer may need to flip. Change the value,
 * commit, and Netlify rebuilds the site automatically.
 */

/**
 * Home page "Field status" strip (Field 1 Brewster, Field 2 Johnny Mac, ...).
 *
 *   false = hidden (off-season). This is the current setting.
 *   true  = shown on the Home page. Flip to true when the spring season opens
 *           and the fields are open; set it back to false after the season ends.
 *
 * (Bryan, Dec 13, 2026: the strip shows only during the season.)
 */
export const SHOW_HOME_FIELD_STATUS = false;

/** Where the Home page and Announcements archive load board-approved posts from. */
export const NEWS_API_URL = "/api/news";
