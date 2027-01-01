/// <reference types="vite/client" />
import centerHTML from "./communications.html?raw";
import { createContext, useContext, useLayoutEffect, useState, useEffect, useRef, type CSSProperties, type ChangeEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Image, Floating, useGrokTheme } from "./canvas-compat";
import { SHOW_HOME_FIELD_STATUS } from "./config";
import { useNews } from "./news";

/* Color palette (Dec 13, 2026). The CSS variables below are the source of truth; these constants point at them. */
const NAVY = "var(--ebll-navy)";
const NAVY2 = "var(--ebll-navy)";
const GOLD = "var(--ebll-gold)";
const GOLD_BRIGHT = "var(--ebll-gold)";
const LIGHT = "var(--ebll-slate)";
const SLAB = "var(--ebll-font-head)";
/* Literal hex values for SVG artwork. SVG presentation attributes don't read CSS variables reliably, so the art uses these. */
const HEX = { navy: "#102344", navyDark: "#0B1A33", gold: "#F5BF36", goldDark: "#D9A21F", ivory: "#FCF9F2", white: "#FFFFFF", slate: "#334155", sage: "#EDF5EC", border: "#E5E7EB", red: "#C8423B", skin: "#E8C4A0", skinLine: "#B98A62", leather: "#B06B3E", leatherDark: "#7A4423", grass: "#86BB69", grassDark: "#5E9A4F", dirt: "#D9B07C" };

/* Visual redesign (Dec 13, 2026): Roboto Slab for headings, Inter for body, loaded from Google Fonts.
   If the host blocks external fonts, the fallback stacks below (Rockwell/Georgia and the system sans) are used instead. */
const FORCE_LIGHT_CSS = [
  "body:has(#nl-badge-frame) .ebll-site footer { padding-bottom: 142px !important; }",
  "body:has(#nl-badge-frame) .ebll-site [data-floating=bottom] { bottom: calc(68px + env(safe-area-inset-bottom)) !important; }",
  ".ebll-site a.ebll-menuitem { box-sizing: border-box; }",
  "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Roboto+Slab:wght@600;700;800&display=swap');",
  ".ebll-site {",
  "  --ebll-ivory: #FCF9F2;",
  "  --ebll-white: #FFFFFF;",
  "  --ebll-navy: #102344;",
  "  --ebll-slate: #334155;",
  "  --ebll-gold: #F5BF36;",
  "  --ebll-sage: #EDF5EC;",
  "  --ebll-border: #E5E7EB;",
  "  --ebll-font-head: 'Roboto Slab', Rockwell, 'Roboto Serif', Georgia, serif;",
  "  --ebll-font-body: Inter, 'Source Sans 3', system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;",
  "  -webkit-font-smoothing: antialiased;",
  "}",
  ".ebll-site, .ebll-site * { color: var(--ebll-slate) !important; }",
  ".ebll-site button, .ebll-site input, .ebll-site textarea, .ebll-site select { font-family: inherit; }",
  ".ebll-site h1, .ebll-site h2, .ebll-site h3, .ebll-site h4 { color: var(--ebll-navy) !important; font-family: var(--ebll-font-head); }",
  ".ebll-site .ebll-slab { font-family: var(--ebll-font-head); }",
  ".ebll-site .ebll-gold, .ebll-site .ebll-gold * { color: var(--ebll-navy) !important; }",
  ".ebll-site .ebll-light, .ebll-site .ebll-light * { color: var(--ebll-slate) !important; }",
  ".ebll-site .ebll-on-gold, .ebll-site .ebll-on-gold * { color: var(--ebll-navy) !important; }",
  ".ebll-site .ebll-on-dark, .ebll-site .ebll-on-dark * { color: #FFFFFF !important; }",
  ".ebll-site .ebll-on-dark h1, .ebll-site .ebll-on-dark h2, .ebll-site .ebll-on-dark h3 { color: #FFFFFF !important; }",
  ".ebll-site .ebll-on-dark .ebll-gold, .ebll-site .ebll-on-dark .ebll-gold * { color: var(--ebll-gold) !important; }",
  ".ebll-site .ebll-on-dark .ebll-light, .ebll-site .ebll-on-dark .ebll-light * { color: var(--ebll-ivory) !important; }",
  ".ebll-site .ebll-on-dark .ebll-on-gold, .ebll-site .ebll-on-dark .ebll-on-gold * { color: var(--ebll-navy) !important; }",
  ".ebll-site a.ebll-gold, .ebll-site button.ebll-gold { text-decoration-color: var(--ebll-gold) !important; text-decoration-thickness: 2px !important; text-underline-offset: 3px; transition: text-decoration-thickness .15s ease, color .15s ease; }",
  ".ebll-site a.ebll-gold:hover, .ebll-site button.ebll-gold:hover { text-decoration-thickness: 3px !important; }",
  ".ebll-site .ebll-on-dark a.ebll-gold, .ebll-site .ebll-on-dark button.ebll-gold { text-decoration-color: currentColor !important; }",
  ".ebll-site input, .ebll-site textarea { color: var(--ebll-slate) !important; }",
  ".ebll-site a:focus-visible, .ebll-site button:focus-visible, .ebll-site input:focus-visible, .ebll-site textarea:focus-visible { outline: 3px solid var(--ebll-navy) !important; outline-offset: 2px; border-radius: 4px; }",
  ".ebll-site .ebll-on-dark a:focus-visible, .ebll-site .ebll-on-dark button:focus-visible, .ebll-site .ebll-on-gold:focus-visible { outline-color: var(--ebll-navy) !important; }",
  ".ebll-site .ebll-on-dark a:focus-visible, .ebll-site .ebll-on-dark button:focus-visible { outline-color: var(--ebll-gold) !important; }",
  ".ebll-site .ebll-navtop { transition: border-color .18s ease; }",
  ".ebll-site .ebll-navtop:hover { border-bottom-color: var(--ebll-gold) !important; }",
  ".ebll-site .ebll-menuitem { transition: background-color .15s ease, padding-left .15s ease; }",
  ".ebll-site .ebll-menuitem:hover { background-color: #FCF9F2 !important; }",
  ".ebll-site .ebll-btn { transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease; }",
  ".ebll-site .ebll-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(16,35,68,0.14); }",
  ".ebll-site .ebll-arrow { display: inline-block; transition: transform .18s ease; }",
  ".ebll-site .ebll-btn:hover .ebll-arrow, .ebll-site a.ebll-gold:hover .ebll-arrow, .ebll-site button.ebll-gold:hover .ebll-arrow { transform: translateX(3px); }",
  ".ebll-site .ebll-lift { transition: transform .2s ease, box-shadow .2s ease; }",
  ".ebll-site .ebll-lift:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(16,35,68,0.10); }",
  ".ebll-site .ebll-lift:hover .ebll-art svg { transform: scale(1.03); }",
  ".ebll-site .ebll-art svg { transition: transform .4s ease; }",
  "@keyframes ebll-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }",
  "@keyframes ebll-drop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }",
  ".ebll-site .ebll-rise { animation: ebll-rise .55s ease-out both; }",
  ".ebll-site .ebll-rise-2 { animation: ebll-rise .55s ease-out .12s both; }",
  ".ebll-site .ebll-drop { animation: ebll-drop .18s ease-out both; }",
  "@media (prefers-reduced-motion: reduce) { .ebll-site *, .ebll-site *::before, .ebll-site *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } .ebll-site .ebll-btn:hover, .ebll-site .ebll-lift:hover { transform: none !important; } .ebll-site .ebll-lift:hover .ebll-art svg { transform: none !important; } }",
  ".ebll-site .ebll-logo-round, .ebll-site .ebll-logo-round figure, .ebll-site .ebll-logo-round figure > div { background: transparent !important; background-color: transparent !important; border-radius: 50% !important; overflow: hidden !important; }",
  ".ebll-site .ebll-logo-round img { background: transparent !important; background-color: transparent !important; }",
  ".ebll-site .ebll-logo-round [data-image-edge], .ebll-site .ebll-logo-round [data-image-backdrop] { display: none !important; }",
  /* Hero painting: no frame, rounded corners, edge line or blurred backdrop, so only the feathered mask shapes the edges. */
  ".ebll-hero-photo, .ebll-hero-photo figure, .ebll-hero-photo figure > div { background: transparent !important; border-radius: 0 !important; box-shadow: none !important; border: 0 !important; }",
  /* Dec 13: keep the agreed 10px rounded corners on the painting wrapper (the rule above zeroes it along with the kit frame); clip so the photo follows the corners. */
  ".ebll-hero-photo { border-radius: 10px !important; overflow: hidden !important; }",
  ".ebll-hero-photo [data-image-edge], .ebll-hero-photo [data-image-backdrop] { display: none !important; }",
  ".ebll-site input::placeholder, .ebll-site textarea::placeholder { color: #5B6678 !important; opacity: 1; }",
].join("\n");

const paint = (c: string): CSSProperties => ({ backgroundColor: c, backgroundImage: "linear-gradient(" + c + ", " + c + ")" });
const PAGE_BG = "var(--ebll-ivory)";
const CARD_BG = "var(--ebll-white)";
const SAGE = "var(--ebll-sage)";
const LINE = "var(--ebll-border)";
const SC_REGISTER_URL = "https://clubs.bluesombrero.com/Default.aspx?tabid=971844";
const SC_LOGIN_URL = "https://clubs.bluesombrero.com/Default.aspx?tabid=971844&isLogin=True";
const SC_NOTE = "Registration and payments are handled securely by Sports Connect, our league's registration system.";

type TabId = "home" | "calendar" | "fields" | "parents" | "safety" | "resources" | "coaches" | "board" | "sponsors" | "apparel" | "contact" | "conduct" | "bylaws" | "divisions" | "financial" | "allstars" | "weather" | "volunteerRoles" | "becomeSponsor" | "donate" | "announcements" | "startHere" | "events";

// The Netlify SPA fallback serves these paths on a fresh request.
const pagePaths: Record<TabId, string> = {
  "home": "/",
  "calendar": "/calendar",
  "fields": "/fields",
  "parents": "/parents",
  "safety": "/safety",
  "resources": "/resources",
  "coaches": "/coaches",
  "board": "/board",
  "sponsors": "/sponsors",
  "apparel": "/shop",
  "contact": "/contact",
  "conduct": "/code-of-conduct",
  "bylaws": "/bylaws",
  "divisions": "/divisions",
  "financial": "/financial-help",
  "allstars": "/all-stars",
  "weather": "/weather",
  "volunteerRoles": "/volunteer-roles",
  "becomeSponsor": "/become-a-sponsor",
  "donate": "/donate",
  "announcements": "/announcements",
  "startHere": "/start-here",
  "events": "/events"
};
const pageByPath = new Map((Object.keys(pagePaths) as TabId[]).map(key => [pagePaths[key], key] as const));
pageByPath.set("/schedule", "calendar");
pageByPath.set("/news", "announcements");

function pageUrl(tab: TabId, anchor?: string) {
  return pagePaths[tab] + (anchor ? "#" + encodeURIComponent(anchor) : "");
}

function readRoute() {
  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  return { tab: pageByPath.get(path), anchor: window.location.hash.slice(1) };
}

// Leave new tabs, modifier clicks and context-menu actions to the browser.
function followLink(event: React.MouseEvent<HTMLAnchorElement>, navigate: () => void) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate();
}


function useNarrow(bp = 900): boolean {
  const [n, setN] = useState<boolean>(typeof window !== "undefined" ? window.innerWidth < bp : false);
  useEffect(() => {
    const f = () => setN(window.innerWidth < bp);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, [bp]);
  return n;
}

const TABS: { id: TabId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "calendar", label: "Calendar" },
  { id: "fields", label: "Fields" },
  { id: "parents", label: "Parents" },
  { id: "safety", label: "Safety" },
  { id: "coaches", label: "Coaches' Corner" },
  { id: "board", label: "About / Board" },
  { id: "sponsors", label: "Sponsors" },
  { id: "contact", label: "Contact" },
];

const FB_URL = "https://www.facebook.com/EBLittleLeague";
const NWS_URL = "https://forecast.weather.gov/MapClick.php?lat=42.033&lon=-70.959";
const COC_PDF = "https://clubs.bluesombrero.com/portals/52230/docs/ebll-code-of-conduct.pdf";

type NavItem = { label: string; tab: TabId; anchor?: string };
type NavGroup = { label: string; tab?: TabId; items?: NavItem[] };
const NAV: NavGroup[] = [
  { label: "Home", tab: "home" },
  { label: "About", items: [
    { label: "Board", tab: "board" },
    { label: "Code of Conduct", tab: "conduct" },
    { label: "Bylaws", tab: "bylaws" },
    { label: "Contact", tab: "contact" },
  ] },
  { label: "Players & Parents", items: [
    { label: "New to EBLL? Start Here", tab: "startHere" },
    { label: "Parents info", tab: "parents" },
    { label: "Divisions Guide", tab: "divisions" },
    { label: "FAQ", tab: "parents", anchor: "ebll-faq" },
    { label: "Financial Help", tab: "financial" },
    { label: "All-Stars", tab: "allstars" },
    { label: "Safety", tab: "safety" },
    { label: "Resources", tab: "resources" },
  ] },
  { label: "Fields & Schedule", items: [
    { label: "Fields", tab: "fields" },
    { label: "Calendar", tab: "calendar" },
    { label: "Events", tab: "events" },
    { label: "Weather & Rainouts", tab: "weather" },
  ] },
  { label: "Get Involved", items: [
    { label: "Volunteer Roles", tab: "volunteerRoles" },
    { label: "Become a Sponsor", tab: "becomeSponsor" },
    { label: "Donate", tab: "donate" },
    { label: "Sponsors", tab: "sponsors" },
  ] },
  { label: "Shop", tab: "apparel" },
  { label: "Coaches' Corner", tab: "coaches" },
];

function FacebookIcon({ size = 30, gray = false }: { size?: number; gray?: boolean }) {
  return (
    <a href={FB_URL} target="_blank" rel="noopener noreferrer" aria-label="EBLL on Facebook (opens in a new tab)" title="EBLL on Facebook" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 0, borderRadius: 999 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill={gray ? "#9AA3B2" : "#1877F2"} />
        <path d="M13.4 19.5v-6.2h2.1l.3-2.5h-2.4V9.3c0-.7.2-1.2 1.2-1.2h1.3V5.9c-.2 0-1-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.8H8.8v2.5h2.1v6.2h2.5z" fill="#FFFFFF" />
      </svg>
    </a>
  );
}

function NavBar({ tab, go }: { tab: TabId | undefined; go: (t: TabId, anchor?: string) => void }) {
  const hoverOnly = useRef<string | null>(null);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); setOpenGroup(null); }, [tab]);
  /* Header layout follows the width of the header itself (ResizeObserver), not the browser window,
     so it stays correct when the canvas or page sits in a pane narrower than the window.
     The full nav row is shown only while it fits; otherwise the Menu button is used.
     Phones (header under 600px) get a short two-row header. */
  const ref = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState<number>(() => {
    if (typeof window === "undefined") return 1280;
    const de = document.documentElement;
    return Math.min(window.innerWidth, de && de.clientWidth ? de.clientWidth : window.innerWidth);
  });
  const [needFull, setNeedFull] = useState<number>(Number.POSITIVE_INFINITY);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const host: HTMLElement = el.parentElement || el;
    const measure = () => { const wdt = host.clientWidth; if (wdt > 0) setBoxW((prev) => (prev === wdt ? prev : wdt)); };
    measure();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(() => measure()); ro.observe(host); }
    window.addEventListener("resize", measure);
    try { const f = (document as unknown as { fonts?: { ready?: Promise<unknown> } }).fonts; if (f && f.ready) f.ready.then(() => measure()).catch(() => undefined); } catch (e) { /* fonts API optional */ }
    return () => { if (ro) ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  const phone = boxW < 600;
  const compact = phone || boxW + 0.5 < needFull;

  useEffect(() => {
    const onDown = (e: Event) => {
      const el = ref.current;
      if (el && e.target instanceof Node && !el.contains(e.target)) { setOpenGroup(null); setMenuOpen(false); }
    };
    const onKey = (e: Event) => {
      if ((e as globalThis.KeyboardEvent).key === "Escape") {
        ref.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
        setOpenGroup(null); setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const pick = (t: TabId, anchor?: string) => { go(t, anchor); setOpenGroup(null); setMenuOpen(false); };
  const isActive = (g: NavGroup) => (g.tab ? g.tab === tab : (g.items || []).some((i) => i.tab === tab));
  const topBtn = (active: boolean): CSSProperties => ({ textDecoration: "none", background: "transparent", border: "none", borderBottom: "3px solid " + (active ? GOLD : "transparent"), borderRadius: 0, padding: "8px 3px 5px", fontWeight: 700, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap" });
  const itemBtn: CSSProperties = { display: "block", width: "100%", textAlign: "left", background: "transparent", border: "none", borderLeft: "3px solid transparent", padding: "10px 14px", fontSize: 15, fontWeight: 600, cursor: "pointer", borderRadius: 8 };
  /* Login and Register share the same size, font and height. */
  const pillBase: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", height: 34, borderRadius: 8, padding: phone ? "0 11px" : "0 10px", fontWeight: 700, fontSize: 14, fontFamily: "inherit", textDecoration: "none", whiteSpace: "nowrap", lineHeight: 1 };
  const loginBtn = (
    <a className="ebll-gold ebll-btn" href={SC_LOGIN_URL} target="_blank" rel="noopener noreferrer" aria-label="Login (Sports Connect, opens in a new tab)" style={{ ...pillBase, ...paint(CARD_BG), border: "2px solid " + NAVY }}>Login</a>
  );
  const registerBtn = (
    <a className="ebll-on-gold ebll-btn" href={SC_REGISTER_URL} target="_blank" rel="noopener noreferrer" aria-label="Register (Sports Connect, opens in a new tab)" style={{ ...pillBase, ...paint(GOLD), border: "2px solid " + GOLD }}>Register</a>
  );
  /* Dec 13: wordmark text removed from the header (Bryan) to give the nav room; the logo alone links Home. */
  const logoSize = phone ? 44 : compact ? 52 : 60;
  const brand = (
    <a href={pageUrl("home")} onClick={e => followLink(e, () => pick("home"))} aria-label="East Bridgewater Little League" title="East Bridgewater Little League (Home)" style={{ display: "flex", alignItems: "center", background: "transparent", border: "none", cursor: "pointer", padding: 0, minWidth: 0, flex: "0 0 auto", whiteSpace: "nowrap" }}>
      <span className="ebll-logo-round" style={{ width: logoSize, height: logoSize, flex: "0 0 auto", display: "block", borderRadius: "50%", overflow: "hidden", clipPath: "circle(50% at 50% 50%)" }}>
        <Image src="/images/ebll-logo.png" alt="" width={logoSize} ratio="1/1" />
      </span>
    </a>
  );
  const menuButton = (
    <button type="button" aria-expanded={menuOpen} aria-label={menuOpen ? "Close site menu" : "Open site menu"} onClick={() => setMenuOpen(!menuOpen)} className="ebll-gold" style={{ ...paint(CARD_BG), border: "2px solid " + NAVY, borderRadius: 8, padding: phone ? "6px 10px" : "8px 12px", fontWeight: 800, fontSize: 14, cursor: "pointer", textDecoration: "none", whiteSpace: "nowrap" }}>{menuOpen ? "✕ Close" : "☰ Menu"}</button>
  );

  return (
    <div ref={ref} onBlur={e => { if (e.relatedTarget instanceof Node && !e.currentTarget.contains(e.relatedTarget)) { setOpenGroup(null); setMenuOpen(false); } }} style={{ width: "100%", maxWidth: 1240, margin: "0 auto", padding: phone ? "8px 12px" : "8px 12px", display: "flex", flexWrap: "nowrap", alignItems: "center", justifyContent: compact ? "space-between" : undefined, gap: 8, position: "relative", boxSizing: "border-box" }}>
      {/* Hidden measuring copy of the full desktop row: its width is the space the full nav needs. */}
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, overflow: "hidden", visibility: "hidden", pointerEvents: "none" }}>
      <div ref={(m: HTMLDivElement | null) => { if (m) { const wdt = Math.ceil(m.getBoundingClientRect().width) + 2; setNeedFull((prev) => (prev === wdt ? prev : wdt)); } }} style={{ display: "flex", flexWrap: "nowrap", alignItems: "center", gap: 8, padding: "8px 12px", width: "max-content", boxSizing: "border-box" }}>
        <span style={{ width: 60, height: 60, display: "block", flex: "0 0 auto" }} />
        <span style={{ display: "flex", flexWrap: "nowrap", alignItems: "center" }}>
          {NAV.map((g) => (
            <span key={g.label} style={{ ...topBtn(false), display: "inline-block" }}>{g.label}{g.tab ? null : <>{" "}<svg aria-hidden="true" focusable="false" width="10" height="10" viewBox="0 0 10 10" style={{ display: "inline-block", verticalAlign: "middle", marginLeft: 2 }}><path d="M2 3.5 L5 6.5 L8 3.5" stroke={HEX.navy} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></>}</span>
          ))}
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 2 }}>
          <span style={{ width: 26, height: 26, display: "block" }} />
          <span style={{ ...pillBase, border: "2px solid transparent", display: "inline-flex" }}>Login</span>
          <span style={{ ...pillBase, border: "2px solid transparent", display: "inline-flex" }}>Register</span>
        </span>
      </div>
      </div>
      {brand}
      {!compact && (
        /* Nav takes the free space between the logo and the Facebook/Login/Register group and spreads its items evenly.
             The header row is capped at 1240px, so the gaps stay moderate on very wide screens. The hidden measuring copy
             keeps the minimum (bunched) width, so the collapse point is unchanged. */
          <nav aria-label="Main" style={{ display: "flex", flex: "1 1 auto", minWidth: 0, flexWrap: "nowrap", justifyContent: "space-evenly", gap: 0, alignItems: "center", padding: "0 12px", boxSizing: "border-box" }}>
          {NAV.map((g) => g.tab ? (
            <a key={g.label} href={pageUrl(g.tab as TabId)} onClick={e => followLink(e, () => pick(g.tab as TabId))} aria-current={isActive(g) ? "page" : undefined} className="ebll-navtop ebll-gold" style={topBtn(isActive(g))}>{g.label}</a>
          ) : (
            <div key={g.label} style={{ position: "relative" }}
              onPointerEnter={(e: PointerEvent<HTMLDivElement>) => { if (e.pointerType === "mouse") { hoverOnly.current = g.label; setOpenGroup(g.label); } }}
              onPointerLeave={(e: PointerEvent<HTMLDivElement>) => { if (e.pointerType === "mouse") setOpenGroup(null); }}>
              <button type="button" aria-expanded={openGroup === g.label} onClick={e => {
                const hovered = e.detail > 0 && hoverOnly.current === g.label;
                hoverOnly.current = null;
                setOpenGroup(openGroup === g.label && !hovered ? null : g.label);
              }} className="ebll-navtop ebll-gold" style={topBtn(isActive(g))}>
                {g.label} <svg aria-hidden="true" focusable="false" width="10" height="10" viewBox="0 0 10 10" style={{ display: "inline-block", verticalAlign: "middle", marginLeft: 2 }}><path d="M2 3.5 L5 6.5 L8 3.5" stroke={HEX.navy} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              {openGroup === g.label && (
                <div className="ebll-drop" style={{ position: "absolute", top: "100%", left: 0, minWidth: 230, paddingTop: 8, zIndex: 60 }}>
                  <div style={{ ...paint(CARD_BG), border: "1px solid " + LINE, borderTop: "3px solid " + GOLD, borderRadius: 12, padding: 6, boxShadow: "0 14px 30px rgba(16,35,68,0.14)" }}>
                    {(g.items || []).map((it) => {
                      const cur = it.tab === tab && !it.anchor;
                      return (
                        <a key={it.label} href={pageUrl(it.tab, it.anchor)} onClick={e => followLink(e, () => pick(it.tab, it.anchor))} className="ebll-menuitem ebll-gold" style={{ ...itemBtn, textDecoration: "none", ...(cur ? { borderLeft: "3px solid " + GOLD, fontWeight: 800 } : {}) }}>{it.label}</a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
      )}
      {/* Collapsed/Menu mode (phones and narrow panes): one row = logo left, gold Register in the middle, Menu right.
          Login and Facebook move into the opened menu. */}
      {compact && registerBtn}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: compact ? 0 : 2, flex: "0 0 auto" }}>
        {!compact && <FacebookIcon size={26} gray />}
        {!compact && loginBtn}
        {!compact && registerBtn}
        {compact && menuButton}
      </div>
      {compact && menuOpen && (
        <div className="ebll-drop" style={{ position: "absolute", top: "calc(100% + 6px)", right: 8, left: 8, width: "auto", maxWidth: 360, marginLeft: "auto", maxHeight: "75vh", overflowY: "auto", ...paint(CARD_BG), border: "1px solid " + LINE, borderTop: "3px solid " + GOLD, borderRadius: 14, padding: 8, zIndex: 60, boxShadow: "0 18px 36px rgba(16,35,68,0.18)", boxSizing: "border-box" }}>
          {NAV.map((g) => (
            <div key={g.label} style={{ borderBottom: "1px solid " + LINE, padding: "4px 0" }}>
              {g.tab ? (
                <a href={pageUrl(g.tab as TabId)} onClick={e => followLink(e, () => pick(g.tab as TabId))} aria-current={g.tab === tab ? "page" : undefined} className="ebll-menuitem ebll-gold" style={{ ...itemBtn, fontWeight: 800, textDecoration: "none", ...(g.tab === tab ? { borderLeft: "3px solid " + GOLD } : {}) }}>{g.label}</a>
              ) : (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", padding: "8px 14px 2px" }}><Diamond size={7} />{g.label}</div>
                  {(g.items || []).map((it) => {
                    const cur = it.tab === tab && !it.anchor;
                    return (
                      <a key={it.label} href={pageUrl(it.tab, it.anchor)} onClick={e => followLink(e, () => pick(it.tab, it.anchor))} aria-current={cur ? "page" : undefined} className="ebll-menuitem ebll-gold" style={{ ...itemBtn, paddingLeft: 26, textDecoration: "none", ...(cur ? { borderLeft: "3px solid " + GOLD, fontWeight: 800 } : {}) }}>{it.label}</a>
                    );
                  })}
                </>
              )}
            </div>
          ))}
          <div style={{ padding: "12px 6px 6px", display: "flex", flexDirection: "column", gap: 10 }}>
            <a className="ebll-gold ebll-btn" href={SC_LOGIN_URL} target="_blank" rel="noopener noreferrer" aria-label="Login (Sports Connect, opens in a new tab)" style={{ ...pillBase, height: 42, ...paint(CARD_BG), border: "2px solid " + NAVY, width: "100%" }}>Login</a>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 10px" }}>
              <FacebookIcon size={26} gray />
              <a className="ebll-gold" href={FB_URL} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, fontSize: 15 }}>Follow us on Facebook <span aria-hidden="true" className="ebll-arrow">↗</span></a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
const card: CSSProperties = {
  ...paint(CARD_BG),
  color: "#FFFFFF",
  border: "1px solid " + LINE,
  borderRadius: 14,
  padding: 18,
  boxShadow: "0 1px 3px rgba(16,35,68,0.05), 0 6px 18px rgba(16,35,68,0.05)",
};

function SampleTag({ text = "Sample data" }: { text?: string }) {
  return (
    <span className="ebll-on-gold" style={{ display: "inline-block", fontSize: 11, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", color: NAVY, ...paint(GOLD_BRIGHT), border: "1px solid " + GOLD, borderRadius: 999, padding: "2px 9px", verticalAlign: "middle" }}>
      {text}
    </span>
  );
}

/* Small gold diamond used as a bullet for short labels (baseball-diamond motif). Decorative. */
function Diamond({ size = 8 }: { size?: number }) {
  return <span aria-hidden="true" style={{ display: "inline-block", width: size, height: size, background: GOLD, transform: "rotate(45deg)", flex: "0 0 auto" }} />;
}

/* Hand-painted gold brush stroke used under headings. Decorative. */
function BrushUnderline({ width = 110, center = false }: { width?: number; center?: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" width={width} height={Math.round(width / 12)} viewBox="0 0 240 20" preserveAspectRatio="none" style={{ display: "block", marginTop: 6, marginLeft: center ? "auto" : 0, marginRight: center ? "auto" : 0, maxWidth: "100%" }}>
      <path d="M5 12 C40 6 110 3 232 6 C238 6 238 11 233 11.5 C170 12 100 14 14 18 C4 18.5 1 13 5 12 Z" fill={HEX.gold} />
      <path d="M30 14.5 C80 12 150 10.5 214 10.5" stroke={HEX.goldDark} strokeWidth="1.2" fill="none" opacity="0.35" />
    </svg>
  );
}

/* Baseball-stitch divider between Home sections. Decorative. */
function StitchDivider() {
  const marks: number[] = [];
  for (let i = 0; i < 40; i++) marks.push(i);
  return (
    <div aria-hidden="true" style={{ margin: "36px auto 28px", maxWidth: 720, height: 16, overflow: "hidden" }}>
      <svg width="100%" height="16" viewBox="0 0 720 16" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
        <path d="M0 8 L720 8" stroke={HEX.border} strokeWidth="2" />
        {marks.map((i) => <path key={i} d={"M" + (i * 18 + 6) + " 3 L" + (i * 18 + 11) + " 8 L" + (i * 18 + 6) + " 13"} stroke={HEX.red} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.5" />)}
      </svg>
    </div>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <h1 className="ebll-gold" style={{ margin: 0, color: GOLD_BRIGHT, fontSize: 30, lineHeight: 1.15, fontWeight: 700 }}>{children}</h1>
      <BrushUnderline width={104} />
    </div>
  );
}

function Btn({ label, onClick, href, kind = "gold" }: { label: string; onClick?: () => void; href?: string; kind?: "gold" | "outline" | "navy" }) {
  const style: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "13px 22px",
    borderRadius: 10,
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
    textDecoration: "none",
    border: kind === "outline" ? "2px solid " + NAVY : kind === "navy" ? "2px solid " + NAVY : "2px solid " + GOLD,
    ...paint(kind === "gold" ? GOLD_BRIGHT : kind === "outline" ? CARD_BG : NAVY2),
    color: kind === "navy" ? "#FFFFFF" : NAVY,
  };
  const cls = (kind === "gold" ? "ebll-on-gold" : kind === "outline" ? "ebll-gold" : "ebll-on-dark") + " ebll-btn";
  if (href) {
    return (
      <a className={cls} href={href} target="_blank" rel="noopener noreferrer" style={style}>
        {label} <span aria-hidden="true" className="ebll-arrow">↗</span>
      </a>
    );
  }
  return (
    <button className={cls} type="button" onClick={onClick} style={style}>
      {label}
    </button>
  );
}

const LLB = "https://www.littleleague.org";
type LLItem = { label: string; url: string };
const LL: Record<string, LLItem> = {
  age: { label: "League Age Determination", url: LLB + "/play-little-league/determine-league-age/" },
  calc: { label: "League Age Calculator", url: "https://apps.littleleague.org/dc/v2/LeagueAgeCalculator" },
  baseball: { label: "Little League Baseball® Divisions", url: LLB + "/play-little-league/baseball/divisions/" },
  softball: { label: "Little League Softball® Divisions", url: LLB + "/play-little-league/softball/divisions/" },
  teeball: { label: "Tee Ball Division", url: LLB + "/play-little-league/tee-ball/" },
  coachpitch: { label: "Little League® Coach Pitch", url: LLB + "/play-little-league/coach-pitch/" },
  challenger: { label: "Little League Challenger", url: LLB + "/play-little-league/challenger/" },
  challengerFaq: { label: "Little League Challenger Division FAQs", url: LLB + "/play-little-league/challenger/about-challenger/" },
  batRules: { label: "Bat Rules", url: LLB + "/playing-rules/bat-rules/" },
  batInfo: { label: "Bat Information", url: LLB + "/playing-rules/bat-information/" },
  batFaq: { label: "USA Baseball Bat Standard FAQs", url: LLB + "/help-center/usa-baseball-bat-standard-faqs/" },
  decert: { label: "Specific Bat Information and Decertified Bats", url: LLB + "/playing-rules/bat-information/decertified-bats/" },
  equipment: { label: "What Equipment does our league need to provide for regular season?", url: LLB + "/help-center/what-equipment-does-our-league-need-to-provide-for-regular-season/" },
  medPage: { label: "Where can I download a Medical Release Form?", url: LLB + "/help-center/where-can-i-download-a-medical-release-form/" },
  medPdf: { label: "Medical Release (PDF)", url: LLB + "/downloads/medical-release-form/" },
  parentCode: { label: "Sport Parent Code of Conduct (PDF)", url: LLB + "/downloads/parent-code-conduct/" },
  parentCodeArticle: { label: "Local League Parents Code of Conduct: Help Make Parents, Families, and Fans Accountable for their Behavior", url: LLB + "/university/articles/local-league-parents-code-of-conduct-help-make-parents-families-and-fans-accountable-for-their-behavior/" },
  pledge: { label: "Pledge", url: LLB + "/who-we-are/pledge/" },
  parentsHub: { label: "Parents", url: LLB + "/university/parents/" },
  draft: { label: "The Player Draft: What Parents Need to Know", url: LLB + "/university/articles/the-player-draft-what-parents-need-to-know/" },
  tryouts: { label: "What are Little League Tryouts?", url: LLB + "/university/articles/what-are-little-league-tryouts/" },
  about: { label: "About Our Organization", url: LLB + "/who-we-are/about/" },
  whyPlay: { label: "Why Play Little League", url: LLB + "/who-we-are/why-play-little-league/" },
  mission: { label: "Mission Statement", url: LLB + "/who-we-are/mission-statement/" },
  coachesHub: { label: "Coaches", url: LLB + "/coaches/" },
  playingRules: { label: "Playing Rules", url: LLB + "/playing-rules/" },
  rulebookApp: { label: "Rulebook App", url: LLB + "/playing-rules/little-league-rulebook-app/" },
  rulesRegs: { label: "Little League Rules, Regulations, and Policies", url: LLB + "/playing-rules/rules-regulations-policies/" },
  ruleChanges: { label: "2026 Rule Changes and Clarifications", url: LLB + "/playing-rules/rule-changes/" },
  pitchRules: { label: "Regular Season Pitching Rules", url: LLB + "/playing-rules/pitch-count/" },
  pitchSmart: { label: "Pitch Smart Program", url: LLB + "/partnerships/pitch-smart/" },
  pitchLog: { label: "Baseball Game Pitch Log (PDF)", url: LLB + "/downloads/baseball-pitching-log/" },
  pitchElig: { label: "Pitcher Eligibility Tracking Form (PDF)", url: LLB + "/downloads/pitching-eligibility-tracking-form/" },
  training: { label: "Training", url: LLB + "/university/training/" },
  university: { label: "Little League University", url: LLB + "/university/" },
  diamond: { label: "Little League® Diamond Leader Training", url: LLB + "/diamondleader/" },
  safetyCourse: { label: "Safety Awareness Training Course", url: LLB + "/university/articles/safety-awareness-training-course/" },
  firstAidCourse: { label: "First Aid Awareness Training Course", url: LLB + "/university/articles/first-aid-awareness-training-course/" },
  firstAidKit: { label: "First Aid Kits: An Items List", url: LLB + "/university/articles/first-aid-kits-an-items-list/" },
  umpires: { label: "Umpires", url: LLB + "/umpires/" },
  forms: { label: "Forms and Publications", url: LLB + "/forms-publications/" },
  volunteer: { label: "Becoming a Little League Volunteer", url: LLB + "/volunteer/" },
  volOpps: { label: "Volunteer Opportunities with Local Leagues", url: LLB + "/volunteer/volunteer-opportunities/" },
  volApp: { label: "Where can I download a Volunteer Application Form?", url: LLB + "/help-center/where-can-i-download-a-volunteer-application-form/" },
  volProcess: { label: "What You Need to Know About the Little League® Volunteer Application Process", url: LLB + "/university/articles/what-you-need-to-know-about-the-little-league-volunteer-application-process/" },
  bgChecks: { label: "Background Checks", url: LLB + "/player-safety/child-protection-program/local-league-background-check-information/" },
  jdp: { label: "J.D. Palatine (JDP)", url: LLB + "/player-safety/child-protection-program/jdp-faqs/" },
  jdpFaq: { label: "J.D. Palatine (JDP) FAQs", url: LLB + "/help-center/j-d-palatine-jdp-faqs/" },
  jdpVol: { label: "Prospective Volunteer Resources", url: LLB + "/player-safety/child-protection-program/jdp-integration-with-sports-connect/prospective-volunteer-resources/" },
  stateBg: { label: "State Laws on Background Checks for Local Leagues", url: LLB + "/player-safety/child-protection-program/state-laws-background-checks-leagues/" },
  abuseCourse: { label: "Abuse Awareness Training Course", url: LLB + "/university/articles/abuse-awareness-training-course/" },
  abuseFaq: { label: "Little League Abuse Awareness Training FAQs", url: LLB + "/help-center/little-league-abuse-awareness-training-faqs/" },
  abuseWho: { label: "Who is required to take the Abuse Awareness Course?", url: LLB + "/help-center/who-is-required-to-take-the-abuse-awareness-course/" },
  cpp: { label: "Child Protection Program", url: LLB + "/player-safety/child-protection-program/" },
  cppFaq: { label: "Child Protection Program FAQs", url: LLB + "/help-center/child-protection-program-faqs/" },
  safesport: { label: "SafeSport Resources for Leagues", url: LLB + "/player-safety/child-protection-program/safesport-resources-parents/" },
  reporting: { label: "Little League® Guidelines on Reporting Abuse", url: LLB + "/playing-rules/position-policy-statements/little-league-guidelines-reporting-abuse/" },
  safetyHub: { label: "Player Safety", url: LLB + "/player-safety/" },
  safe: { label: "Little League Safe", url: LLB + "/player-safety/safe/" },
  safeToPlay: { label: "Little League Safe to Play", url: LLB + "/player-safety/safe-to-play/" },
  concussions: { label: "Concussions in Youth Athletes", url: LLB + "/player-safety/concussions-youth-athletes/" },
  lightning: { label: "Staying Safe from Lightning at the Field", url: LLB + "/university/articles/staying-safe-from-lightning-at-the-field/" },
  incident: { label: "Incident/Injury Tracking Report (PDF)", url: LLB + "/downloads/incident-injury-tracking-form/" },
  accident: { label: "Accident Notification Form (PDF)", url: LLB + "/downloads/accident-claim-form/" },
  claimHow: { label: "How to Submit an Accident Insurance Claim", url: LLB + "/university/articles/how-to-submit-an-accident-insurance-claim/" },
  insurance: { label: "Little League® Insurance Programs", url: LLB + "/university/articles/little-league-insurance-programs/" },
  tournament: { label: "The Little League® International Tournament", url: LLB + "/the-little-league-international-tournament/" },
  tournamentRes: { label: "Tournament Resources", url: LLB + "/tournament-resources/" },
  worldSeries: { label: "Little League® World Series", url: LLB + "/world-series/" },
  llbws: { label: "Little League Baseball® World Series", url: LLB + "/play-little-league/baseball/world-series/" },
  llsws: { label: "Little League Softball® World Series", url: LLB + "/play-little-league/softball/world-series/" },
};
const pick = (...keys: string[]): LLItem[] => keys.map((k) => LL[k]);

function ExtLink({ href, children }: { href: string; children: string }) {
  return (
    <a className="ebll-gold" href={href} target="_blank" rel="noopener noreferrer" style={{ color: GOLD_BRIGHT, fontWeight: 700, textDecoration: "underline" }}>
      {children} ↗
    </a>
  );
}

function LinkList({ items }: { items: LLItem[] }) {
  return (
    <ul style={{ margin: "8px 0 0", paddingLeft: 20, display: "grid", gap: 6, fontSize: 15, lineHeight: 1.4 }}>
      {items.map((i) => (
        <li key={i.url}><ExtLink href={i.url}>{i.label}</ExtLink></li>
      ))}
    </ul>
  );
}

function InfoSection({ title, intro, items, extra, linksLabel = "On littleleague.org" }: { title: string; intro: string; items: LLItem[]; extra?: string; linksLabel?: string }) {
  return (
    <div style={{ ...card, borderTop: "4px solid " + GOLD }}>
      <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 19 }}>{title}</div>
      <div className="ebll-light" style={{ color: LIGHT, fontSize: 15, lineHeight: 1.5, marginTop: 6 }}>{intro}</div>
      {extra && <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, lineHeight: 1.5, marginTop: 6 }}>{extra}</div>}
      <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color: "#FFFFFF" }}>{linksLabel}</div>
      <LinkList items={items} />
    </div>
  );
}

type FaqItem = { q: string; a: string; lead?: string; links?: LLItem[]; page?: { label: string; tab: TabId } };

/* ===== Artwork (visual redesign, Dec 13, 2026) =====
   Original SVG illustrations: equipment and scenery only.
   Child protection: the art never shows children or identifiable people. Never add children's names, faces or photos to the site
   without parent consent and board approval (Little League child-protection guidance). */
type NewsTopic = "registration" | "openingDay" | "rainouts" | "volunteers" | "fundraising" | "allStars" | "pictureDay" | "safety" | "sponsors" | "winterSkills";

function starPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push((cx + rad * Math.cos(a)).toFixed(1) + "," + (cy + rad * Math.sin(a)).toFixed(1));
  }
  return pts.join(" ");
}

function SvgBall({ cx, cy, r, soft = false }: { cx: number; cy: number; r: number; soft?: boolean }) {
  const s = r * 0.6;
  const w = Math.max(1, r * 0.09);
  const dash = (r * 0.16).toFixed(1) + " " + (r * 0.1).toFixed(1);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={soft ? "#F3D43C" : "#FFFFFF"} stroke={soft ? "#C9A91F" : "#CFC9BB"} strokeWidth={Math.max(1, r * 0.06)} />
      <path d={"M" + (cx - s) + " " + (cy - r * 0.78) + " Q" + (cx - r * 0.22) + " " + cy + " " + (cx - s) + " " + (cy + r * 0.78)} fill="none" stroke={HEX.red} strokeWidth={w} strokeDasharray={dash} />
      <path d={"M" + (cx + s) + " " + (cy - r * 0.78) + " Q" + (cx + r * 0.22) + " " + cy + " " + (cx + s) + " " + (cy + r * 0.78)} fill="none" stroke={HEX.red} strokeWidth={w} strokeDasharray={dash} />
    </g>
  );
}

/* Fielder's glove drawn in a 100x100 box; place it with a transform. */
function SvgGlove({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M22 62 C14 50 14 38 22 32 C28 28 34 32 36 40 L40 52 L40 20 C40 12 50 12 50 20 L50 48 L52 14 C52 6 63 6 63 14 L62 48 L66 18 C66 10 77 10 77 18 L74 52 L80 30 C82 22 92 24 90 32 L84 66 C80 84 66 94 50 94 C34 94 26 80 22 62 Z" fill={HEX.leather} stroke="#6E3B1E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M24 34 L37 31 L40 47 L28 52 Z" fill="#8C5129" stroke="#6E3B1E" strokeWidth="1.5" />
      <ellipse cx="56" cy="66" rx="20" ry="16" fill="#94552E" opacity="0.55" />
      <path d="M45 14 L45 21 M57.5 9 L57.5 16 M71.5 13 L71.5 20 M85 26 L84 33" stroke="#F1DDB8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M34 89 Q50 97 66 89 L64 97 Q50 104 36 97 Z" fill={HEX.leatherDark} />
    </g>
  );
}

function ArtBase({ children, indoor = false, wide = false }: { children: ReactNode; indoor?: boolean; wide?: boolean }) {
  return (
    <svg viewBox={wide ? "-80 0 400 160" : "0 0 240 160"} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style={{ display: "block" }}>
      {indoor ? (
        <g>
          <rect x="-120" width="480" height="160" fill="#EEF1F5" />
          <rect x="-120" y="128" width="480" height="32" fill="#7DB35F" />
          <rect x="-120" y="126" width="480" height="3" fill={HEX.border} />
        </g>
      ) : (
        <g>
          <rect x="-120" width="480" height="160" fill="#EAF3F8" />
          <circle cx={wide ? 270 : 204} cy="32" r="18" fill="#FBE6A2" opacity="0.8" />
          <g fill="#FFFFFF" opacity="0.95"><ellipse cx="46" cy="34" rx="24" ry="7" /><circle cx="38" cy="29" r="8" /><circle cx="52" cy="26" r="10" /></g>
          <path d="M-120 122 C-40 110 0 120 60 110 C120 104 180 108 240 100 C290 96 330 104 360 100 L360 160 L-120 160 Z" fill="#DCEBD6" />
          <path d="M-120 136 C-40 128 20 136 80 126 C150 124 200 128 240 120 C290 116 330 124 360 120 L360 160 L-120 160 Z" fill="#CBE2C2" />
        </g>
      )}
      {children}
    </svg>
  );
}

function TopicArt({ topic, wide = false }: { topic: NewsTopic; wide?: boolean }) {
  const N = HEX.navy;
  const G = HEX.gold;
  switch (topic) {
    case "registration":
      return (
        <ArtBase wide={wide}>
          <ellipse cx="120" cy="136" rx="78" ry="7" fill="#000000" opacity="0.08" />
          <path d="M70 50 L86 42 Q102 52 118 42 L134 50 L148 70 L134 78 L132 74 L132 130 L72 130 L72 74 L70 78 L56 70 Z" fill={N} strokeLinejoin="round" />
          <path d="M90 44 Q102 58 114 44" stroke={G} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M56 70 L70 78 M148 70 L134 78" stroke={G} strokeWidth="4" strokeLinecap="round" />
          <text x="102" y="104" textAnchor="middle" fontFamily="Roboto Slab, Georgia, serif" fontWeight="800" fontSize="26" fill={G}>EB</text>
          <path d="M140 132 Q142 106 166 104 Q188 106 190 128 Z" fill={N} />
          <path d="M186 126 Q206 125 214 134 Q198 137 182 132 Z" fill={HEX.navyDark} />
          <circle cx="166" cy="103" r="3" fill={G} />
          <path d="M166 104 L166 128" stroke={G} strokeWidth="1.5" opacity="0.7" />
        </ArtBase>
      );
    case "openingDay": {
      const flags = [[30, 35], [60, 41], [90, 45], [120, 46], [150, 45], [180, 41], [210, 35]];
      return (
        <ArtBase wide={wide}>
          <path d="M10 30 Q120 62 230 30" stroke={N} strokeWidth="1.5" fill="none" />
          {flags.map((p, i) => <polygon key={i} points={(p[0] - 9) + "," + p[1] + " " + (p[0] + 9) + "," + p[1] + " " + p[0] + "," + (p[1] + 17)} fill={i % 2 ? G : N} />)}
          <polygon points="120,70 172,104 120,138 68,104" fill={HEX.dirt} />
          <polygon points="120,84 150,104 120,124 90,104" fill={HEX.grass} />
          <ellipse cx="120" cy="104" rx="7" ry="4" fill="#D3A46C" />
          {[[120, 72], [168, 104], [72, 104], [120, 134]].map((p, i) => <rect key={i} x={p[0] - 4} y={p[1] - 4} width="8" height="8" fill="#FFFFFF" transform={"rotate(45 " + p[0] + " " + p[1] + ")"} />)}
        </ArtBase>
      );
    }
    case "rainouts":
      return (
        <ArtBase wide={wide}>
          <polygon points="120,96 168,118 120,140 72,118" fill={HEX.dirt} opacity="0.85" />
          <ellipse cx="104" cy="124" rx="16" ry="4" fill="#BFD7E6" />
          <ellipse cx="140" cy="116" rx="12" ry="3" fill="#BFD7E6" />
          <g fill="#9FB3C8"><circle cx="98" cy="54" r="18" /><circle cx="122" cy="44" r="23" /><circle cx="148" cy="54" r="17" /><rect x="84" y="52" width="78" height="20" rx="10" /></g>
          <g fill="#B9C8D8"><circle cx="112" cy="50" r="12" /></g>
          {[[96, 80], [112, 84], [128, 80], [144, 84], [104, 96], [136, 96]].map((p, i) => <path key={i} d={"M" + p[0] + " " + p[1] + " L" + (p[0] - 5) + " " + (p[1] + 12)} stroke="#5B7FA6" strokeWidth="3" strokeLinecap="round" />)}
        </ArtBase>
      );
    case "volunteers":
      return (
        <ArtBase wide={wide}>
          <path d="M150 104 L150 128 L132 130 L132 102 Z" fill={N} />
          <path d="M150 106 C160 98 176 96 190 100 L214 98 C220 98 220 106 214 106 L198 108 L218 110 C224 110 224 118 218 118 L198 119 L214 122 C219 123 218 130 212 130 L190 130 C176 132 160 128 150 124 Z" fill={HEX.skin} stroke={HEX.skinLine} strokeWidth="1.5" strokeLinejoin="round" />
          <SvgGlove transform="translate(64 34) rotate(-12 50 50) scale(0.92)" />
          <path d="M176 58 C176 50 164 48 162 56 C160 64 176 74 176 74 C176 74 192 64 190 56 C188 48 176 50 176 58 Z" fill={G} />
        </ArtBase>
      );
    case "fundraising":
      return (
        <ArtBase wide={wide}>
          <rect x="66" y="70" width="108" height="62" fill="#FFFFFF" stroke={N} strokeWidth="2" />
          <polygon points="56,72 184,72 172,46 68,46" fill={N} />
          <text x="120" y="63" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight="800" fontSize="11" fill="#FFFFFF" letterSpacing="2">SNACKS</text>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={60 + i * 15} y="72" width="15" height="11" fill={i % 2 ? "#FFFFFF" : G} />)}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={67.5 + i * 15} cy="83" r="7.5" fill={i % 2 ? "#FFFFFF" : G} />)}
          <rect x="78" y="90" width="84" height="18" fill="#F6EBD2" />
          <rect x="66" y="106" width="108" height="7" fill={HEX.goldDark} />
          <rect x="84" y="94" width="12" height="12" fill={N} />
          <path d="M84 98 L96 98 M84 102 L96 102" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="90" cy="92" r="4" fill="#FFF4D6" /><circle cx="86" cy="93" r="3" fill="#FFF4D6" /><circle cx="94" cy="93" r="3" fill="#FFF4D6" />
          <rect x="140" y="96" width="10" height="10" rx="1.5" fill={G} />
          <path d="M70 46 L70 32 L82 37 L70 42" fill={G} stroke={N} strokeWidth="1" />
          <path d="M170 46 L170 32 L182 37 L170 42" fill={G} stroke={N} strokeWidth="1" />
        </ArtBase>
      );
    case "allStars":
      return (
        <ArtBase wide={wide}>
          <path d="M96 50 C82 50 82 74 100 76" stroke={G} strokeWidth="5" fill="none" />
          <path d="M144 50 C158 50 158 74 140 76" stroke={G} strokeWidth="5" fill="none" />
          <path d="M94 46 L146 46 L141 76 C139 90 129 96 120 96 C111 96 101 90 99 76 Z" fill={G} stroke={HEX.goldDark} strokeWidth="2" />
          <SvgBall cx={120} cy={68} r={10} />
          <rect x="115" y="96" width="10" height="12" fill={HEX.goldDark} />
          <rect x="100" y="108" width="40" height="8" rx="2" fill={N} />
          <rect x="94" y="116" width="52" height="14" rx="2" fill={N} />
          <rect x="108" y="120" width="24" height="6" rx="1" fill={G} />
          <polygon points={starPoints(66, 50, 9)} fill={G} />
          <polygon points={starPoints(176, 42, 11)} fill={G} />
          <polygon points={starPoints(186, 86, 6)} fill={N} />
          <polygon points={starPoints(56, 92, 6)} fill={N} />
        </ArtBase>
      );
    case "pictureDay":
      return (
        <ArtBase wide={wide}>
          <ellipse cx="124" cy="132" rx="58" ry="6" fill="#000000" opacity="0.08" />
          <rect x="92" y="50" width="26" height="14" rx="3" fill={N} />
          <rect x="78" y="60" width="92" height="64" rx="9" fill={N} />
          <rect x="146" y="68" width="14" height="8" rx="2" fill={G} />
          <circle cx="124" cy="92" r="23" fill="#26395E" stroke={G} strokeWidth="3" />
          <circle cx="124" cy="92" r="13" fill={HEX.navyDark} />
          <circle cx="118" cy="86" r="4" fill="#FFFFFF" opacity="0.7" />
          <SvgBall cx={184} cy={118} r={13} />
        </ArtBase>
      );
    case "safety":
      return (
        <ArtBase wide={wide}>
          <ellipse cx="128" cy="132" rx="66" ry="6" fill="#000000" opacity="0.08" />
          <path d="M72 108 C72 74 98 54 128 54 C160 54 182 78 182 108 Z" fill={N} />
          <path d="M150 104 L200 104 C205 104 205 113 199 113 L150 113 Z" fill={HEX.navyDark} />
          <path d="M90 104 L90 124 C90 132 98 136 108 134 L124 130 L124 104 Z" fill={N} />
          <circle cx="104" cy="117" r="5" fill={HEX.navyDark} />
          <path d="M84 94 C90 72 110 62 132 61" stroke={G} strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="146" cy="82" r="11" fill={G} />
          <text x="146" y="86.5" textAnchor="middle" fontFamily="Roboto Slab, Georgia, serif" fontWeight="800" fontSize="11" fill={N}>EB</text>
          <circle cx="120" cy="70" r="2" fill="#2B406A" /><circle cx="132" cy="68" r="2" fill="#2B406A" />
        </ArtBase>
      );
    case "sponsors":
      return (
        <ArtBase wide={wide}>
          <path d="M28 98 L76 76 L88 102 L40 124 Z" fill={N} />
          <path d="M212 98 L164 76 L152 102 L200 124 Z" fill={G} />
          <path d="M74 76 L80 74 L92 100 L86 103 Z M166 76 L160 74 L148 100 L154 103 Z" fill="#FFFFFF" />
          <path d="M84 80 C100 68 122 66 140 72 L158 80 C164 84 162 98 156 102 L136 114 C124 120 108 120 96 112 L86 104 Z" fill={HEX.skin} stroke={HEX.skinLine} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M108 82 C114 88 116 96 112 104 M120 80 C126 88 128 96 124 106 M132 82 C138 90 138 98 134 108" stroke={HEX.skinLine} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M98 78 C108 72 120 72 126 78" stroke={HEX.skinLine} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <polygon points={starPoints(120, 44, 8)} fill={G} />
          <polygon points={starPoints(94, 52, 5)} fill={G} />
          <polygon points={starPoints(146, 52, 5)} fill={G} />
        </ArtBase>
      );
    case "winterSkills": {
      const xs = [70, 82, 94, 106, 118, 130, 142, 154, 166];
      const ys = [56, 68, 80, 92, 104, 116];
      return (
        <ArtBase indoor wide={wide}>
          <rect x="16" y="18" width="48" height="34" rx="3" fill="#DDEAF5" stroke={N} strokeWidth="2" />
          <path d="M40 18 L40 52 M16 35 L64 35" stroke={N} strokeWidth="1.5" />
          {[[26, 26], [52, 28], [30, 44], [56, 45]].map((p, i) => <path key={i} d={"M" + (p[0] - 3) + " " + p[1] + " L" + (p[0] + 3) + " " + p[1] + " M" + p[0] + " " + (p[1] - 3) + " L" + p[0] + " " + (p[1] + 3)} stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />)}
          <path d="M60 128 L60 52 Q120 26 180 52 L180 128" stroke={N} strokeWidth="2.5" fill="none" />
          {xs.map((x) => <path key={"v" + x} d={"M" + x + " 50 L" + x + " 128"} stroke={N} strokeWidth="0.8" opacity="0.35" />)}
          {ys.map((y) => <path key={"h" + y} d={"M60 " + y + " L180 " + y} stroke={N} strokeWidth="0.8" opacity="0.35" />)}
          <path d="M112 132 L128 132 L128 137 L120 142 L112 137 Z" fill="#FFFFFF" />
          <path d="M150 124 L196 86" stroke="#C68A4E" strokeWidth="6" strokeLinecap="round" />
          <circle cx="150" cy="124" r="4" fill="#9C6634" />
          <SvgBall cx={128} cy={96} r={7} />
        </ArtBase>
      );
    }
  }
  return <ArtBase wide={wide}>{null}</ArtBase>;
}

/* Hero ballpark scene: sunny Saturday morning, glove + baseball + yellow softball in the foreground, diamond, distant scoreboard. Decorative. */
function HeroArt({ align = "xMidYMid" }: { align?: string }) {
  const vx = (t: number) => 330 + (t - 330) * 2.667;
  const stripes: number[] = [0, 1, 2, 3, 4, 5, 6, 7];
  const boxes: number[] = [0, 1, 2, 3, 4, 5];
  return (
    <svg viewBox="0 0 640 440" width="100%" height="100%" preserveAspectRatio={align + " slice"} aria-hidden="true" focusable="false" style={{ display: "block" }}>
      <defs>
        <linearGradient id="ebllHeroSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CFE4F2" />
          <stop offset="0.55" stopColor="#E8F2F7" />
          <stop offset="1" stopColor="#FCF9F2" />
        </linearGradient>
        <linearGradient id="ebllHeroGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8DBE6C" />
          <stop offset="1" stopColor="#6FA653" />
        </linearGradient>
      </defs>
      <rect width="640" height="440" fill="url(#ebllHeroSky)" />
      <circle cx="500" cy="88" r="56" fill="#FBE6A2" opacity="0.5" />
      <circle cx="500" cy="88" r="32" fill="#F9D978" opacity="0.75" />
      <g fill="#FFFFFF" opacity="0.95"><ellipse cx="170" cy="92" rx="58" ry="15" /><circle cx="148" cy="82" r="18" /><circle cx="178" cy="74" r="24" /><circle cx="204" cy="86" r="14" /></g>
      <g fill="#FFFFFF" opacity="0.85"><ellipse cx="370" cy="54" rx="40" ry="10" /><circle cx="358" cy="47" r="13" /><circle cx="380" cy="42" r="16" /></g>
      <g fill="#FFFFFF" opacity="0.8"><ellipse cx="600" cy="160" rx="44" ry="11" /><circle cx="590" cy="151" r="14" /><circle cx="612" cy="148" r="12" /></g>
      <path d="M0 214 C24 196 44 204 64 194 C86 184 104 200 128 190 C150 182 170 198 196 188 C220 180 240 196 262 190 C290 182 304 198 330 192 C356 186 372 200 400 192 C424 186 440 198 466 192 C500 184 520 200 546 192 C574 184 600 198 640 190 L640 232 L0 232 Z" fill="#5E8F5E" opacity="0.5" />
      <rect x="452" y="150" width="6" height="74" fill={HEX.navyDark} />
      <rect x="530" y="150" width="6" height="74" fill={HEX.navyDark} />
      <rect x="432" y="112" width="124" height="58" rx="4" fill={HEX.navy} />
      <rect x="432" y="112" width="124" height="7" rx="3" fill={HEX.gold} />
      <text x="494" y="133" textAnchor="middle" fontFamily="Roboto Slab, Georgia, serif" fontWeight="800" fontSize="9" fill={HEX.gold} letterSpacing="1">EAST BRIDGEWATER</text>
      <text x="441" y="149" fontFamily="Inter, Arial, sans-serif" fontWeight="700" fontSize="7" fill="#FFFFFF">HOME</text>
      <text x="441" y="162" fontFamily="Inter, Arial, sans-serif" fontWeight="700" fontSize="7" fill="#FFFFFF">GUEST</text>
      {boxes.map((i) => <rect key={"a" + i} x={474 + i * 12} y="142" width="9" height="8" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="0.8" />)}
      {boxes.map((i) => <rect key={"b" + i} x={474 + i * 12} y="155" width="9" height="8" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="0.8" />)}
      <path d="M0 222 C30 208 52 216 80 208 C110 200 130 214 160 206 C196 198 214 214 250 208 C286 202 300 214 336 208 C370 202 392 214 430 210 L430 236 L0 236 Z" fill="#4E7F52" opacity="0.65" />
      <rect x="0" y="226" width="640" height="14" fill="#2E5A3B" />
      <rect x="0" y="224" width="640" height="3" fill={HEX.gold} />
      <rect x="0" y="240" width="640" height="200" fill="url(#ebllHeroGrass)" />
      {stripes.map((i) => <polygon key={i} points={(i * 90) + ",240 " + (i * 90 + 45) + ",240 " + vx(i * 90 + 45).toFixed(0) + ",440 " + vx(i * 90).toFixed(0) + ",440"} fill="#A3D07F" opacity="0.3" />)}
      <path d="M70 440 C120 330 220 270 330 264 C440 270 540 330 590 440 Z" fill={HEX.dirt} />
      <path d="M330 306 L436 372 L330 438 L224 372 Z" fill="#7FB462" />
      <path d="M330 454 L10 240 M330 454 L650 240" stroke="#FFFFFF" strokeWidth="3" opacity="0.85" />
      <ellipse cx="330" cy="368" rx="30" ry="10" fill="#D3A46C" />
      <rect x="322" y="365" width="16" height="3" fill="#FFFFFF" />
      {[[330, 290], [456, 372], [204, 372]].map((p, i) => <rect key={i} x={p[0] - 7} y={p[1] - 7} width="14" height="14" fill="#FFFFFF" transform={"rotate(45 " + p[0] + " " + p[1] + ")"} />)}
      <ellipse cx="248" cy="430" rx="78" ry="9" fill="#5A3E22" opacity="0.18" />
      <ellipse cx="372" cy="436" rx="26" ry="6" fill="#5A3E22" opacity="0.18" />
      <g>
        <SvgGlove transform="translate(172 296) scale(1.4) rotate(-16 50 50)" />
        <g transform="translate(172 296) scale(1.4) rotate(-16 50 50)"><SvgBall cx={56} cy={64} r={13} /></g>
      </g>
      <SvgBall cx={372} cy={414} r={22} soft />
    </svg>
  );
}

/* Image slot with an illustration fallback (brief: photos). Pass an approved photo asset (an uploaded page asset) in photo to show it.
   With no photo, the topic illustration shows, so pages look complete with zero photos.
   Production note: use an <img onError> handler to fall back to the illustration if a photo fails to load (the mockup's kit Image shows alt text instead).
   Uploading photos needs backend work (storage, an admin upload screen and board approval), which is not built.
   Child protection: photos only with board approval and parent consent; never children's names. */
function PhotoOrArt({ photo, alt, topic, height, wide = false }: { photo?: string; alt: string; topic: NewsTopic; height: number; wide?: boolean }) {
  return (
    <div className="ebll-art" style={{ width: "100%", height, overflow: "hidden", ...paint(PAGE_BG) }}>
      {photo ? <Image src={photo} alt={alt} width="100%" height={height} fit="cover" /> : <TopicArt topic={topic} wide={wide} />}
    </div>
  );
}

type AnnPost = { date: string; src: string; sample?: boolean; link?: string; title: string; body: string; long?: boolean; ts: number; topic: NewsTopic; photo?: string };
/* Demo stories only: generic samples with no real dates, fees, people or field conditions.
   Real posts come from board-approved league emails and Facebook posts (every post is human-reviewed before it publishes).
   photo stays empty until a picture has board approval and parent consent; until then the topic illustration shows. */
const ANNOUNCEMENTS: AnnPost[] = [
  { ts: 5, sample: true, date: "Sample date", src: "From Facebook", topic: "registration", title: "Sample story: Getting ready for spring registration", body: "Sample story. When spring registration opens, families sign up and pay through Sports Connect, the league's registration system. Dates and division details will be posted here once the board confirms them." },
  { ts: 4, sample: true, date: "Sample date", src: "From league email", topic: "pictureDay", long: true, title: "Sample story: Picture Day and volunteer sign-ups", body: "Sample story. This shows how a longer league email looks once a board member approves it. A real post would list the Picture Day schedule by team, what to wear, and how parents can sign up to help on the day. Longer posts are shortened to three lines with a Read more link, so the news column stays tidy and easy to scan on a phone. Nothing in this sample is a real date, time or location." },
  { ts: 3, sample: true, date: "Sample date", src: "From Facebook", topic: "sponsors", title: "Sample story: Thank you to our community sponsors", body: "Sample story. Sponsor shout-outs shared on Facebook would appear here after board review, with a link back to the original post." },
  { ts: 2, sample: true, date: "Sample date", src: "From league email", topic: "safety", title: "Sample story: Coaches meeting reminder", body: "Sample story. A reminder email to managers and coaches would appear here once approved. The meeting date and location come from the board." },
  { ts: 1, sample: true, date: "Sample date", src: "From Facebook", topic: "volunteers", title: "Sample story: Thank you, field day volunteers", body: "Sample story. A thank-you post after a volunteer field day would appear here once approved." },
];

const CLAMP3: CSSProperties = { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" };
const LINK_BTN: CSSProperties = { background: "transparent", border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 };

function NewsCard({ p, variant }: { p: AnnPost; variant: "featured" | "row" }) {
  const phone = useNarrow(600);
  const [open, setOpen] = useState(false);
  const isFb = p.src === "From Facebook";
  const featured = variant === "featured";
  const body = (
    <div style={{ flex: "1 1 auto", minWidth: 0, overflowWrap:"anywhere", whiteSpace:"pre-line" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        <span className={isFb ? "ebll-on-dark" : "ebll-on-gold"} style={{ display: "inline-block", fontSize: 11.5, fontWeight: 700, letterSpacing: 0.3, ...paint(isFb ? NAVY : GOLD), borderRadius: 6, padding: "3px 8px" }}>{p.src}</span>
        <span style={{ fontSize: 13 }}>{p.date}</span>
      </div>
      <h3 style={{ fontSize: featured ? (phone ? 21 : 24) : (phone ? 16.5 : 18), lineHeight: 1.25, margin: "9px 0 6px", fontWeight: 700 }}>{p.title}</h3>
      <div style={{ fontSize: 15, lineHeight: 1.6, ...(p.long && !open ? CLAMP3 : {}) }}>{p.body}</div>
      {(p.long || isFb) && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 8 }}>
          {p.long && <button className="ebll-gold" type="button" aria-expanded={open} onClick={() => setOpen(!open)} style={LINK_BTN}>{open ? "Show less" : "Read more"}</button>}
          {isFb && <a className="ebll-gold" href={p.link || FB_URL} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, fontSize: 14 }}>View on Facebook <span aria-hidden="true" className="ebll-arrow">↗</span></a>}
        </div>
      )}
    </div>
  );
  if (featured) {
    return (
      <article className="ebll-lift" style={{ ...card, padding: 0, overflow: "hidden" }}>
        <div style={{ borderBottom: "1px solid " + LINE }}><PhotoOrArt photo={p.photo} alt={p.title} topic={p.topic} height={phone ? 170 : 250} wide /></div>
        <div style={{ padding: phone ? 16 : 22 }}>{body}</div>
      </article>
    );
  }
  return (
    <article className="ebll-lift" style={{ ...card, borderLeft: "4px solid " + (isFb ? NAVY : GOLD), display: "flex", gap: phone ? 12 : 16, alignItems: "flex-start", padding: phone ? 12 : 16, width: "100%", boxSizing: "border-box" }}>
      <div style={{ flex: "0 0 auto", width: phone ? 88 : 150, borderRadius: 10, overflow: "hidden", border: "1px solid " + LINE }}><PhotoOrArt photo={p.photo} alt={p.title} topic={p.topic} height={phone ? 68 : 100} /></div>
      {body}
    </article>
  );
}

function AnnouncementList({ items }: { items: AnnPost[]; narrow?: boolean }) {
  const sorted = [...items].sort((a, b) => b.ts - a.ts);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {sorted.map((p) => <NewsCard key={p.title} p={p} variant="row" />)}
    </div>
  );
}

function StartHere({ go }: { go: (t: TabId, anchor?: string) => void }) {
  const qs: { q: string; link?: { label: string; tab: TabId; anchor?: string } }[] = [
    { q: "Which divisions does EBLL offer?", link: { label: "See the Divisions Guide →", tab: "divisions" } },
    { q: "When does the season run?" },
    { q: "What equipment do we need?" },
    { q: "How will I know if a game is rained out?", link: { label: "See Weather & Rainouts →", tab: "weather" } },
    { q: "Where do we go on the first day?" },
    { q: "How can I volunteer?", link: { label: "See Volunteer Roles →", tab: "volunteerRoles" } },
    { q: "Who do I contact with a question?", link: { label: "See Contact →", tab: "contact" } },
  ];
  return (
    <div>
      <Heading>New to EBLL? Start Here</Heading>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <SampleTag text="TBD, board to confirm" />
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 14 }}>Plain-language answers for new families. Every answer below is waiting on the board.</span>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {qs.map((x) => (
          <div key={x.q} style={{ ...card, borderLeft: "5px solid " + GOLD }}>
            <h3 className="ebll-gold" style={{ margin: 0, color: GOLD_BRIGHT, fontSize: 17 }}>{x.q}</h3>
            <div className="ebll-light" style={{ color: LIGHT, fontSize: 15, marginTop: 6 }}>TBD, board to confirm.</div>
            {x.link && <div style={{ marginTop: 8 }}><TextBtn label={x.link.label} onClick={() => go(x.link!.tab, x.link!.anchor)} /></div>}
          </div>
        ))}
      </div>
      <div style={{ ...card, marginTop: 16, borderTop: "4px solid " + GOLD }}>
        <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 18 }}>Helpful links</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 10, fontSize: 15 }}>
          <TextBtn label="Divisions Guide →" onClick={() => go("divisions")} />
          <TextBtn label="FAQ →" onClick={() => go("parents", "ebll-faq")} />
          <TextBtn label="Financial Help →" onClick={() => go("financial")} />
        </div>
        <div style={{ display: "grid", gap: 8, marginTop: 12, fontSize: 15 }}>
          <div><ExtLink href={LL.calc.url}>{LL.calc.label + " (Little League)"}</ExtLink></div>
          <div><ExtLink href={LL.age.url}>{LL.age.label + ", includes the official age charts (Little League)"}</ExtLink></div>
        </div>
        <div style={{ marginTop: 14 }}><Btn label="Register (Sports Connect)" href={SC_REGISTER_URL} kind="gold" /></div>
        <SCNote />
      </div>
    </div>
  );
}

function Announcements({ go }: { go: (t: TabId) => void }) {
  const narrow = useNarrow();
  const live = useNews(true);
  const archive = usePreviewNews(live ?? ANNOUNCEMENTS);
  return (
    <div>
      <Heading>Announcements</Heading>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        {!live && <SampleTag text="Sample archive" />}
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 14 }}>{live ? "Board-approved league emails and Facebook posts, newest first. Readable without a Facebook account." : "All items below are sample text. Newest first. The real archive would hold board-approved league emails and Facebook posts, readable without a Facebook account."}</span>
      </div>
      <AnnouncementList items={archive} narrow={narrow} />
      <div style={{ marginTop: 14, padding: "10px 14px", ...paint(CARD_BG), border: "1px solid " + GOLD, borderRadius: 10, color: "#FFFFFF", fontSize: 14 }}>
        ✓ A board member approves every post before it appears on the site.
      </div>
      <div style={{ marginTop: 12 }}>
        <a className="ebll-gold" href={FB_URL} target="_blank" rel="noopener noreferrer" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 15 }}>Also on our Facebook page ↗</a>
        <a className="ebll-gold" href={pageUrl("events")} onClick={e => followLink(e, () => go("events"))} style={{ marginLeft: 16, background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 15, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Upcoming events →</a>
      </div>
    </div>
  );
}

type FieldState = "Delayed" | "Open" | "Closed" | "Pending inspection" | "Awaiting update";
const FIELD_STATE_STYLE: Record<FieldState, { icon: string; bg: string; dark: boolean }> = {
  "Open": { icon: "✔", bg: "#1F6B3A", dark: true },
  "Closed": { icon: "✖", bg: "#9B1C1C", dark: true },
  "Delayed": { icon: "⏳", bg: GOLD_BRIGHT, dark: false },
  "Pending inspection": { icon: "⏳", bg: GOLD_BRIGHT, dark: false },
  "Awaiting update": { icon: "?", bg: "#4A5468", dark: true },
};
const SAMPLE_FIELD_STATUS: { name: string; state: FieldState }[] = [
  { name: "Field 1 · Brewster", state: "Open" },
  { name: "Field 2 · Johnny Mac", state: "Open" },
  { name: "Field 3 · Kiwanis", state: "Closed" },
  { name: "Field 4 · Superior", state: "Pending inspection" },
];

function SCNote() {
  return <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, lineHeight: 1.45, marginTop: 10 }}>{SC_NOTE}</div>;
}

/* Sponsors carried over from the current league site (47), pending board confirmation. Shared by Home and the Sponsors page. */
const SPONSOR_LOGOS: { name: string; url: string; logo?: string }[] = [
    { name: "195 South Barbershop", url: "https://195southbarbershop.com/", logo: "/images/sponsors/195-south-barbershop.png" },
    { name: "Abington Bank", url: "https://abingtonbank.com/", logo: "/images/sponsors/abington-bank.png" },
    { name: "Kim West Real Estate", url: "http://www.kimwestrealestate.com/", logo: "/images/sponsors/kim-west-real-estate.png" },
    { name: "Allegiance Plumbing and Heating", url: "https://allegianceplumbing.net/" },
    { name: "Barrett's Alehouse", url: "http://barrettsalehouse.com/", logo: "/images/sponsors/barretts-alehouse.png" },
    { name: "Bridgewater Credit Union", url: "https://www.mvcu.com/", logo: "/images/sponsors/bridgewater-credit-union.png" },
  ];
const SPONSORS_ALL: { name: string; url: string }[] = [
    { name: "195 South Barbershop", url: "https://195southbarbershop.com/" },
    { name: "Abington Bank", url: "https://abingtonbank.com/" },
    { name: "Allegiance Plumbing and Heating", url: "https://allegianceplumbing.net/" },
    { name: "Ashland Farm Dairy", url: "https://ashlandfarmdairy.com/" },
    { name: "Barrett's Alehouse", url: "http://barrettsalehouse.com/" },
    { name: "Bridgewater Credit Union", url: "https://www.mvcu.com/" },
    { name: "Bridgewater Pediatrics", url: "http://www.bridgewaterpediatrics.com/" },
    { name: "Bridgewater Savings Bank", url: "https://www.bridgewatersavings.com/" },
    { name: "Busy Bee Jumpers", url: "https://www.busybeejumpers.com/" },
    { name: "Chapman Funerals and Cremations", url: "https://www.chapmanfuneral.com/" },
    { name: "Clahhhk's Landscape", url: "https://www.facebook.com/ClahhhksLandscape" },
    { name: "Coastal Heritage Bank", url: "https://coastalheritagebank.com/" },
    { name: "Condon Realty", url: "https://www.realtor.com/realestateagents/nicole-m.-condon_braintree_ma_978180_711979445" },
    { name: "Communication Link", url: "https://www.communicationlinkeb.com/" },
    { name: "Cowlicks and Pigtails", url: "http://cowlicksandpigtails.com/" },
    { name: "Dewhurst Lumber", url: "https://dewhurstlumber.net/" },
    { name: "DICK'S Sporting Goods", url: "https://www.dickssportinggoods.com/" },
    { name: "Discount Plumbing", url: "https://www.facebook.com/Discount-Plumbing-120000664692313/" },
    { name: "Distinctive Auto Body", url: "http://www.distinctiveautobody.com/" },
    { name: "Dunkin Donuts", url: "https://www.dunkindonuts.com/en" },
    { name: "East Bridgewater Commercial Club", url: "https://www.facebook.com/EBCommercialClub/" },
    { name: "East Coast Eagles Baseball", url: "https://www.eastcoasteaglesbaseball.com/" },
    { name: "Eastern Exposures", url: "https://www.easternexposuresphoto.com/" },
    { name: "EB Guns & Hoses", url: "https://www.facebook.com/pg/ebgunsnhoses/about/" },
    { name: "EB Fire", url: "https://ebfire.org/" },
    { name: "EB Police", url: "https://ebpd.org/" },
    { name: "Flashback Franks", url: "http://www.flashbackfranks.com/" },
    { name: "IPC Lydon, LLC", url: "https://ipclydon.com/" },
    { name: "John Guilfoil Public Relations", url: "https://jgpr.net/" },
    { name: "Johnny Macaroni's", url: "https://johnnymacaronis.com/" },
    { name: "Kim West Real Estate", url: "http://www.kimwestrealestate.com/" },
    { name: "Kiwanis", url: "https://ebkiwanis.webs.com/" },
    { name: "Mass Window and Door", url: "https://masswindowanddoor.com/" },
    { name: "Mosquito Authority", url: "https://www.mosquito-authority.com/locations/east-bridgewater-ma/" },
    { name: "Mosquito Joe", url: "https://mosquitojoe.com/" },
    { name: "Mosquito Mike", url: "https://mymosquitomike.com/" },
    { name: "Party Right Rentals", url: "https://www.partyrightrentals.com/" },
    { name: "Paula Coffey Dance Center", url: "https://coffeydance.com/" },
    { name: "Prophett, Chapman, Cole and Gleason Funeral Home", url: "https://www.ccgfuneralhome.com/locations/east-bridgewater/" },
    { name: "South Shore Bank", url: "http://www.sssb.com/" },
    { name: "St. John the Evangelist Church", url: "https://stjohneb.org/" },
    { name: "Superior Pool Service", url: "http://www.superiorpoolsvc.com/" },
    { name: "The Barbershop", url: "https://thebarbershopwb.com/" },
    { name: "The Riviera Café", url: "http://rivcafe.com/" },
    { name: "Wheel House Mortgage", url: "http://wheelhousemortgage.com/" },
    { name: "Wheel House Real Estate", url: "https://www.wheelhousere.com/" },
    { name: "Yankee Sprinkler", url: "https://ysc-fire.com/" },
  ];

/* Home field status strip: built for IN-SEASON use and OFF by default.
   During the offseason, field status lives on the Fields page cards. Set this to true when the season starts
   and a board member is keeping status current (each update is human-entered; nothing is texted automatically). */
/* SHOW_HOME_FIELD_STATUS now lives in src/config.ts (one-line switch for spring). */

function FieldStatusStrip({ go }: { go: (t: TabId) => void }) {
  const {rows: fieldRows,stamp} = usePreviewFields();
  const phone = useNarrow(600);
  const dot: Record<FieldState, string> = { "Delayed": "#F2C14E", "Open": "#2ECC71", "Closed": "#E74C3C", "Pending inspection": "#F2C14E", "Awaiting update": "#9AA3B2" };
  const word: Record<FieldState, string> = { "Delayed": "Delayed", "Open": "Open", "Closed": "Closed", "Pending inspection": "Pending", "Awaiting update": "Awaiting update" };
  return (
    <div role="region" aria-label="Field status (demo)" style={{ ...paint(SAGE), borderBottom: "1px solid #CFE3CD" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: phone ? "8px 12px" : "8px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: phone ? 8 : 16, boxSizing: "border-box" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontWeight: 800, fontSize: 12.5, textTransform: "uppercase", letterSpacing: 0.8 }}>Field status</span>
          <SampleTag text="Demo" />
        </span>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: phone ? "repeat(2, minmax(0, 1fr))" : "repeat(4, auto)", gap: phone ? "4px 10px" : "0 18px", flex: phone ? "1 1 100%" : "0 1 auto" }}>
          {fieldRows.map((f) => (
            <li key={f.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: phone ? 12.5 : 13.5, minWidth: 0 }}>
              <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 999, background: dot[f.state], border: "1px solid rgba(16,35,68,0.35)", flex: "0 0 auto" }} />
              <span><strong>{f.name}</strong>: {word[f.state]}</span>
            </li>
          ))}
        </ul>
        <span style={{ fontSize: 12.5 }}>{stamp}</span>
        <a className="ebll-gold" href={pageUrl("fields")} onClick={e => followLink(e, () => go("fields"))} style={{ ...LINK_BTN, fontSize: 13.5 }}>View Fields <span aria-hidden="true" className="ebll-arrow">→</span></a>
      </div>
    </div>
  );
}

/* Seasonal label for the hero's main button. Change it (for example to "Registration info") when spring registration is closed. */
const REGISTER_LABEL = "Register for Spring";
/* Hero image slot with illustration fallback. Default: Bryan's painted ballpark illustration (Dec 13, 2026; AI-generated, no people), canvas asset hero-brewster-v5.jpg (1152x864, 4:3; Brewster Field background based on Bryan's Dec 13 photo, with all people removed; bat corrected per Bryan; edited from his original hero-ballpark.png).
   Set to undefined to show the SVG ballpark art (HeroArt) instead. Photos/art: no children or identifiable people without consent and board approval. */
const HERO_PHOTO: string | undefined = "/images/hero-brewster-v5.jpg";
const HERO_ALT = "Painted illustration of Brewster Field in East Bridgewater at golden hour, with a navy Viking cap with a blue brim, a glove, baseball and yellow softball on the grass, and a scoreboard reading East Bridgewater, Brewster Field.";

function DateBlock() {
  return (
    <div aria-label="Date to be announced" role="img" style={{ flex: "0 0 auto", width: 60, borderRadius: 8, overflow: "hidden", border: "1px solid " + LINE, textAlign: "center", ...paint(CARD_BG) }}>
      <div className="ebll-on-dark" style={{ ...paint(NAVY), fontSize: 10, fontWeight: 800, letterSpacing: 1.4, padding: "3px 0" }}><span className="ebll-gold">DATE</span></div>
      <div className="ebll-gold ebll-slab" style={{ fontWeight: 800, fontSize: 18, padding: "7px 0 6px", borderTop: "2px dashed " + LINE }}>TBD</div>
    </div>
  );
}

function SectionHead({ id, title, tag }: { id: string; title: string; tag?: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        <h2 id={id} style={{ margin: 0, fontSize: 28, lineHeight: 1.15, fontWeight: 700 }}>{title}</h2>
        {tag && <SampleTag text={tag} />}
      </div>
      <BrushUnderline width={96} />
    </div>
  );
}

function Home({ go }: { go: (t: TabId) => void }) {
  const narrow = useNarrow(900);
  const phone = useNarrow(600);
  const live = useNews(false);
  const news = usePreviewNews(live ?? [...ANNOUNCEMENTS].sort((a, b) => b.ts - a.ts));
  const heroBtn: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 8, padding: phone ? "13px 18px" : "15px 24px", borderRadius: 10, fontSize: phone ? 16 : 17, fontWeight: 700, textDecoration: "none", cursor: "pointer", whiteSpace: "nowrap", ...(phone ? { width: "100%", height: 52, padding: "0 18px", boxSizing: "border-box" as const } : {}) };
  const mask = narrow ? "linear-gradient(to bottom, rgba(0,0,0,0) 0%, #000 22%, #000 78%, rgba(0,0,0,0) 100%)" : "radial-gradient(ellipse 52% 56% at 52% 50%, #000 62%, rgba(0,0,0,0) 100%)";
  return (
    /* Dec 13 mobile fade fix, part 2: on narrow screens the hero section is widened 12px each side, so this Home wrapper is widened and padded back by the same 12px; otherwise the wrapper itself overflowed sideways and got the viewer's right-edge scroll fade. */
    <div style={narrow ? { marginLeft: -12, marginRight: -12, paddingLeft: 12, paddingRight: 12 } : undefined}>
      <section aria-labelledby="ebll-hero-title" style={{ display: "grid", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 1.1fr)", alignItems: "center", gap: narrow ? 6 : 20, paddingTop: narrow ? 4 : 12, overflow: "visible", /* Dec 13 mobile fade fix: on narrow screens the hero painting bleeds 12px past the text column (margin 0 -12px below). Widening this section by the same 12px and padding it back keeps that bleed inside the section, so the canvas viewer no longer sees sideways overflow here and no longer paints its 24px right-edge scroll fade over the whole hero. Desktop unchanged. */ ...(narrow ? { marginLeft: -12, marginRight: -12, paddingLeft: 12, paddingRight: 12 } : {}) }}>
        <div className="ebll-rise" style={{ position: "relative", zIndex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12.5, fontWeight: 700, letterSpacing: 2.2, textTransform: "uppercase" }}><Diamond /> Youth Baseball &amp; Softball</div>
          <h1 id="ebll-hero-title" style={{ margin: "12px 0 0", fontSize: phone ? 34 : narrow ? 44 : 54, lineHeight: 1.05, fontWeight: 800, letterSpacing: -0.5 }}>East Bridgewater Little League</h1>
          <BrushUnderline width={phone ? 190 : 290} />
          <p className="ebll-gold" style={{ margin: phone ? "14px 0 8px" : "18px 0 8px", fontSize: phone ? 18 : 21, lineHeight: 1.42, fontWeight: 600, maxWidth: 560 }}>Where friendships are made, confidence grows, and a lifelong love of the game begins.</p>
          <div style={{ display: "flex", flexDirection: phone ? "column" : "row", flexWrap: "wrap", gap: 12, alignItems: phone ? "stretch" : "center" }}>
            <a className="ebll-on-gold ebll-btn" href={SC_REGISTER_URL} target="_blank" rel="noopener noreferrer" aria-label={REGISTER_LABEL + " (Sports Connect, opens in a new tab)"} style={{ ...heroBtn, ...paint(GOLD), border: "2px solid " + GOLD, boxShadow: "0 4px 12px rgba(245,191,54,0.35)" }}>{REGISTER_LABEL} <span aria-hidden="true" className="ebll-arrow">↗</span></a>
            <a className="ebll-gold ebll-btn" href={pageUrl("calendar")} onClick={e => followLink(e, () => go("calendar"))} style={{ ...heroBtn, ...paint(CARD_BG), border: "2px solid " + NAVY }}>View Schedule <span aria-hidden="true" className="ebll-arrow">→</span></a>
          </div>
        </div>
        {HERO_PHOTO ? (
          /* Painted image: shown whole at its natural 4:3 ratio (1152x864) (no crop, no stretch), so the scoreboard and EB cap always show.
             Dec 13: the edges are feathered with a subtle CSS mask (only the outer 20px on each side fades to transparent, both axes intersected; corners slightly rounded) so the painting blends into the ivory page.
             The kit image frame (8px rounded corners, 1px edge line, blurred backdrop) is neutralized by the .ebll-hero-photo rules in FORCE_LIGHT_CSS. */
          <div className="ebll-rise-2 ebll-hero-photo" style={{ margin: narrow ? "0 -12px" : 0, minWidth: 0, aspectRatio: "4 / 3", background: "transparent", borderRadius: 10, WebkitMaskImage: "linear-gradient(to right, rgba(0,0,0,0) 0%, #000 20px, #000 calc(100% - 20px), rgba(0,0,0,0) 100%), linear-gradient(to bottom, rgba(0,0,0,0) 0%, #000 20px, #000 calc(100% - 20px), rgba(0,0,0,0) 100%)", maskImage: "linear-gradient(to right, rgba(0,0,0,0) 0%, #000 20px, #000 calc(100% - 20px), rgba(0,0,0,0) 100%), linear-gradient(to bottom, rgba(0,0,0,0) 0%, #000 20px, #000 calc(100% - 20px), rgba(0,0,0,0) 100%)", WebkitMaskComposite: "source-in", maskComposite: "intersect" } as CSSProperties}>
            <Image src={HERO_PHOTO} alt={HERO_ALT} width="100%" ratio="1152/864" fit="contain" />
          </div>
        ) : (
          <div className="ebll-rise-2" style={{ height: phone ? 200 : narrow ? 360 : 430, margin: narrow ? "0 -12px" : 0, WebkitMaskImage: mask, maskImage: mask, minWidth: 0 }}>
            <HeroArt align={narrow ? "xMidYMax" : "xMidYMid"} />
          </div>
        )}
      </section>

      <div style={{ marginTop: narrow ? 4 : 0, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", fontSize: 13.5 }}>
        <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: 6, ...paint(SAGE), border: "1px solid #CFE3CD", borderRadius: 999, padding: "6px 14px" }}>
          <span>Field status: <a className="ebll-gold" href={pageUrl("fields")} onClick={e => followLink(e, () => go("fields"))} style={{ ...LINK_BTN, fontSize: 13.5 }}>see the Fields page</a> ·</span>
          <a className="ebll-gold" href={pageUrl("weather")} onClick={e => followLink(e, () => go("weather"))} style={{ ...LINK_BTN, fontSize: 13.5 }}>Weather & rainout policy</a>
        </span>
      </div>

      <StitchDivider />

      <div style={{ display: "grid", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 65fr) minmax(0, 35fr)", gap: narrow ? 34 : 30, alignItems: "start" }}>
        <section aria-labelledby="ebll-news-h" style={{ minWidth: 0 }}>
          <SectionHead id="ebll-news-h" title="League News" tag={live ? undefined : "Sample stories"} />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {news[0] && <NewsCard p={news[0]} variant="featured" />}
            {news.slice(1, 3).map((p) => <NewsCard key={p.title} p={p} variant="row" />)}
          </div>
          <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center" }}>
            <a className="ebll-gold" href={pageUrl("announcements")} onClick={e => followLink(e, () => go("announcements"))} style={{ ...LINK_BTN, fontSize: 15 }}>View All News <span aria-hidden="true" className="ebll-arrow">→</span></a>
            <a className="ebll-gold" href={FB_URL} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, fontSize: 14 }}>Also on Facebook <span aria-hidden="true" className="ebll-arrow">↗</span></a>
          </div>
          <div style={{ marginTop: 14, padding: "10px 14px", ...paint(CARD_BG), border: "1px solid " + LINE, borderLeft: "4px solid " + GOLD, borderRadius: 10, fontSize: 14 }}>
            ✓ A board member approves every post before it appears on the site.
          </div>
        </section>

        <section aria-labelledby="ebll-events-h" style={{ minWidth: 0 }}>
          <SectionHead id="ebll-events-h" title="Upcoming Events" tag="Sample events" />
          <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12 }}>
            {SAMPLE_EVENTS.map((e) => (
              <li key={e.title} className="ebll-lift" style={{ ...card, padding: 12, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <DateBlock />
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ fontSize: 16.5, lineHeight: 1.3, margin: "2px 0 4px", fontWeight: 700 }}>{e.title}</h3>
                  <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>{e.where}</div>
                  {e.volunteer && <a className="ebll-gold" href={pageUrl("volunteerRoles")} onClick={e => followLink(e, () => go("volunteerRoles"))} style={{ ...LINK_BTN, fontSize: 13.5, marginTop: 6 }}>Volunteer <span aria-hidden="true" className="ebll-arrow">→</span></a>}
                </div>
              </li>
            ))}
          </ol>
          <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 18 }}>
            <a className="ebll-gold" href={pageUrl("calendar")} onClick={e => followLink(e, () => go("calendar"))} style={{ ...LINK_BTN, fontSize: 15 }}>View Full Calendar <span aria-hidden="true" className="ebll-arrow">→</span></a>
            <a className="ebll-gold" href={pageUrl("events")} onClick={e => followLink(e, () => go("events"))} style={{ ...LINK_BTN, fontSize: 15 }}>All events</a>
          </div>
        </section>
      </div>

      <StitchDivider />

      <section aria-labelledby="ebll-sponsors-h" style={{ ...card, padding: phone ? "22px 16px" : "32px 28px", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 9, fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}><Diamond /> Our sponsors <Diamond /></div>
        <h2 id="ebll-sponsors-h" style={{ margin: "10px 0 0", fontSize: phone ? 24 : 30, lineHeight: 1.2, fontWeight: 700 }}>Proudly Supported by Our Community</h2>
        <BrushUnderline width={120} center />
        <p style={{ margin: "14px auto 8px", maxWidth: 620, fontSize: 15.5, lineHeight: 1.6 }}>Local businesses and community organizations help keep Little League affordable and fun for the kids of East Bridgewater. Please show them your support.</p>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 8, marginBottom: 18, fontSize: 13 }}>
          <SampleTag text="List pending board confirmation" />
          <span>Carried over from the current league website.</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: phone ? "repeat(2, minmax(0, 1fr))" : narrow ? "repeat(3, minmax(0, 1fr))" : "repeat(6, minmax(0, 1fr))", gap: 12 }}>
          {SPONSOR_LOGOS.map((s) => (
            <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name + " (opens in a new tab)"} className="ebll-lift" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 92, padding: 10, ...paint(CARD_BG), border: "1px solid " + LINE, borderRadius: 12, textDecoration: "none" }}>
              {s.logo ? (
                <Image src={s.logo} alt={s.name + " logo"} width="100%" ratio="125/80" fit="contain" />
              ) : (
                <span className="ebll-gold ebll-slab" style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.2 }}>{s.name}</span>
              )}
            </a>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 20 }}>
          <Btn label="Become a Sponsor" onClick={() => go("becomeSponsor")} kind="gold" />
          <Btn label="View All Sponsors" onClick={() => go("sponsors")} kind="outline" />
        </div>
      </section>
    </div>
  );
}

type CalEvent = { day: number; field: number; division: string; kind: "Game" | "Practice" };

type LeagueEvent = { title: string; date: string; place: string; where: string; desc: string; volunteer: boolean; topic: NewsTopic; photo?: string };
const SAMPLE_EVENTS: LeagueEvent[] = [
  { title: "Season Kickoff / Opening Day", date: "Date TBD", place: "Church St Fields, 72 Church St, East Bridgewater, MA 02333 (location to confirm)", where: "Church St Fields (location to confirm)", desc: "Sample description: the league's season kickoff and Opening Day celebration. Details TBD by the board.", volunteer: true, topic: "openingDay" },
  { title: "Picture Day", date: "Date TBD", place: "Location TBD", where: "Location TBD", desc: "Sample description: team and individual picture day. Details TBD by the board.", volunteer: false, topic: "pictureDay" },
  { title: "Holiday Parade", date: "Date TBD", place: "Location TBD (town parade route)", where: "Town parade route (TBD)", desc: "Sample description: EBLL marches in the town holiday parade. Details TBD by the board.", volunteer: true, topic: "openingDay" },
  { title: "Volunteer / Field Cleanup Day", date: "Date TBD", place: "Church St Fields, 72 Church St, East Bridgewater, MA 02333 (location to confirm)", where: "Church St Fields (location to confirm)", desc: "Sample description: volunteers help clean up and prepare the fields. Details TBD by the board.", volunteer: true, topic: "volunteers" },
];

function Events({ go }: { go: (t: TabId) => void }) {
  const narrow = useNarrow();
  const linkBtn: CSSProperties = { background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 };
  return (
    <div>
      <Heading>Events</Heading>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <SampleTag text="Sample events" />
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 14 }}>League events such as season kickoff, picture days, holiday parades, and volunteer days. All events below are samples; dates and details are TBD by the board. Upcoming first.</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {SAMPLE_EVENTS.map((e) => (
          <article key={e.title} style={{ ...card, borderLeft: "5px solid " + GOLD, display: "flex", flexDirection: narrow ? "column" : "row", gap: 16, width: "100%", boxSizing: "border-box" }}>
            <div style={{ flex: narrow ? "0 0 auto" : "0 0 200px", borderRadius: 10, overflow: "hidden", border: "1px solid " + LINE, alignSelf: narrow ? "stretch" : "flex-start" }}><PhotoOrArt photo={e.photo} alt={e.title} topic={e.topic} height={narrow ? 140 : 130} /></div>
            <div style={{ flex: "1 1 auto", minWidth: 0 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                <SampleTag text="Sample" />
                <span className="ebll-light" style={{ color: LIGHT, fontSize: 13 }}>{e.date}</span>
              </div>
              <h3 className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 18, margin: "10px 0 6px" }}>{e.title}</h3>
              <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginBottom: 6 }}>📍 {e.place}</div>
              <div className="ebll-light" style={{ color: LIGHT, fontSize: 15, lineHeight: 1.55 }}>{e.desc}</div>
              <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
                <span className="ebll-light" style={{ color: LIGHT, fontSize: 14, border: "1px dashed " + GOLD, borderRadius: 8, padding: "4px 10px" }}>📅 Add to calendar (coming soon)</span>
                {e.volunteer && (
                  <a className="ebll-gold" href={pageUrl("volunteerRoles")} onClick={e => followLink(e, () => go("volunteerRoles"))} style={linkBtn}>Volunteer sign-up → Volunteer Roles</a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      <div style={{ marginTop: 14, padding: "10px 14px", ...paint(CARD_BG), border: "1px solid " + GOLD, borderRadius: 10, color: "#FFFFFF", fontSize: 14 }}>
        ✓ Events are posted after board review.
      </div>
      <div id="ebll-past-events" style={{ ...card, marginTop: 18, borderTop: "4px solid " + GOLD }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 19 }}>Past events</div>
          <SampleTag text="Placeholder" />
        </div>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, lineHeight: 1.5, marginTop: 6 }}>Past league events will be listed here after the board approves what to include.</div>
      </div>
    </div>
  );
}

function Calendar({ go }: { go: (t: TabId) => void }) {
  const narrow = useNarrow();
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const fields = ["Brewster", "Johnny Mac", "Kiwanis", "Superior"];
  const events: CalEvent[] = [
    { day: 0, field: 0, division: "Majors", kind: "Practice" },
    { day: 1, field: 1, division: "Minors", kind: "Practice" },
    { day: 1, field: 2, division: "Softball", kind: "Practice" },
    { day: 2, field: 0, division: "Majors", kind: "Game" },
    { day: 3, field: 3, division: "Minors", kind: "Practice" },
    { day: 4, field: 2, division: "Softball", kind: "Game" },
    { day: 5, field: 0, division: "Majors", kind: "Game" },
    { day: 5, field: 1, division: "Minors", kind: "Game" },
    { day: 6, field: 3, division: "Softball", kind: "Practice" },
  ];
  const th: CSSProperties = { background: NAVY, color: "#FFFFFF", padding: "10px 8px", fontSize: 14, textAlign: "center", borderBottom: `3px solid ${GOLD}` };
  const td: CSSProperties = { borderBottom: `1px solid ${LINE}`, borderRight: `1px solid ${LINE}`, padding: 6, verticalAlign: "top", height: 64, ...paint(PAGE_BG), color: "#FFFFFF" };
  return (
    <div>
      <Heading>Field Calendar</Heading>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <SampleTag text="Sample week — sample data" />
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 14 }}>Times and matchups left off on purpose; divisions shown are examples.</span>
      </div>
      {narrow && (
        <div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginBottom: 10 }}>Phone view: a day-by-day agenda of the same sample events. Times and live status are not in the mockup yet.</div>
          {days.map((d, di) => {
            const items = events.filter((e) => e.day === di);
            if (items.length === 0) return null;
            return (
              <section key={d} aria-label={d} style={{ marginBottom: 14 }}>
                <h3 className="ebll-gold" style={{ color: GOLD_BRIGHT, fontSize: 17, margin: "0 0 8px" }}>{["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][di]}</h3>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
                  {items.map((e) => (
                    <li key={e.division + e.kind + e.field} style={{ ...card, padding: "10px 12px", borderLeft: "5px solid " + (e.kind === "Game" ? NAVY2 : GOLD), display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 10, rowGap: 3, fontSize: 14 }}>
                      <span className="ebll-light" style={{ color: LIGHT }}>Time</span><span>TBD <SampleTag text="Sample" /></span>
                      <span className="ebll-light" style={{ color: LIGHT }}>Division</span><span style={{ fontWeight: 700 }}>{e.division}</span>
                      <span className="ebll-light" style={{ color: LIGHT }}>Event</span><span>{e.kind}</span>
                      <span className="ebll-light" style={{ color: LIGHT }}>Field</span><span>{fields[e.field]}</span>
                      <span className="ebll-light" style={{ color: LIGHT }}>Status</span><span>Sample only (no live status)</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
      {!narrow && <div style={{ overflowX: "auto", borderRadius: 12, border: `1px solid ${LINE}` }}>
        <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 620 }}>
          <thead>
            <tr>
              <th className="ebll-on-dark" style={{ ...th, width: 70 }}>Day</th>
              {fields.map((f) => (
                <th className="ebll-on-dark" key={f} style={th}>
                  {f}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((d, di) => (
              <tr key={d}>
                <td className="ebll-gold" style={{ ...td, ...paint(CARD_BG), color: GOLD_BRIGHT, fontWeight: 700, textAlign: "center", verticalAlign: "middle" }}>{d}</td>
                {fields.map((f, fi) => {
                  const ev = events.filter((e) => e.day === di && e.field === fi);
                  return (
                    <td key={f} style={td}>
                      {ev.map((e) => (
                        <div className={e.kind === "Game" ? "ebll-on-dark" : "ebll-on-gold"} key={e.division + e.kind} style={{ ...paint(e.kind === "Game" ? NAVY : GOLD_BRIGHT), color: e.kind === "Game" ? "#FFFFFF" : NAVY, border: `1px solid ${e.kind === "Game" ? NAVY : GOLD}`, borderRadius: 8, padding: "6px 8px", fontSize: 13 }}>
                          <div style={{ fontWeight: 700 }}>{e.division}</div>
                          <div style={{ fontSize: 12 }}>{e.kind} · sample</div>
                        </div>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 12, fontSize: 13, color: LIGHT }}>
        <span><span style={{ display: "inline-block", width: 12, height: 12, background: NAVY, borderRadius: 3, marginRight: 6, verticalAlign: "middle" }} />Game</span>
        <span><span style={{ display: "inline-block", width: 12, height: 12, ...paint(GOLD_BRIGHT), border: `1px solid ${GOLD}`, borderRadius: 3, marginRight: 6, verticalAlign: "middle" }} />Practice</span>
      </div>
      <div style={{ marginTop: 16, padding: "12px 16px", ...paint(CARD_BG), border: `1px solid ${GOLD}`, borderRadius: 10, color: "#FFFFFF", fontSize: 14, lineHeight: 1.5 }}>
        This calendar is fed automatically from the league's master schedule (Google Sheet). It can also be combined with the Sports Connect calendar feed for games entered there.
      </div>
      <div style={{ marginTop: 12, fontSize: 14 }}>
        <span className="ebll-light" style={{ color: LIGHT }}>League events like Opening Day, Picture Day, and the Holiday Parade: </span>
        <a className="ebll-gold" href={pageUrl("events")} onClick={e => followLink(e, () => go("events"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 }}>See Events →</a>
      </div>
    </div>
  );
}

const parentFaq = {
  register: { q: "How do I register my child, and what does it cost?", a: "Registration and payment are online through the league's Sports Connect site. The board hasn’t confirmed registration dates or fees yet.", lead: "Register:", links: [{ label: "Register on Sports Connect", url: SC_REGISTER_URL }] },
  age: { q: "What league age is my child, and which division will they play?", a: "Little League places each player by \"league age,\" worked out from birth year and month with an official chart or calculator. Use the calculator to check league age. The board hasn’t confirmed local division cutoffs yet.", links: pick("age", "calc", "baseball", "softball"), page: { label: "See our Divisions Guide", tab: "divisions" } },
  aid: { q: "Is financial help available?", a: "Cost should never be a barrier to a child playing Little League. If registration fees are a hardship for your family, please reach out to the board about grant opportunities. All requests are kept confidential.", page: { label: "See Financial Help", tab: "financial" } },
  bat: { q: "What bat can my child use?", a: "Bat rules depend on the division, and baseball and softball have different rules. Check Little League's bat pages before you buy a bat.", links: pick("batRules", "batInfo") },
  gear: { q: "What equipment do we need to buy or bring?", a: "Little League requires each league to supply team equipment such as bats, balls, catcher's gear, and batting helmets. What families should buy or bring is TBD by the board.", links: pick("equipment") },
  medical: { q: "Is there a medical release form?", a: "Little League has a one-page medical release that team managers carry with the roster. How EBLL collects it is TBD by the board.", links: pick("medPage", "medPdf") },
  conduct: { q: "Is there a code of conduct for parents?", a: "Little League has a Sport Parent Code of Conduct and a Parent and Volunteer Pledge. EBLL's own code of conduct is TBD by the board.", links: pick("parentCode", "pledge") },
  volunteer: { q: "How do I volunteer, and what are the background checks?", a: "Coaches, board members, umpires, and snack shack staff complete a volunteer application, a background check each year, and Abuse Awareness training. Whether EBLL requires parents to volunteer is TBD by the board.", links: pick("volunteer", "bgChecks"), page: { label: "See Volunteer Roles and requirements", tab: "volunteerRoles" } },
  injury: { q: "What if my child gets hurt?", a: "Tell the coach and the league right away. Little League has an accident notification form and a guide to filing an insurance claim. EBLL's contact for injuries is TBD by the board.", links: pick("accident", "claimHow"), page: { label: "See Safety", tab: "safety" } },
  stars: { q: "What are All-Stars and tournaments?", a: "All-Stars is Little League's International Tournament, which starts at the district level and can lead to the World Series. How EBLL picks teams and its All-Star dates are TBD by the board.", links: pick("tournament", "worldSeries"), page: { label: "See All-Stars", tab: "allstars" } },
  challenger: { q: "Does EBLL have a Challenger division?", a: "Challenger is Little League's adaptive division, built so players with disabilities can take part. Whether EBLL offers it is TBD by the board.", links: pick("challenger", "challengerFaq") },
  rain: { q: "How will I know if a game is rained out?", a: "Check Weather & Rainouts and the league Facebook page for updates. The board hasn’t finalized how families will be notified.", page: { label: "See Weather & Rainouts", tab: "weather" } },
} satisfies Record<string,FaqItem>;

function Parents({ go }: { go: (t: TabId) => void }) {
  const [open, setOpen] = useState<number | null>(0);
  const faqs: FaqItem[] = Object.values(parentFaq);
  const sectionGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14, marginBottom: 28 };
  return (
    <div>
      <Heading>Parents</Heading>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 28 }}>
        <div style={{ ...card, borderTop: "4px solid " + GOLD }}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 17 }}>EBLL divisions & age ranges</div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginTop: 6 }}>Which divisions EBLL runs and the age cutoffs for each.</div>
          <div style={{ marginTop: 10 }}><SampleTag text="TBD by board" /></div>
        </div>
        <div style={{ ...card, borderTop: "4px solid " + GOLD }}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 17 }}>Fees</div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginTop: 6 }}>Registration fees, sibling discounts, and financial help.</div>
          <div style={{ marginTop: 10 }}><SampleTag text="TBD by board" /></div>
          <a className="ebll-gold" href={pageUrl("financial")} onClick={e => followLink(e, () => go("financial"))} style={{ marginTop: 10, background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Financial help →</a>
        </div>
        <div style={{ ...card, borderTop: "4px solid " + GOLD }}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 17 }}>Registration</div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, margin: "6px 0 12px" }}>Sign up and pay on Sports Connect.</div>
          <Btn label="Register (Sports Connect)" href={SC_REGISTER_URL} kind="navy" />
        </div>
      </div>

      <h3 className="ebll-gold" style={{ color: GOLD_BRIGHT, fontSize: 20, margin: "0 0 4px" }}>Official Little League information</h3>
      <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginBottom: 12 }}>These links go to littleleague.org and open in a new tab. Registration itself stays on Sports Connect (see the Register button above).</div>
      <div style={sectionGrid}>
        <InfoSection
          title="League age & divisions"
          intro="Little League places each player in a division by &quot;league age,&quot; which comes from birth year and month. Use the calculator or the official age chart for the current season; we link it instead of copying it so it is always up to date."
          extra="EBLL's own division list and age cutoffs: TBD by board."
          items={pick("age", "calc", "baseball", "softball", "teeball", "coachpitch", "challenger")}
        />
        <InfoSection
          title="Bats"
          intro="Approved bats depend on the division, and baseball and softball have different rules. Check these pages before you buy a bat."
          items={pick("batRules", "batInfo", "batFaq")}
        />
        <InfoSection
          title="Medical release"
          intro="Little League has a one-page medical release form. Team managers carry one for each player along with the roster."
          extra="How EBLL collects the form: TBD by board."
          items={pick("medPage", "medPdf")}
        />
        <InfoSection
          title="Parent code of conduct & pledge"
          intro="Little League publishes a Sport Parent Code of Conduct and a Parent and Volunteer Pledge. Both ask families to support players, coaches, and umpires in a positive way."
          extra="EBLL's own code of conduct: TBD by board."
          items={pick("parentCode", "pledge", "parentCodeArticle")}
        />
      </div>

      <h3 tabIndex={-1} id="ebll-faq" className="ebll-gold" style={{ color: GOLD_BRIGHT, fontSize: 20, margin: "0 0 10px", scrollMarginTop: 16 }}>Parents FAQ</h3>
      <div style={{ border: "1px solid " + LINE, borderRadius: 12, overflow: "hidden" }}>
        {faqs.map((f, i) => (
          <div key={f.q} style={{ borderBottom: i < faqs.length - 1 ? "1px solid " + LINE : "none" }}>
            <button type="button" className={open === i ? "ebll-on-dark" : "ebll-gold"} onClick={() => setOpen(open === i ? null : i)} style={{ width: "100%", textAlign: "left", ...paint(open === i ? NAVY2 : CARD_BG), border: "none", padding: "14px 16px", cursor: "pointer", display: "flex", justifyContent: "space-between", gap: 12, color: "#FFFFFF", fontWeight: 700, fontSize: 16 }}>
              <span>{f.q}</span>
              <span className="ebll-gold" style={{ color: GOLD_BRIGHT, fontSize: 20, lineHeight: 1 }}>{open === i ? "\u2212" : "+"}</span>
            </button>
            {open === i && (
              <div className="ebll-on-dark ebll-light" style={{ padding: "0 16px 14px", ...paint(NAVY2), color: LIGHT, fontSize: 15, lineHeight: 1.5 }}>
                <div>{f.a}</div>
                {f.links && (
                  <div style={{ marginTop: 8 }}>
                    <span style={{ fontWeight: 700 }}>{f.lead ?? "Learn more at Little League:"}</span>
                    <ul style={{ margin: "4px 0 0", paddingLeft: 20, display: "grid", gap: 4 }}>
                      {f.links.map((l) => (
                        <li key={l.url}><ExtLink href={l.url}>{l.label}</ExtLink></li>
                      ))}
                    </ul>
                  </div>
                )}
                {f.page && (
                  <div style={{ marginTop: 8 }}>
                    <a className="ebll-gold" href={pageUrl(f.page ? f.page.tab : "home")} onClick={e => followLink(e, () => go(f.page ? f.page.tab : "home"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 15, cursor: "pointer", textDecoration: "underline", padding: 0 }}>{f.page.label} →</a>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", marginTop: 12 }}>
        <a className="ebll-gold" href={pageUrl("resources")} onClick={e => followLink(e, () => go("resources"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 15, cursor: "pointer", textDecoration: "underline", padding: 0 }}>See all Little League links on the Resources page →</a>
      </div>
      <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 10 }}>Rosters and team assignments stay in Sports Connect, where families log in to see their own team.</div>
    </div>
  );
}

type ParkingLot = { id: string; name: string; address: string; driving?: string; serves: string; href: string; x: number; y: number; side: "left" | "right" };

const PARKING_LOTS: ParkingLot[] = [
  { id: "back", name: "Back field parking", address: "1 Skylur's Path, East Bridgewater, MA 02333", driving: "Take Hobart St to Skylur's Path; the lot is at the end.", serves: "Fields 3 & 4 (Kiwanis and Superior)", href: "https://www.google.com/maps/dir/?api=1&destination=42.033252,-70.953438&travelmode=driving", x: 22.2, y: 42.5, side: "right" },
  { id: "church", name: "Church St parking", address: "72 Church St, East Bridgewater, MA 02333", serves: "Fields 1 & 2 (Brewster and Johnny Mac)", href: "https://www.google.com/maps/dir/?api=1&destination=72+Church+St%2C+East+Bridgewater%2C+MA+02333&travelmode=driving", x: 49.8, y: 69.6, side: "left" },
];

function ParkingPin({ lot, open, onToggle, onClose }: { lot: ParkingLot; open: boolean; onToggle: () => void; onClose: () => void }) {
  const popSide: CSSProperties = lot.side === "right" ? { left: "60%" } : { right: "60%" };
  return (
    <div style={{ position: "absolute", left: lot.x + "%", top: lot.y + "%", width: "clamp(24px, 4.2%, 40px)", aspectRatio: "3 / 4", transform: "translate(-50%, -100%)", zIndex: open ? 5 : 2 }}>
      <button
        type="button"
        aria-label={lot.name + ": show address and directions"}
        aria-expanded={open}
        onClick={onToggle}
        style={{ display: "block", width: "100%", height: "100%", padding: 0, border: "none", background: "transparent", cursor: "pointer", position: "relative", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.55))" }}
      >
        <svg viewBox="0 0 30 40" width="100%" height="100%" aria-hidden="true" style={{ display: "block" }}>
          <path d="M15 39 C15 39 28 23.5 28 14.5 A13 13 0 1 0 2 14.5 C2 23.5 15 39 15 39 Z" fill="#D62828" stroke="#F5BF36" strokeWidth="2.4" />
          <text x="15" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF" style={{ fill: "#FFFFFF" }}>P</text>
        </svg>
      </button>
      {open && (
        <div role="dialog" aria-label={lot.name} style={{ position: "absolute", bottom: "105%", ...popSide, width: 230, maxWidth: "70vw", ...paint(NAVY), color: "#FFFFFF", border: "2px solid " + GOLD_BRIGHT, borderRadius: 12, padding: "12px 14px", boxShadow: "0 6px 18px rgba(0,0,0,0.45)", textAlign: "left", lineHeight: 1.45 }}>
          <button type="button" aria-label="Close" onClick={onClose} style={{ position: "absolute", top: 4, right: 6, background: "transparent", border: "none", color: "#FFFFFF", fontSize: 18, cursor: "pointer", lineHeight: 1, padding: 4 }}>×</button>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 800, fontSize: 15, paddingRight: 18 }}>{lot.name}</div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 6 }}><b>Address:</b> {lot.address}</div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 4 }}><b>Serves:</b> {lot.serves}</div>
          {lot.driving && <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 4 }}><b>Driving:</b> {lot.driving}</div>}
          <a className="ebll-on-gold" href={lot.href} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 10, ...paint(GOLD_BRIGHT), color: NAVY, fontWeight: 700, fontSize: 13, borderRadius: 8, padding: "7px 12px", textDecoration: "none" }}>Get directions ↗</a>
        </div>
      )}
    </div>
  );
}

function Fields({ go }: { go: (t: TabId) => void }) {
  const {rows: fieldRows,stamp} = usePreviewFields();
  const [openLot, setOpenLot] = useState<string | null>(null);
  const churchDir = "https://www.google.com/maps/dir/?api=1&destination=72+Church+St%2C+East+Bridgewater%2C+MA+02333&travelmode=driving";
  const backDir = "https://www.google.com/maps/dir/?api=1&destination=42.033252,-70.953438&travelmode=driving";
  const churchAddr = "72 Church St, East Bridgewater, MA 02333";
  const backAddr = "1 Skylur's Path, East Bridgewater, MA 02333";
  const fields = [
    { title: "Field 1 · Brewster", address: churchAddr, parking: "Church St lot.", href: churchDir },
    { title: "Field 2 · Johnny Mac", address: churchAddr, parking: "Church St lot.", href: churchDir },
    { title: "Field 3 · Kiwanis", address: backAddr, parking: "Back field lot at the end of Skylur's Path, off Hobart St and Maple Ave.", href: backDir },
    { title: "Field 4 · Superior", address: backAddr, parking: "Back field lot at the end of Skylur's Path, off Hobart St and Maple Ave.", href: backDir },
  ];
  const row: CSSProperties = { display: "flex", gap: 8, fontSize: 14, marginTop: 8, lineHeight: 1.45 };
  return (
    <div>
      <Heading>Fields</Heading>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <SampleTag text="Draft: confirm with the Field Manager" />
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 14 }}>Each field gets its address, parking notes, and a one-tap directions link.</span>
      </div>
      <div style={{ ...card, padding: "10px 14px", marginBottom: 14, borderLeft: "5px solid " + GOLD_BRIGHT, display: "grid", gap: 4 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, fontSize: 14 }}>
          <span className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 800 }}>Field status</span>
          <span aria-hidden="true">·</span>
          <SampleTag text="SAMPLE DATA" />
          <span aria-hidden="true">·</span>
          <span className="ebll-light" style={{ color: LIGHT }}>{stamp}</span>
        </div>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <span>An open field does not guarantee a game is on.</span>
          <a className="ebll-gold" href={pageUrl("weather")} onClick={e => followLink(e, () => go("weather"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 13, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Rainout & lightning policy →</a>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        {fields.map((f) => (
          <div key={f.title} style={{ ...card, borderTop: `4px solid ${GOLD}`, display: "flex", flexDirection: "column" }}>
            <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 800, fontSize: 20 }}>{f.title}</div>
            {(() => {
              const st: FieldState = fieldRows.find((s) => s.name === f.title)?.state ?? "Awaiting update";
              const dot: Record<FieldState, string> = { "Delayed": "#F2C14E", "Open": "#2ECC71", "Closed": "#E74C3C", "Pending inspection": "#F2C14E", "Awaiting update": "#9AA3B2" };
              return (
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 8, padding: "6px 10px", ...paint(SAGE), border: "1px solid #CFE3CD", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>
                  <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: "50%", background: dot[st], border: "1px solid rgba(16,35,68,0.35)", display: "inline-block", flex: "0 0 auto" }} />
                  <span>Status: {st}</span>
                  <SampleTag text="Sample" />
                </div>
              );
            })()}
            <div className="ebll-light" style={row}><span>📍</span><span><b>Address:</b> {f.address}</span></div>
            <div className="ebll-light" style={row}><span>🅿️</span><span><b>Parking:</b> {f.parking}</span></div>
            <div style={{ marginTop: "auto", paddingTop: 14 }}>
              <a className="ebll-on-gold" href={f.href} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", ...paint(GOLD_BRIGHT), color: NAVY, fontWeight: 700, borderRadius: 8, padding: "8px 14px", fontSize: 14, textDecoration: "none" }}>Get directions ↗</a>
            </div>
          </div>
        ))}
      </div>
      <div style={{ ...card, marginTop: 14, borderLeft: "4px solid " + GOLD, display: "flex", gap: 12, alignItems: "flex-start" }}>
        <span style={{ fontSize: 22, lineHeight: 1.3 }}>🚻</span>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, lineHeight: 1.5 }}>
          <b className="ebll-gold" style={{ color: GOLD_BRIGHT }}>Snack Shack &amp; Restrooms:</b> in the Snack Shack building between Field 1 (Brewster) and Church St, closest to the Church St lot. From Fields 3 and 4, walk over via the path past the courts.
        </div>
      </div>
      <div style={{ ...card, marginTop: 14, borderLeft: "4px solid " + GOLD, display: "flex", gap: 12, alignItems: "flex-start" }}>
        <span style={{ fontSize: 22, lineHeight: 1.3 }}>⚾</span>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, lineHeight: 1.5 }}>
          <b className="ebll-gold" style={{ color: GOLD_BRIGHT }}>Batting Cages:</b> between Field 1 (Brewster) and Field 2 (Johnny Mac), along the path toward the back fields.
        </div>
      </div>
      <div style={{ marginTop: 16, padding: "12px 16px", ...paint(CARD_BG), border: `1px solid ${GOLD}`, borderRadius: 10, color: "#FFFFFF", fontSize: 14, lineHeight: 1.5 }}>
        Tap Get directions to open Google Maps. Field map with parking pins below.
      </div>
<div style={{ marginTop: 28 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 12 }}>
          <h3 className="ebll-gold" style={{ color: GOLD_BRIGHT, fontSize: 22, margin: 0 }}>Field map</h3>
          <SampleTag text="Draft: confirm with the Field Manager" />
        </div>
        <div style={{ position: "relative", borderRadius: 14, border: "1px solid " + GOLD }}>
          <div style={{ borderRadius: 14, overflow: "hidden" }}>
          <Image src="/images/fields-map-illustrated-v3.jpg" alt="Illustrated map of the East Bridgewater Little League fields: Field 1 Brewster, Field 2 Johnny Mac, Field 3 Kiwanis, and Field 4 Superior, with the Snack Shack, Church St parking, back field parking off Skylur's Path, Church St, and Hobart St" ratio="1152/864" width="100%" fit="contain" />
          </div>
          {PARKING_LOTS.map((lot) => (
            <ParkingPin key={lot.id} lot={lot} open={openLot === lot.id} onToggle={() => setOpenLot(openLot === lot.id ? null : lot.id)} onClose={() => setOpenLot(null)} />
          ))}
        </div>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 8 }}>Tap a red P pin on a parking lot to see its address and directions.</div>
        <div style={{ ...card, marginTop: 12 }}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 800, fontSize: 16, marginBottom: 8 }}>Map in text</div>
          <ul className="ebll-light" style={{ margin: 0, paddingLeft: 20, color: LIGHT, fontSize: 14, lineHeight: 1.6 }}>
            <li>Field 1, Brewster: Church St lot (72 Church St).</li>
            <li>Field 2, Johnny Mac: Church St lot (72 Church St).</li>
            <li>Field 3, Kiwanis: back field lot (1 Skylur's Path, off Hobart St and Maple Ave).</li>
            <li>Field 4, Superior: back field lot (1 Skylur's Path, off Hobart St and Maple Ave).</li>
            <li>Church St lot: serves Fields 1 and 2.</li>
            <li>Back field lot at the end of Skylur's Path: serves Fields 3 and 4.</li>
            <li>Snack Shack &amp; Restrooms: in the Snack Shack building between Field 1 (Brewster) and Church St, closest to the Church St lot.</li>
            <li>Batting Cages: between Field 1 (Brewster) and Field 2 (Johnny Mac), along the path toward the back fields.</li>
          </ul>
        </div>
        <div style={{ ...card, marginTop: 12 }}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 800, fontSize: 16, marginBottom: 8 }}>Legend</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 6, fontSize: 14 }}>
            <div className="ebll-light" style={{ color: LIGHT }}>Field 1: Brewster</div>
            <div className="ebll-light" style={{ color: LIGHT }}>Field 2: Johnny Mac</div>
            <div className="ebll-light" style={{ color: LIGHT }}>Field 3: Kiwanis</div>
            <div className="ebll-light" style={{ color: LIGHT }}>Field 4: Superior</div>
            <div className="ebll-light" style={{ color: LIGHT }}>Snack Shack &amp; Restrooms</div>
            <div className="ebll-light" style={{ color: LIGHT }}>Batting Cages</div>
          </div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginTop: 12, lineHeight: 1.5 }}>Church St parking, 72 Church St, East Bridgewater, MA 02333, serves Fields 1 and 2 (Brewster and Johnny Mac). Back-field parking off Skylur's Path / Hobart St, 1 Skylur's Path, East Bridgewater, MA 02333, serves Fields 3 and 4 (Kiwanis and Superior).</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
            <Btn label="Church St parking" href="https://www.google.com/maps/dir/?api=1&destination=72+Church+St%2C+East+Bridgewater%2C+MA+02333&travelmode=driving" />
            <Btn label="Back field parking (Skylur's Path)" href="https://www.google.com/maps/dir/?api=1&destination=42.033252,-70.953438&travelmode=driving" />
          </div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 10 }}>Church St parking is at 72 Church St, East Bridgewater, MA 02333. Back field parking is listed by Google Maps as 1 Skylur's Path, East Bridgewater, MA 02333.</div>
        </div>
      </div>
    </div>
  );
}

function CoachTrainingSection({ go }: { go: (t: TabId) => void }) {
  const rows: { name: string; d: string; link?: LLItem; more?: LLItem[]; page?: string }[] = [
    { name: "Abuse Awareness training", d: "Little League's Abuse Awareness course. Little League says it is \"required to be completed by all volunteers each year.\"", link: LL.abuseCourse },
    { name: "Background checks (JDP)", d: "Little League's volunteer background check information. Little League says it \"requires all leagues and districts in the United States to conduct an annual background check,\" and checks must be completed through J.D. Palatine (JDP).", link: LL.bgChecks, more: [LL.jdp] },
    { name: "Concussion training (CDC HEADS UP)", d: "CDC's free online concussion training for youth sports coaches. Little League recommends the free CDC HEADS UP materials and requires leagues to comply with all applicable concussion laws.", link: { label: "CDC HEADS UP to Youth Sports Coaches: Online Concussion Training", url: "https://www.cdc.gov/heads-up/training/youth-sports.html" }, more: [LL.concussions] },
    { name: "Diamond Leader coach training", d: "Little League's free Diamond Leader Training Program for coaches. Little League lists it as required for Tournament Managers and Coaches.", link: LL.diamond, more: [LL.training] },
    { name: "Little League Rulebook app", d: "The official Little League rulebook app, free to download and approved for use in the dugout.", link: LL.rulebookApp },
    { name: "EBLL Code of Conduct", d: "East Bridgewater Little League's Code of Conduct, on this site.", page: "EBLL Code of Conduct page" },
  ];
  return (
    <div style={{ ...card, marginTop: 18, borderTop: "4px solid " + GOLD }}>
      <h2 style={{ margin: 0, fontSize: 22 }}>Training and code of conduct</h2>
      <p style={{ fontSize: 15, lineHeight: 1.5, margin: "6px 0 0" }}>Check with the EBLL Safety Officer for this season’s training requirements and deadlines.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 12, marginTop: 12 }}>
        {rows.map((r) => (
          <div key={r.name} style={{ ...paint(PAGE_BG), border: "1px solid " + GOLD, borderRadius: 10, padding: "12px 14px" }}>
            <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 16 }}>{r.name}</div>
            <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, lineHeight: 1.45, marginTop: 4 }}>{r.d}</div>
            <div style={{ marginTop: 8, fontSize: 14, display: "flex", flexWrap: "wrap", gap: 12 }}>
              {r.link && <ExtLink href={r.link.url}>{r.link.label}</ExtLink>}
              {r.more && r.more.map((m) => <ExtLink key={m.url} href={m.url}>{m.label}</ExtLink>)}
              {r.page && (
                <a className="ebll-gold" href={pageUrl("conduct")} onClick={e => followLink(e, () => go("conduct"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 }}>{r.page} →</a>
              )}
            </div>
          </div>
        ))}
      </div>
      <h2 style={{ margin: "24px 0 0", fontSize: 22 }}>Little League rules and pitching resources</h2>
      <LinkList items={pick("ruleChanges", "pitchRules", "pitchSmart")} />
      <div style={{ marginTop: 8 }}>
        <a className="ebll-gold" href={pageUrl("resources")} onClick={e => followLink(e, () => go("resources"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Browse all league resources →</a>
      </div>
    </div>
  );
}

function Coaches({ go }: { go: (t: TabId) => void }) {
  const links: [TabId, string][] = [
    ["fields", "Field directions"],
    ["weather", "Weather and rainouts"],
    ["safety", "Player safety"],
    ["contact", "Contact the league"],
  ];
  return (
    <div>
      <Heading>Coaches' Corner</Heading>
      <nav aria-label="Game day resources" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {links.map(([page, label]) => (
          <a key={page} className="ebll-on-gold ebll-btn" href={pageUrl(page)}
            onClick={e => followLink(e, () => go(page))}
            style={{ ...paint(GOLD), color: NAVY, borderRadius: 8, padding: "12px 16px", fontSize: 15, fontWeight: 700, textDecoration: "none" }}>
            {label}
          </a>
        ))}
      </nav>
      <CoachTrainingSection go={go} />
    </div>
  );
}

function Safety({ go }: { go: (t: TabId) => void }) {
  const grid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14, marginBottom: 20 };
  return (
    <div>
      <Heading>Safety</Heading>
      <div className="ebll-on-dark" style={{ ...card, background: NAVY, color: "#FFFFFF", borderBottom: "5px solid " + GOLD, marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 17 }}>EBLL follows Little League's Child Protection Program.</div>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, lineHeight: 1.5, marginTop: 6 }}>EBLL-specific safety contacts: TBD by board. Until then, use the league email on the Contact page.</div>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, lineHeight: 1.5, marginTop: 6 }}>Safety Officer: the league's safety officer role is listed on the <TextBtn label="Board page →" onClick={() => go("board")} /> Contact details are not posted here.</div>
      </div>
      <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginBottom: 14 }}>The links below go to littleleague.org and open in a new tab.</div>
      <div style={grid}>
        <InfoSection
          title="Child Protection Program"
          intro="Little League's program covers background checks, training, reporting, and the expectation that adults are never alone with a child out of view of others."
          items={pick("cpp", "cppFaq", "reporting", "safesport")}
        />
        <InfoSection
          title="Abuse awareness resources for families"
          intro="Little League's Abuse Awareness course is free online, and all volunteers are required to complete it each year."
          items={pick("abuseCourse", "abuseFaq")}
        />
        <InfoSection
          title="Little League Safe"
          intro="Little League Safe gathers safety guidance and training for leagues, including first aid, weather, and facility checks."
          extra="EBLL's own safety plan: TBD by board."
          items={pick("safe", "safeToPlay", "firstAidCourse")}
        />
        <InfoSection
          title="Concussions"
          intro="Little League asks every league to follow the concussion laws that apply to it and shares free training from the CDC."
          items={pick("concussions")}
        />
        <InfoSection
          title="Injury & accident forms"
          intro="The incident/injury report is for league records. The accident notification form starts an insurance claim for an injured player."
          extra="Who at EBLL to give these forms to: TBD by board."
          items={pick("incident", "accident", "claimHow")}
        />
        <div style={{ ...card, borderTop: "4px solid " + GOLD }}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 19 }}>Weather & lightning</div>
          <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, lineHeight: 1.5, margin: "6px 0 10px" }}>Rainout and lightning information is on our Weather & Rainouts page.</div>
          <TextBtn label="See Weather & Rainouts →" onClick={() => go("weather")} />
          <LinkList items={pick("lightning")} />
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
        <a className="ebll-gold" href={pageUrl("resources")} onClick={e => followLink(e, () => go("resources"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 15, cursor: "pointer", textDecoration: "underline", padding: 0 }}>See all Little League links on the Resources page →</a>
        <TextBtn label="Volunteer requirements →" onClick={() => go("volunteerRoles")} />
      </div>
    </div>
  );
}

function Resources({ go }: { go: (t: TabId) => void }) {
  const groups: { title: string; items: LLItem[] }[] = [
    { title: "Parents & players", items: pick("age", "calc", "baseball", "softball", "teeball", "coachpitch", "challenger", "challengerFaq", "batRules", "batInfo", "batFaq", "equipment", "medPage", "medPdf", "parentCode", "pledge", "parentsHub", "draft", "tryouts") },
    { title: "Coaches", items: pick("coachesHub", "playingRules", "rulebookApp", "rulesRegs", "ruleChanges", "pitchRules", "pitchSmart", "pitchLog", "pitchElig", "decert", "training", "university", "diamond", "safetyCourse", "firstAidCourse", "firstAidKit", "umpires", "forms") },
    { title: "Volunteers & child protection", items: pick("volunteer", "volOpps", "volApp", "volProcess", "bgChecks", "jdp", "jdpFaq", "jdpVol", "stateBg", "abuseCourse", "abuseWho", "abuseFaq", "cpp", "cppFaq", "reporting", "safesport") },
    { title: "Safety & insurance", items: pick("safetyHub", "safe", "safeToPlay", "concussions", "lightning", "incident", "accident", "claimHow", "insurance") },
    { title: "Tournaments & World Series", items: pick("tournament", "tournamentRes", "worldSeries", "llbws", "llsws") },
    { title: "About Little League", items: pick("about", "whyPlay", "mission") },
  ];
  return (
    <div>
      <Heading>Resources</Heading>
      <p className="ebll-light" style={{ color: LIGHT, fontSize: 15, lineHeight: 1.6, marginTop: 0 }}>
        Official pages from Little League International (littleleague.org), grouped by who they help. Links open in a new tab. Registration and payments stay on Sports Connect.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 16 }}>
        <SampleTag text="Links checked Dec 2026" />
        <Btn label="Register (Sports Connect)" href={SC_REGISTER_URL} kind="navy" />
        <a className="ebll-gold" href={pageUrl("parents")} onClick={e => followLink(e, () => go("parents"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Back to Parents & FAQ</a>
        <a className="ebll-gold" href={pageUrl("safety")} onClick={e => followLink(e, () => go("safety"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Safety</a>
        <a className="ebll-gold" href={pageUrl("volunteerRoles")} onClick={e => followLink(e, () => go("volunteerRoles"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 14, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Volunteer Roles</a>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14, alignItems: "start" }}>
        {groups.map((g) => (
          <div key={g.title} style={{ ...card, borderTop: "4px solid " + GOLD }}>
            <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 19 }}>{g.title}</div>
            <LinkList items={g.items} />
          </div>
        ))}
      </div>
      <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 14 }}>These pages belong to Little League International and can change. If a link stops working, tell the league through the Contact page.</div>
    </div>
  );
}

function Board() {
  const roles: { r: string; n: string }[] = [
    { r: "President", n: "Dan Quinn" },
    { r: "Vice President of Baseball", n: "John Sullivan" },
    { r: "Vice President of Softball", n: "Bobby McMillan" },
    { r: "Safety Officer", n: "Keith Ryan" },
    { r: "Player Agent / League Administrator", n: "Katie Holbrook" },
    { r: "Field Manager", n: "Jay Healy" },
    { r: "Equipment Managers", n: "Rick Abbadessa & Paul Baker" },
    { r: "Fundraising / Sponsorship", n: "Vacant" },
    { r: "Treasurer / Webmaster", n: "Bryan Dennis" },
    { r: "Secretary", n: "Denielle Johnston" },
    { r: "Concessions Managers", n: "Kelly Sampson & Jess Yerkes" },
  ];
  return (
    <div>
      <Heading>About / Board</Heading>
      <p className="ebll-light" style={{ color: LIGHT, fontSize: 15, lineHeight: 1.6, marginTop: 0 }}>
        East Bridgewater Little League is a volunteer-run youth baseball and softball league in East Bridgewater, MA.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <SampleTag text="Draft — awaiting board validation" />
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 13 }}>Draft board roster. Names appear on the live site only after the board validates the list and members approve being listed.</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
        {roles.map((x) => (
          <div key={x.r} style={{ ...card, textAlign: "center" }}>
            <div className="ebll-on-dark ebll-gold" style={{ width: 56, height: 56, borderRadius: 999, background: NAVY, color: GOLD_BRIGHT, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", fontSize: 20, border: `3px solid ${GOLD}` }}>
              {x.n === "Vacant" ? "—" : x.n.split(" & ").map((p) => p.trim().split(" ").map((w) => w[0]).join("")).join(" · ")}
            </div>
            <div style={{ color: "#FFFFFF", fontWeight: 700, fontSize: 18 }}>{x.n}</div>
            <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 600, fontSize: 14, marginTop: 4 }}>{x.r}</div>
          </div>
        ))}
      </div>
      <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 12 }}>To reach a board member, use the league email on the Contact page.</div>
    </div>
  );
}

function Sponsors() {
  const featured = SPONSOR_LOGOS;
  const all = SPONSORS_ALL;
  const tile: CSSProperties = { ...card, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 110, padding: 14, textDecoration: "none", borderTop: `4px solid ${GOLD}` };
  return (
    <div>
      <Heading>Sponsors</Heading>
      <p className="ebll-light" style={{ color: LIGHT, fontSize: 16, lineHeight: 1.6, marginTop: 0 }}>
        Thank you to our sponsors! The generous support of local businesses and community organizations helps keep Little League affordable and fun for the kids of East Bridgewater. Please show them your support.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <SampleTag text="List pending board confirmation" />
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 13 }}>Carried over from the current league website; the board will confirm which sponsors are current.</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 14, marginBottom: 30 }}>
        {featured.map((s) => (
          <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} style={tile}>
            {s.logo ? (
              <Image src={s.logo} alt={s.name + " logo"} width="100%" ratio="125/80" fit="contain" />
            ) : (
              <div style={{ textAlign: "center" }}>
                <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 800, fontSize: 20, lineHeight: 1.2 }}>Allegiance Plumbing</div>
                <div className="ebll-light" style={{ color: LIGHT, fontSize: 13, marginTop: 2, letterSpacing: 1, textTransform: "uppercase" }}>and Heating</div>
              </div>
            )}
          </a>
        ))}
      </div>

      <h3 className="ebll-gold" style={{ color: GOLD_BRIGHT, fontSize: 20, margin: "0 0 10px" }}>All of our sponsors</h3>
      <div style={{ ...card, marginBottom: 30 }}>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, columns: "240px 3", columnGap: 24 }}>
          {all.map((s) => (
            <li key={s.name} style={{ breakInside: "avoid", padding: "5px 0" }}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "#FFFFFF", fontSize: 15, textDecoration: "underline", textDecorationColor: GOLD }}>
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="ebll-on-dark" style={{ ...card, background: NAVY, color: "#FFFFFF", borderBottom: `5px solid ${GOLD}` }}>
        <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 800, fontSize: 22 }}>Become a sponsor</div>
        <p className="ebll-light" style={{ color: LIGHT, fontSize: 15, lineHeight: 1.6, margin: "8px 0 14px" }}>
          Want your business or organization to support East Bridgewater Little League? Sponsoring the league puts your name in front of local families and helps our players take the field. Contact the league to learn how to become a sponsor.
        </p>
        <a className="ebll-on-gold" href="mailto:Eblittleleague23@gmail.com" style={{ display: "inline-block", ...paint(GOLD_BRIGHT), color: NAVY, fontWeight: 700, borderRadius: 8, padding: "10px 16px", textDecoration: "none", fontSize: 15 }}>
          Email Eblittleleague23@gmail.com
        </a>
      </div>
    </div>
  );
}

function ComingSoon({ title, tag = "Coming soon", children }: { title: string; tag?: string; children: ReactNode }) {
  return (
    <div style={{ ...card, borderTop: "4px solid " + GOLD, maxWidth: 760 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 19 }}>{title}</div>
        <SampleTag text={tag} />
      </div>
      <div className="ebll-light" style={{ color: LIGHT, fontSize: 15, lineHeight: 1.55, marginTop: 8 }}>{children}</div>
    </div>
  );
}

function TextBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="ebll-gold" type="button" onClick={onClick} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 15, cursor: "pointer", textDecoration: "underline", padding: 0 }}>{label}</button>
  );
}

function Apparel() {
  return (
    <div>
      <Heading>League Store</Heading>
      <ComingSoon title="League Store (name TBD), coming soon">
        Apparel and merchandise will be added after board approval.
      </ComingSoon>
    </div>
  );
}

function Weather({ go }: { go: (t: TabId) => void }) {
  return (
    <div>
      <Heading>Weather & Rainouts</Heading>
      <div style={{ ...card, borderLeft: "6px solid " + GOLD_BRIGHT, marginBottom: 18 }}>
        <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 18 }}>Forecast</div>
        <div style={{ marginTop: 8, fontSize: 15 }}><ExtLink href={NWS_URL}>East Bridgewater, MA forecast (National Weather Service)</ExtLink></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, marginBottom: 18 }}>
        <ComingSoon title="How rainout calls are made" tag="TBD by board">Who decides, and by what time, is TBD by the board.</ComingSoon>
        <ComingSoon title="How families are notified" tag="TBD">Planned: updates posted on this website and on our Facebook page. Final process TBD by the board.</ComingSoon>
        <ComingSoon title="Lightning policy" tag="TBD by board">EBLL's lightning policy is TBD by the board.</ComingSoon>
      </div>
      <div style={{ ...card, borderTop: "4px solid " + GOLD }}>
        <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 18 }}>Little League safety guidance</div>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginTop: 6 }}>General guidance from littleleague.org. EBLL's own policy will be posted above once the board sets it.</div>
        <LinkList items={[LL.lightning, { label: "Staying Safer in Unsafe Weather", url: LLB + "/university/articles/staying-safer-in-unsafe-weather/" }]} />
      </div>
      <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <FacebookIcon size={26} />
        <TextBtn label="Back to Home" onClick={() => go("home")} />
      </div>
    </div>
  );
}

function Divisions() {
  const rows: { name: string; note: string; link?: LLItem; local?: boolean }[] = [
    { name: "Tee Ball", note: "Little League division.", link: LL.teeball },
    { name: "Farm", note: "EBLL local division, details TBD.", local: true },
    { name: "Minor League (baseball)", note: "Little League division.", link: LL.baseball },
    { name: "Major Division (baseball)", note: "Little League division.", link: LL.baseball },
    { name: "Softball divisions", note: "Little League divisions.", link: LL.softball },
    { name: "Challenger", note: "Little League adaptive division.", link: LL.challenger },
  ];
  return (
    <div>
      <Heading>Divisions Guide</Heading>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <SampleTag text="TBD by board" />
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 15 }}>Divisions are being confirmed with the league. This list shows divisions EBLL may offer.</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        {rows.map((r) => (
          <div key={r.name} style={{ ...card, borderTop: "4px solid " + GOLD }}>
            <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 18 }}>{r.name}</div>
            <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginTop: 6 }}>{r.note}</div>
            {r.local && <div style={{ marginTop: 8 }}><SampleTag text="EBLL local · TBD" /></div>}
            {r.link && <div style={{ marginTop: 8, fontSize: 14 }}><ExtLink href={r.link.url}>{r.link.label}</ExtLink></div>}
          </div>
        ))}
      </div>
      <div style={{ ...card, marginTop: 16, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
        <div style={{ flex: "1 1 260px" }}><div className="ebll-light" style={{ color: LIGHT, fontSize: 15 }}>Registration details and fees are listed in Sports Connect.</div><SCNote /></div>
        <Btn label="Register (Sports Connect)" href={SC_REGISTER_URL} kind="navy" />
      </div>
    </div>
  );
}

const COC_FAMILY: { i: string; c: string[] }[] = [
  { i: "Use of alcohol or other illegal substances within the complex during games, practices or league events where players are present", c: ["1st - Ejection from game surroundings", "2nd – Ejection from the game surroundings for the remainder of the season"] },
  { i: "Interference with the conduct of the game resulting in stoppage of play", c: ["1st - Ejection from game surroundings", "2nd – Ejection from the game surroundings for the remainder of the season"] },
  { i: "Foul or abusive language directed toward a player, coach, umpire, official or spectator", c: ["1st - Ejection from game surroundings", "2nd – Ejection from the game surroundings for the remainder of the season"] },
  { i: "Threatening gesture and/or language directed toward a player, coach, umpire, official or spectator", c: ["1st - Ejection from game surroundings", "2nd – Ejection from the game surroundings for the remainder of the season"] },
  { i: "Striking or bodily assault of any player, coach, umpire, official or spectator by a parent/guardian", c: ["1st – Ejection from the game and / or surroundings for the remainder of the season, and notification to police department"] },
  { i: "Striking or bodily assault of any player, coach, umpire, official or spectator by a spectator", c: ["1st – Ejection from the game and / or surroundings for the remainder of the season, and notification to police department"] },
  { i: "Ejection from game or practice for any reason", c: ["1st – Ejection from the game surroundings", "2nd– Ejection from game surroundings (length of time to be determined by Discipline Committee)", "3rd – Ejection from game surroundings (length of time to be determined by Discipline Committee)"] },
];
const COC_TEAM: { i: string; c: string[] }[] = [
  { i: "Use of alcohol or other illegal substances within the complex during games, practices or league events where players are present", c: ["1st – 2 game suspension", "2nd – Full season suspension"] },
  { i: "Knowingly allowing a player to play while having a serious injury or creating unsafe play conditions", c: ["Suspension for the remainder of the season"] },
  { i: "Foul or abusive language directed toward a player, coach, umpire, official or spectator", c: ["1st - Ejection from the game or practice and 1 game suspension", "2nd – Ejection from the game or practice and 3 game suspension", "3rd – Ejection from the game or practice and suspension for the remainder of the season"] },
  { i: "Threatening gesture and/or language directed toward a player, coach, umpire or league official or spectator", c: ["1st - Ejection from the game or practice and 2 game suspension", "2nd – Ejection from the game or practice and 5 game suspension", "3rd – Ejection from the game or practice and suspension for the remainder of the season"] },
  { i: "Allowing/encouraging foul or abusive language directed toward a player, coach, umpire, official or spectator", c: ["1st - Ejection from the game or practice and 2 game suspension", "2nd – Ejection from the game or practice and 5 game suspension", "3rd – Ejection from the game or practice and suspension for the remainder of the season"] },
  { i: "Striking or bodily assault of any player, coach, umpire, official or spectator", c: ["1st offense: Player – Ejection from the game and 2 game suspension", "Coach – Ejection from the game or surroundings and 1 year suspension, and notification to police department", "Umpire/Official – 1 year suspension, and notification to police department"] },
  { i: "Ejection from game or practice for any reason other than stated here", c: ["1st - Ejection from the game or practice", "2nd – Ejection from the game or practice (length of time to be determined by Discipline Committee)", "3rd – Ejection from the game or practice (length of time to be determined by Discipline Committee)"] },
];

function CocTable({ title, rows }: { title: string; rows: { i: string; c: string[] }[] }) {
  return (
    <div style={{ ...card, borderTop: "4px solid " + GOLD, marginTop: 16 }}>
      <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 18 }}>{title}</div>
      <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
        {rows.map((r) => (
          <div key={r.i} style={{ borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.4 }}>{r.i}</div>
            <ul className="ebll-light" style={{ margin: "6px 0 0", paddingLeft: 20, color: LIGHT, fontSize: 14, lineHeight: 1.45 }}>
              {r.c.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Conduct() {
  return (
    <div>
      <Heading>Code of Conduct</Heading>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <SampleTag text="Posted version · under review by the board" />
        <span className="ebll-light" style={{ color: LIGHT, fontSize: 14 }}>This is the Code of Conduct currently posted on the league's Sports Connect site. The board is checking whether it is still current.</span>
      </div>
      <div style={{ ...card, borderTop: "4px solid " + GOLD }}>
        <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 19 }}>East Bridgewater Little League Board of Directors: Zero Tolerance Policy and Sanctions</div>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 15, lineHeight: 1.6, marginTop: 8 }}>
          <p style={{ margin: "0 0 10px" }}>Summary: EBLL is a program of service to the youth, and its mission is to help the youth of our community become better individuals and develop their baseball or softball skills. To keep all events safe and enjoyable, the Board of Directors has adopted a policy of "zero tolerance" regarding abusive, rude or unsportsmanlike conduct by any player, coach, official or spectator.</p>
          <p style={{ margin: "0 0 6px" }}>In the policy's words, zero tolerance covers, but is not limited to:</p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Unsolicited physical contact which would constitute assault under state law.</li>
            <li>Profanity or verbal abuse directed towards any coach, player, umpire, official, spectator or any other participant.</li>
            <li>Ejection from a game or surroundings for any other reason not consistent with the values of the East Bridgewater Little League.</li>
            <li>Behavior or conduct that has the purpose or effect of creating an intimidating, hostile, or offensive environment for an individual or group, including but not limited to, race, ethnicity and sexual orientation.</li>
          </ul>
          <p style={{ margin: "10px 0 0" }}>The policy applies to any practice or game (regular season, post season or all-star game) where a player, coach or spectator is ejected or asked to vacate the premises by an umpire or official of EBLL. The consequences below are "not all-inclusive"; for actions not described, the Board uses them as a guide.</p>
        </div>
      </div>
      <CocTable title="Parents/guardians and spectators: infractions and consequences" rows={COC_FAMILY} />
      <CocTable title="Players, coaches, umpires and officials: infractions and consequences" rows={COC_TEAM} />
      <div style={{ ...card, marginTop: 16 }}>
        <div style={{ fontSize: 15, display: "grid", gap: 8 }}>
          <div><ExtLink href={COC_PDF}>Original Code of Conduct (PDF, current league site)</ExtLink></div>
          <div><ExtLink href={LL.parentCode.url}>Little League's Sport Parent Code of Conduct (PDF)</ExtLink></div>
        </div>
      </div>
    </div>
  );
}

function Financial({ go }: { go: (t: TabId) => void }) {
  return (
    <div>
      <Heading>Financial Help</Heading>
      <div style={{ ...card, borderLeft: "6px solid " + GOLD_BRIGHT, maxWidth: 760 }}>
        <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.5 }}>Cost should never be a barrier to a child playing Little League.</div>
        <div className="ebll-light" style={{ color: LIGHT, fontSize: 16, lineHeight: 1.6, marginTop: 8 }}>If registration fees are a hardship for your family, please reach out to the board about grant opportunities. All requests are kept confidential.</div>
        <div style={{ marginTop: 14 }}><Btn label="Contact the league" onClick={() => go("contact")} kind="gold" /></div>
      </div>
    </div>
  );
}

function Bylaws() {
  return (
    <div>
      <Heading>Bylaws</Heading>
      <ComingSoon title="Bylaws coming soon">The league's bylaws will be posted here.</ComingSoon>
    </div>
  );
}

function BecomeSponsor({ go }: { go: (t: TabId) => void }) {
  return (
    <div>
      <Heading>Become a Sponsor</Heading>
      <ComingSoon title="Sponsorship levels and sponsor form">
        Sponsorship levels and an online sponsor form are coming soon. For now, please contact the league if your business would like to sponsor EBLL.
        <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 16 }}>
          <TextBtn label="Contact the league →" onClick={() => go("contact")} />
          <TextBtn label="See our current sponsors →" onClick={() => go("sponsors")} />
        </div>
      </ComingSoon>
    </div>
  );
}

function Donate({ go }: { go: (t: TabId) => void }) {
  return (
    <div>
      <Heading>Donate</Heading>
      <ComingSoon title="Online donations coming soon">
        Contact the league to donate.
        <div style={{ marginTop: 12 }}><TextBtn label="Contact the league →" onClick={() => go("contact")} /></div>
      </ComingSoon>
    </div>
  );
}

function VolunteerRoles({ go }: { go: (t: TabId) => void }) {
  const examples = ["Team parent", "Snack shack", "Field crew", "Scorekeeper", "Board seats"];
  const grid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14, marginTop: 14 };
  return (
    <div>
      <Heading>Volunteer Roles</Heading>
      <ComingSoon title="Ways to help" tag="TBD by board">
        EBLL is run entirely by volunteers. The board will list open roles and how to sign up here.
        <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <span style={{ fontWeight: 700 }}>Roles we'll list here (examples):</span>
          <SampleTag text="Examples only" />
        </div>
        <ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>
          {examples.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </ComingSoon>
      <h3 className="ebll-gold" style={{ color: GOLD_BRIGHT, fontSize: 22, margin: "26px 0 6px" }}>Before you volunteer</h3>
      <div className="ebll-light" style={{ color: LIGHT, fontSize: 14, marginBottom: 4 }}>The links below go to littleleague.org and open in a new tab.</div>
      <div style={grid}>
        <InfoSection
          title="How to volunteer"
          intro="Anyone approved by the league can volunteer. It starts with an application, a background check, and Abuse Awareness training, and volunteer approval is renewed every year."
          extra="Open EBLL volunteer jobs and how to sign up: TBD by board."
          items={pick("volunteer", "volOpps", "volApp", "volProcess")}
        />
        <InfoSection
          title="Background checks"
          intro="Little League requires an annual background check through J.D. Palatine (JDP) for volunteers who have regular contact with players. Massachusetts law has its own rules for youth leagues too."
          extra="EBLL's step-by-step process: TBD by board."
          items={pick("bgChecks", "jdp", "jdpFaq", "jdpVol", "stateBg")}
        />
        <InfoSection
          title="Abuse Awareness training"
          intro="Little League's Abuse Awareness course is free online, and all volunteers are required to complete it each year."
          items={pick("abuseCourse", "abuseWho", "abuseFaq")}
        />
        <InfoSection
          title="Concussion training for coaches"
          intro="Little League asks every league to follow the concussion laws that apply to it and shares free training from the CDC."
          items={pick("concussions")}
        />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
        <TextBtn label="Family safety information on the Safety page →" onClick={() => go("safety")} />
        <TextBtn label="See all Little League links on the Resources page →" onClick={() => go("resources")} />
      </div>
    </div>
  );
}

function AllStars() {
  return (
    <div>
      <Heading>All-Stars</Heading>
      <ComingSoon title="All-Star selection and dates TBD" tag="TBD by board">
        Details on how EBLL selects All-Star teams, and this year's dates, will be posted here.
        <div style={{ marginTop: 10 }}><ExtLink href={LL.tournament.url}>{LL.tournament.label}</ExtLink></div>
      </ComingSoon>
    </div>
  );
}

function Contact() {
  const [sent, setSent] = useState(false);
  const field: CSSProperties = { width: "100%", boxSizing: "border-box", border: `1px solid ${GOLD}`, borderRadius: 8, padding: "10px 12px", fontSize: 15, ...paint(PAGE_BG), color: "#FFFFFF" };
  const label: CSSProperties = { display: "block", color: LIGHT, fontWeight: 600, fontSize: 14, margin: "12px 0 4px" };
  return (
    <div>
      <Heading>Contact</Heading>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18 }}>
        <div className="ebll-on-dark" style={{ ...card, background: NAVY, color: "#FFFFFF", borderBottom: `5px solid ${GOLD}` }}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", fontSize: 12 }}>Mailing address</div>
          <div style={{ fontSize: 18, marginTop: 8, lineHeight: 1.5 }}>Little League of East Bridgewater<br />P.O. Box 75<br />East Bridgewater, MA 02333</div>
          <div className="ebll-light" style={{ marginTop: 18, color: LIGHT, fontSize: 14 }}>League email: TBD by board</div>
          <div className="ebll-light" style={{ marginTop: 6, color: LIGHT, fontSize: 14 }}>Registration: <a className="ebll-gold" href={SC_LOGIN_URL} target="_blank" rel="noopener noreferrer" style={{ color: GOLD_BRIGHT, fontWeight: 700 }}>log in to Sports Connect</a></div>
        </div>
        <div style={card}>
          <div className="ebll-gold" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 18 }}>Send us a message <SampleTag text="Placeholder form" /></div>
          <span style={label}>Your name</span>
          <input style={field} placeholder="Name" aria-label="Your name" />
          <span style={label}>Your email</span>
          <input style={field} placeholder="Email address" aria-label="Your email" />
          <span style={label}>Message</span>
          <textarea style={{ ...field, minHeight: 90, resize: "vertical" }} placeholder="How can we help?" aria-label="Message" />
          <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <button className="ebll-on-gold" type="button" onClick={() => setSent(true)} style={{ ...paint(GOLD_BRIGHT), color: NAVY, border: "none", borderRadius: 8, padding: "10px 18px", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Send (demo)</button>
            {sent && <span className="ebll-light" style={{ color: LIGHT, fontSize: 14 }}>Message received (demo). Nothing was actually sent.</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

// Ask EBLL resolves topics locally. Never send or retain question text in chat history.
type ParentTopic = keyof typeof parentFaq;
type AskTopic = ParentTopic | "parking" | "facilities" | "status" | "updates" | "calendar" | "team" | "rules" | "private" | "report" | "unknown" | "board";
type AskIntent = {topic: AskTopic; fields: number[]};
type HelpLink = LLItem & {tab?: TabId; anchor?: string};
type HelpAnswer = {title: string; text: string; links: HelpLink[]; notice?: Simulation};
const helpPage = (label: string, tab: TabId, anchor?: string): HelpLink => ({label,tab,anchor,url:pageUrl(tab,anchor)});
const faqPage = helpPage("Parent FAQs","parents","ebll-faq");
const mapPage = helpPage("Field map & parking","fields");
const updatesPage = helpPage("League announcements","announcements");
const loginLink = {label:"Sign in to Sports Connect",url:SC_LOGIN_URL};
const askFields = ["Brewster","Johnny Mac","Kiwanis","Superior"];
const fieldNames = [/\b(?:brewster|brews?ter|field 1|field one)\b/,/\b(?:johnn?y ?ma?c|field 2|field two)\b/,/\b(?:kiwanis|kiwannis|kiwanas|field 3|field three)\b/,/\b(?:superior|field 4|field four)\b/];
function classifyAsk(raw: string, previous?: AskIntent): AskIntent {
  const s = raw.toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  const fields = fieldNames.flatMap((re,i)=>re.test(s)?[i]:[]);
  if (!fields.length && /\bchurch (street|st)\b/.test(s)) fields.push(0,1);
  if (!fields.length && /\b(back fields?|skylurs path)\b/.test(s)) fields.push(2,3);
  const result = (topic: AskTopic, inherit=false): AskIntent => ({topic,fields:fields.length || !inherit ? fields : previous?.fields ?? []});
  if (/@|\d(?:[\s().-]*\d){6}|https?:|www\.|\b\d{1,4}[/-]\d{1,2}[/-]\d{1,4}\b/i.test(raw) || /\b(my name is|my address is|my email is|password is|date of birth is|born on|dob is)\b/.test(s)) return result("private");
  if (/\b(abuse|abused|unsafe|harassment|bullying|report misconduct|child protection)\b/.test(s) && !s.includes("abuse awareness training")) return result("report");
  if (/\b(injury|injuries|injured|hurt|accident|concussion|insurance claim|bleeding|pain|broken|return to play)\b/.test(s)) return result("injury");
  if (/\b(medical|health form|release form|medical waiver)\b/.test(s)) return result("medical");
  if (/\b(roster|team assignment|assigned|which team|what team|my team|team list|teammates|password|log ?in|my account|my coach|phone number|contact info|email address)\b/.test(s) && !/rain|cancel|still on|delayed/.test(s)) return result("team");
  if (/\b(financial|aid|assistance|afford|grant|grants|scholarship|scholarships|hardship|fee waiver|help paying|help with (fees|costs)|cant pay)\b/.test(s)) return result("aid");
  if (/\b(refund|refunds|cancel (my |a )?registration|withdraw|reimbursement)\b/.test(s)) return result("unknown");
  if (/\b(latest (news|announcement|notice)|field (cleanup|clean up)|volunteer day)\b/.test(s)) return result("updates");
  if (/\b(bathrooms?|restrooms?|toilets?)\b/.test(s) || /(?:where|find|location).*(?:snack shack|concession)/.test(s)) return result("facilities");
  if (/\b(parking|park|directions?|address|drive|lot|map|how (do i |to )?get to)\b/.test(s) && !/park.*(open|closed)/.test(s)) return result("parking",!/\b(all fields|both lots)\b/.test(s));
  if (/\b(latest|news|announcements?|updates?|notices?|cleanup|clean up|volunteer day)\b/.test(s) && !/rain|cancel|weather|status|delay|field|game|practice/.test(s)) return result("updates");
  if (/\b(rain\w*|weather|lightning|thunder\w*|postpon\w*|cancel\w*|called off|delays?|delayed|playable|washed out|status|closed|closures?|fields? (?:are )?open|still on|going ahead|still playing|playing today|playing tonight|games? on|practice on|is it on|are we on)\b/.test(s) || (/\b(open|available|play|playing|today|tonight|happening|on as scheduled)\b/.test(s) && (fields.length || /\b(fields?|games?|practice)\b/.test(s)))) return result("status",/\b(it|there|that field|that game)\b/.test(s));
  if (/\b(challenger|adaptive|disabilities|disability|special needs)\b/.test(s)) return result("challenger");
  if (/\b(all ?stars?|tournament\w*|world series)\b/.test(s)) return result("stars");
  if (/\b(code of conduct|pledge|parent conduct|parent behavior|sportsmanship)\b/.test(s)) return result("conduct");
  if (/\b(bats?|usabat|bbcor|usssa|batting rules)\b/.test(s)) return result("bat");
  if (/\b(equipment|gear|cleats?|gloves?|helmets?|uniforms?|bring|need to buy|what to buy|wear)\b/.test(s)) return result("gear");
  if (/\b(bad call|dispute\w*|protest|balk|strike zone|infield fly|ruling|rulebook|rules?|umpire call|was he out|was she out)\b/.test(s)) return result("rules");
  if (/\b(volunteer\w*|background checks?|cori|sign up to umpire|be an umpire|how do i coach|snack shack|help out|help coach|coaching|become an? (coach|umpire|manager)|be a coach|to coach|as a coach|training|sign up for shifts?)\b/.test(s)) return result("volunteer");
  if (/\b(age|ages|aged|divisions?|age groups?|cutoffs?|eligible|eligibility|years? old|yrs? old|\d+yo|tee ?ball|t ball|minors?|majors?|what level|which level)\b/.test(s)) return result("age");
  if (/\b(regist\w*|sign ?ups?|sign (?:my |our |a )?(?:kids?|children|child|player|daughter|son|them|him|her) up|enroll\w*|costs?|fees?|how much|pricing|price|deadline|payment|join the league)\b/.test(s)) return result("register");
  if (/\b(schedule\w*|calendar|what time|when (is|are|does)|game times?|practice times?)\b/.test(s)) return result("calendar");
  if (/\b(board|president|player agent|treasurer|contact|who do i ask)\b/.test(s)) return result("board");
  if (fields.length && previous?.topic==="status" && /^(?:what about |how about |and )?(brewster|johnn?y ?ma?c|kiwanis|superior|field [1-4])$/.test(s)) return result("status");
  if (fields.length || /\bfields?\b/.test(s)) return result("parking");
  return result("unknown");
}

function askAnswer(intent: AskIntent, update?: Simulation|null): HelpAnswer {
  const {topic,fields} = intent;
  const active = update && update.until > Date.now() ? update : undefined;
  const board = helpPage("Board directory","board");
  const weather = helpPage("Weather & rainouts","weather");
  const reply = (title:string,text:string,links:HelpLink[],notice?:Simulation): HelpAnswer => ({title,text,links,notice});
  if (topic==="private") return reply("Keep personal details private","Ask about a topic without names, contact information, dates of birth or account details. Use Sports Connect for private account questions.",[loginLink,faqPage]);
  if (topic==="report") return reply("Reporting a concern","This chat cannot take reports. Please use the official reporting guidance. Keep names and incident details out of chat.",[LL.reporting,helpPage("League safety","safety")]);
  if (topic==="team") return reply("Your team & account","Sign in to Sports Connect to check your own team and registration. Ask EBLL has no access to rosters, personal contact details or accounts.",[loginLink]);
  if (topic==="rules") return reply("Game rules","I can’t interpret plays or settle umpire decisions. Ask your team manager about a specific play, or check the official rulebook.",[LL.rulebookApp]);
  if (topic==="board") return reply("League contacts","Find the board member responsible for your question in the directory. This preview doesn’t send messages.",[board,faqPage]);
  if (topic==="calendar") return reply("Games & practices","Check the calendar for scheduled events. Confirm your team’s time and location with your coach. The preview doesn’t confirm individual games.",[helpPage("League calendar","calendar"),loginLink,weather]);
  if (topic==="facilities") return reply("Restrooms & Snack Shack","The restrooms are in the Snack Shack building between Brewster (Field 1) and Church Street, near the Church Street lot.",[mapPage]);
  if (topic==="parking") {
    const lots = PARKING_LOTS.filter(l=>!fields.length || fields.some(i=>l.id===(i<2?"church":"back")));
    return reply("Field directions",lots.map(l=>l.serves+"\n"+l.address+(l.driving?"\n"+l.driving:"")).join("\n\n"),[...lots.map(l=>({label:"Directions to "+l.name,url:l.href})),mapPage]);
  }
  if (topic==="updates") return reply("League updates",active?"Here’s the latest announcement approved in this simulation.":"There’s no active Communications Center update in this tab. Preview stories are examples.",[updatesPage],active);
  if (topic==="status" || topic==="rain") {
    const relevant = active && (active.fields.some(Boolean) || /\b(rain\w*|weather|cancel\w*|delay\w*|closed|postpon\w*|lightning)\b/i.test(active.title+" "+active.body)) ? active : undefined;
    const targets = fields.length ? fields : [0,1,2,3];
    const lines = relevant ? targets.map(i=>askFields[i]+" — "+["No update","Closed","Open","Delayed"][relevant.fields[i]]).join("\n") : "No current field decision is available here. Sample field cards don’t confirm play.";
    const guidance = relevant ? "Check with your coach about a specific game or practice." : parentFaq.rain.a+" Confirm with your coach before heading out.";
    return reply(relevant?"Simulated field update":"Weather & field status",lines+"\n\n"+guidance,[weather,mapPage,updatesPage,{label:"EBLL on Facebook",url:FB_URL}],relevant);
  }
  if (topic==="unknown") return reply("I couldn’t match that question","Try a shorter question about league age, fees, equipment or volunteering. For anything specific to your family, check with the league directly.",[faqPage,board]);
  const item: FaqItem = parentFaq[topic];
  const links: HelpLink[] = [...(item.links ?? [])];
  if (item.page) links.push(helpPage(item.page.label,item.page.tab));
  const prefix = topic==="injury" ? "I can share league forms, but can’t provide medical advice.\n" : "";
  return reply(item.q,prefix+item.a,links.length?links:[faqPage]);
}
const askStyles = `
.ebll-site [data-floating=bottom]:has(.ask-panel){z-index:65}
.ask-panel,.ask-panel *{box-sizing:border-box}
.ask-panel{width:min(384px,calc(100vw - 32px));height:min(560px,calc(100dvh - 106px - env(safe-area-inset-bottom)));overflow:hidden;display:flex;flex-direction:column;background:#fcf9f2;border:1px solid #d6dce5;border-radius:18px;box-shadow:0 12px 42px #10234438;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
.ask-panel button{cursor:pointer;font-weight:700;border:0;font-size:14px;min-height:40px}
.ask-panel button:hover{filter:brightness(.96)}
.ask-top{background:#102344;border-bottom:3px solid #f5bf36;padding:10px 14px;display:flex;gap:10px;align-items:center}
.ask-top button{background:transparent;padding:4px}
.ask-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px}
.ask-body a{display:block;padding:7px 0;font-weight:700;font-size:14px}
.ask-bubble{background:#fff;padding:13px;border:1px solid #e2e5e9;border-radius:4px 15px 15px;margin-bottom:12px;white-space:pre-line}
.ask-picks{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}
.ask-picks button{background:white;border:1px solid #becbd8;border-radius:12px;text-align:left;padding:8px 11px}
.ask-panel form{background:white;border-top:1px solid #dbe2ec;padding:10px 12px;display:flex;gap:8px;align-items:stretch}
.ask-panel input{min-width:0;flex:1;border:1px solid #9aaabc;border-radius:10px;padding:10px;font-size:16px;background:white}
.ask-panel form button{border-radius:10px;background:#f5bf36;padding:0 16px}
.ask-panel form button:disabled{opacity:.62;cursor:default}
@media(max-height:480px){.ask-top{padding:1px 10px}.ask-panel form{padding:6px}.ask-panel{height:calc(100dvh - 85px)}}
`;
function AskEBLL({go}:{go:(tab:TabId,anchor?:string)=>void}) {
  const update = useContext(Sim);
  const [open,setOpen] = useState(false);
  const [draft,setDraft] = useState("");
  const [history,setHistory] = useState<AskIntent[]>([]);
  const opener = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const last = history.at(-1);
  const answer = last ? askAnswer(last,update) : null;
  const notice = answer?.notice;
  const close = (restore=true)=>{
    setOpen(false);setDraft("");setHistory([]);
    if (restore) requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}));
  };
  useLayoutEffect(()=>{
    if (!open) return;
    if (scroll.current) scroll.current.scrollTop=0;
    if (!last && window.innerWidth>650) input.current?.focus({preventScroll:true});
  },[open,history]);
  function ask(intent:AskIntent) {
    setHistory(old=>[...old.slice(-7),intent]);
    setDraft("");
    input.current?.blur();
  }
  function link(l:HelpLink) {
    const tab = l.tab;
    return <a className="ebll-gold" key={l.url} href={l.url} target={tab?undefined:"_blank"} rel={tab?undefined:"noopener noreferrer"}
      onClick={tab ? e=>followLink(e,()=>{close(false);go(tab,l.anchor)}) : undefined}>{l.label} <span aria-hidden="true">{tab?"→":"↗"}</span></a>;
  }
  if (!open) return <button ref={opener} className="ebll-on-gold" type="button" aria-label="Open Ask EBLL chat" aria-haspopup="dialog" onClick={()=>setOpen(true)}
    style={{display:"flex",gap:7,alignItems:"center",background:GOLD_BRIGHT,border:"2px solid "+NAVY,borderRadius:30,padding:"11px 15px",fontWeight:800,fontSize:15,cursor:"pointer",boxShadow:"0 5px 16px #10234435"}}>
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 18a9 9 0 1 1 5 3l-7 1z"/><path d="M7 10h10M7 14h6"/></svg>Ask EBLL</button>;
  const shortcuts: [string,AskTopic][] = [["Field status","status"],["Parking","parking"],["Latest news","updates"],["Registration","register"],["League age","age"],["Equipment","gear"],["Volunteering","volunteer"]];
  return <section className="ask-panel" role="dialog" aria-label="Ask EBLL" onKeyDown={e=>{if(e.key==="Escape") close()}}>
    <style>{askStyles}</style>
    <div className="ask-top ebll-on-dark">
      <div style={{flex:1}}><strong style={{fontSize:18}}>Ask EBLL</strong><div style={{fontSize:12}}>Parent guide · Board preview</div></div>
      {last && <button type="button" onClick={()=>{setHistory([]);setDraft("")}}>Start over</button>}
      <button type="button" aria-label="Close Ask EBLL" onClick={()=>close()} style={{fontSize:24,width:36}}>×</button>
    </div>
    <div className="ask-body" ref={scroll} tabIndex={0} aria-label="Answers and topics">
      <div aria-live="polite" aria-atomic="true">
        {answer ? <div className="ask-bubble">
          <strong className="ebll-gold" style={{display:"block",fontSize:17,lineHeight:1.3,marginBottom:8}}>{answer.title}</strong>
          {answer.text}
          {notice && <div style={{marginTop:12,padding:12,borderLeft:"4px solid #f5bf36",background:"#fcf9f2"}}>
            <small>Simulation · {eastern(notice.at)}</small>
            <strong style={{display:"block",margin:"5px 0"}}>{notice.title}</strong>
            {notice.body}
            <small style={{display:"block",marginTop:8}}>Expires {eastern(notice.until)}</small>
          </div>}
          <div style={{marginTop:8}}>{answer.links.map(link)}</div>
        </div> : <div className="ask-bubble"><strong className="ebll-gold" style={{fontSize:17}}>How can I help?</strong><br/>Ask a league question or choose a topic. Try “Where do I park for Kiwanis?”</div>}
      </div>
      <div className="ask-picks">
        {history.length>1 && <button type="button" onClick={()=>setHistory(old=>old.slice(0,-1))}>← Previous answer</button>}
        {(last?.topic==="status" || last?.topic==="parking") && askFields.map((name,i)=><button type="button" key={name} onClick={()=>ask({topic:last.topic,fields:[i]})}>{name}</button>)}
        {shortcuts.filter(([,t])=>t!==last?.topic).map(([label,topic])=><button type="button" key={topic} onClick={()=>ask({topic,fields:[]})}>{label}</button>)}
      </div>
      {!answer?.links.some(l=>l.anchor==="ebll-faq") && link(faqPage)}
      <div style={{fontSize:12,marginTop:8}}>Answers come from league pages and this tab’s simulated updates. Questions stay in this browser.</div>
    </div>
    <div style={{fontSize:12,padding:"6px 12px",background:"#edf2f8"}}>Leave out names, birth dates and private details.</div>
    <form onSubmit={e=>{e.preventDefault();if(draft.trim()) ask(classifyAsk(draft,last))}}>
      <input ref={input} value={draft} autoComplete="off" maxLength={240} spellCheck={false} aria-label="Ask a league question" placeholder={last?"Ask a follow-up…":"Type a question…"} onChange={e=>setDraft(e.target.value)}/>
      <button type="submit" disabled={!draft.trim()} className="ebll-on-gold">Ask</button>
    </form>
  </section>;
}

// Preview-only. The isolated frame sends approved public copy, never reviewer or audience details.
const previewHost = ["ebll-website.netlify.app", "localhost", "127.0.0.1"].includes(location.hostname);
const centerPath = "/communications";
const isCenter = () => previewHost && location.pathname.replace(/\/$/, "") === centerPath;
type Simulation = { title: string; body: string; banner: string; fields: number[]; at: number; until: number };
const Sim = createContext<Simulation | null | undefined>(undefined);
function validSimulation(u: any): u is Simulation {
  return u && typeof u.title === "string" && u.title.trim().length > 0 && u.title.length <= 160 &&
    typeof u.body === "string" && u.body.length <= 2600 && typeof u.banner === "string" && u.banner.length <= 160 &&
    Array.isArray(u.fields) && u.fields.length === 4 && u.fields.every((v: number) => [0,1,2,3].includes(v)) &&
    Number.isFinite(u.at) && Number.isFinite(u.until) && u.at <= Date.now() && u.until > Date.now() && u.until <= Date.now()+7*86400000;
}
const eastern = (ts: number) => new Date(ts).toLocaleString("en-US", {timeZone:"America/New_York", month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
function usePreviewNews(items: AnnPost[]): AnnPost[] {
  const u = useContext(Sim);
  if (!u) return items;
  const fieldChange = u.fields.some(Boolean);
  const entry: AnnPost = {title:u.title,body:u.body,ts:u.at,date:eastern(u.at),sample:true,src:"Communications demo",long:u.body.length>260,topic:fieldChange?"rainouts":"volunteers"};
  return [entry, ...items.filter(p => !fieldChange || !p.sample || p.topic !== "rainouts")];
}
function usePreviewFields() {
  const u = useContext(Sim);
  const states: FieldState[] = ["Awaiting update","Closed","Open","Delayed"];
  return { rows: u === undefined ? SAMPLE_FIELD_STATUS : SAMPLE_FIELD_STATUS.map((f,i)=>({...f,state:states[u?.fields[i] ?? 0]})),
    stamp: u === undefined ? "Updated at 3:42 PM Eastern (sample)" : u?.fields.some(Boolean) ? "Demo • " + eastern(u.at) : "No field updates in this demo" };
}
export default function App() {
  const [center,setCenter] = useState(isCenter);
  const [started,setStarted] = useState(isCenter);
  const [update,setUpdate] = useState<Simulation|null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  // Match the editor layout to its visible box, including scaled mobile previews.
  function sizeEditor() {
    const el = frame.current;
    if (el && el.clientWidth && el.clientHeight) el.contentWindow?.postMessage({type:"ebll-size",width:el.clientWidth,height:el.clientHeight},"*");
  }
  useLayoutEffect(()=>{
    if (!center || !frame.current) return;
    const observer = new ResizeObserver(sizeEditor);
    observer.observe(frame.current);
    sizeEditor();
    return ()=>observer.disconnect();
  },[center]);
  function switchView(show:boolean) {
    history.pushState(null,"",show ? centerPath : "/");
    setStarted(true);
    setCenter(show);
    window.scrollTo(0,0);
  }
  useEffect(()=>{
    if (!previewHost) return;
    const restore = () => { if (isCenter()) setStarted(true); setCenter(isCenter()); };
    const receive = (e:MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow || e.origin !== "null") return;
      if (e.data?.type === "ebll-home" && isCenter()) switchView(false);
      if (e.data?.type === "ebll-simulation") setUpdate(validSimulation(e.data.update) ? e.data.update : null);
    };
    window.addEventListener("message",receive);
    window.addEventListener("popstate",restore);
    return ()=>{window.removeEventListener("message",receive);window.removeEventListener("popstate",restore)};
  },[]);
  useLayoutEffect(()=>{if (center) document.title="Communications Center | EBLL Board Preview"},[center]);
  useEffect(()=>{
    if (!update) return;
    const clear = ()=>{if (Date.now() >= update.until) setUpdate(null)};
    const id = window.setTimeout(clear,Math.max(0,update.until-Date.now())+10);
    document.addEventListener("visibilitychange",clear);
    return ()=>{clearTimeout(id);document.removeEventListener("visibilitychange",clear)};
  },[update]);
  return <>
    {started && <div style={{display:center?"flex":"none",height:"100dvh",flexDirection:"column",background:"#102846"}}>
      <button type="button" onClick={()=>switchView(false)} style={{alignSelf:"center",background:"transparent",border:0,padding:"10px 16px",fontWeight:700,color:"#ffda77",cursor:"pointer"}}>← View website preview</button>
      <iframe ref={frame} onLoad={sizeEditor} title="EBLL Communications Center demo" sandbox="allow-scripts" srcDoc={centerHTML} style={{border:0,width:"100%",flex:1,minHeight:0}} />
    </div>}
    {!center && <Sim.Provider value={started ? update : undefined}><LeagueSite openCenter={()=>switchView(true)} /></Sim.Provider>}
  </>;
}

function LeagueSite({openCenter}:{openCenter:()=>void}) {
  const demo = useContext(Sim);
  const theme = useGrokTheme();
  const narrow = useNarrow();
  const [alertOn, setAlertOn] = useState(false);
  const [route, setRoute] = useState(readRoute);
  const { tab, anchor } = route;
  const firstRoute = useRef(route);
  const nav = (page: TabId, section?: string) => {
    const url = pageUrl(page, section);
    if (url !== location.pathname + location.search + location.hash) {
      window.history.pushState(null, "", url);
    }
    setRoute(readRoute());
  };
  const setTab = (t: TabId) => nav(t);
  useEffect(() => {
    const restore = () => setRoute(readRoute());
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);
  useLayoutEffect(() => {
    const main = document.getElementById("ebll-main");
    const heading = main?.querySelector("h1")?.textContent;
    const league = "East Bridgewater Little League";
    document.title = (tab === "home" ? league : (heading || "Page not found") + " | " + league) + " (Board Preview)";
    const section = anchor && document.getElementById(anchor);
    if (section && main?.contains(section)) {
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: "start" });
    } else {
      if (firstRoute.current !== route) main?.focus({ preventScroll: true });
      if (firstRoute.current !== route) window.scrollTo(0, 0);
    }
  }, [route]);
  return (
    <div className="ebll-site" style={{ fontFamily: "Inter, 'Source Sans 3', " + theme.font.family, ...paint(PAGE_BG), color: "#FFFFFF", minHeight: "100vh" }}>
      <style>{FORCE_LIGHT_CSS}</style>
      <div className="ebll-on-gold" style={{ background: GOLD, color: NAVY, textAlign: "center", fontWeight: 700, fontSize: 13, padding: "6px 12px", letterSpacing: 0.3 }}>
        {demo ? "Simulated update • This tab only • Expires " + eastern(demo.until) : "Board preview • Sample content"}
        {previewHost && <button type="button" onClick={openCenter} style={{margin:"3px 8px",padding:"7px 12px",borderRadius:7,background:"#fff9e5",color:NAVY,border:"1px solid "+NAVY,cursor:"pointer",fontWeight:700}}>{demo === undefined ? "Communications Center demo →" : "← Back to Communications Center"}</button>}
        {demo === undefined && <button type="button" aria-pressed={alertOn} onClick={() => setAlertOn(!alertOn)} style={{ marginLeft: 12, background: "transparent", border: "1px solid " + NAVY, borderRadius: 6, padding: "2px 8px", fontSize: 12, fontWeight: 700, cursor: "pointer", color: NAVY }}>{alertOn ? "Hide sample urgent alert" : "Preview sample urgent alert"}</button>}
      </div>
      <header style={{ ...paint(CARD_BG), borderBottom: "3px solid " + GOLD, boxShadow: "0 2px 12px rgba(16,35,68,0.07)", position: "relative", zIndex: 40 }}>
        <NavBar tab={tab} go={nav} />
      </header>

      {(demo?.banner || alertOn) && (
        <div role="alert" className="ebll-on-dark" style={{ ...paint("#9B1C1C"), borderBottom: "3px solid " + GOLD_BRIGHT }}>
          <div style={{ maxWidth: 1120, margin: "0 auto", padding: "10px 16px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            <span aria-hidden="true" style={{ fontSize: 18 }}>⚠</span>
            <strong>URGENT ALERT</strong>
            <SampleTag text="Sample" />
            <span style={{ flex: "1 1 240px", fontSize: 14, overflowWrap:"anywhere" }}>{demo?.banner || "Sample alert text. A board-approved urgent notice would appear here, with an expiry time. This banner is hidden when there is no active alert."}</span>
            {!demo && <button type="button" aria-label="Dismiss sample alert" onClick={() => setAlertOn(false)} style={{ background: "transparent", border: "1px solid #FFFFFF", borderRadius: 6, color: "#FFFFFF", padding: "4px 10px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Dismiss ✕</button>}
          </div>
        </div>
      )}

      {tab === "home" && (SHOW_HOME_FIELD_STATUS || demo?.fields.some(Boolean)) && <FieldStatusStrip go={setTab} />}

      <main id="ebll-main" tabIndex={-1} style={{ outline: "none", maxWidth: 1180, margin: "0 auto", padding: narrow ? "16px 12px 84px" : "24px 16px 110px", ...paint(PAGE_BG), color: "#FFFFFF" }}>
        {!tab && <section><Heading>Page not found</Heading><p>This link may have changed. <a href="/" onClick={e => followLink(e, () => nav("home"))}>Return to the EBLL homepage</a></p></section>}
        {tab === "home" && <Home go={setTab} />}
        {tab === "calendar" && <Calendar go={setTab} />}
        {tab === "events" && <Events go={setTab} />}
        {tab === "fields" && <Fields go={setTab} />}
        {tab === "parents" && <Parents go={setTab} />}
        {tab === "safety" && <Safety go={setTab} />}
        {tab === "resources" && <Resources go={setTab} />}
        {tab === "coaches" && <Coaches go={setTab} />}
        {tab === "board" && <Board />}
        {tab === "sponsors" && <Sponsors />}
        {tab === "apparel" && <Apparel />}
        {tab === "contact" && <Contact />}
        {tab === "conduct" && <Conduct />}
        {tab === "bylaws" && <Bylaws />}
        {tab === "divisions" && <Divisions />}
        {tab === "financial" && <Financial go={setTab} />}
        {tab === "allstars" && <AllStars />}
        {tab === "weather" && <Weather go={setTab} />}
        {tab === "volunteerRoles" && <VolunteerRoles go={setTab} />}
        {tab === "becomeSponsor" && <BecomeSponsor go={setTab} />}
        {tab === "donate" && <Donate go={setTab} />}
        {tab === "announcements" && <Announcements go={setTab} />}
        {tab === "startHere" && <StartHere go={nav} />}
      </main>

      <footer className="ebll-on-dark" style={{ background: NAVY, color: "#FFFFFF", borderTop: `4px solid ${GOLD}`, padding: narrow ? "20px 16px 84px" : "20px 16px 80px", textAlign: "center", fontSize: 13, lineHeight: 1.6 }}>
        <div style={{ color: "#FFFFFF", fontWeight: 700 }}>Little League of East Bridgewater</div>
        <div className="ebll-light">P.O. Box 75, East Bridgewater, MA 02333</div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 8 }}>
          <FacebookIcon size={28} />
          <a className="ebll-gold" href={FB_URL} target="_blank" rel="noopener noreferrer" style={{ color: GOLD_BRIGHT, fontWeight: 700, fontSize: 13 }}>EBLL on Facebook ↗</a>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", marginTop: 6 }}>
          <a className="ebll-gold" href={pageUrl("announcements")} onClick={e => followLink(e, () => setTab("announcements"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 13, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Announcements</a>
          <a className="ebll-gold" href={pageUrl("conduct")} onClick={e => followLink(e, () => setTab("conduct"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 13, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Code of Conduct</a>
          <a className="ebll-gold" href={pageUrl("donate")} onClick={e => followLink(e, () => setTab("donate"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 13, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Donate</a>
          <a className="ebll-gold" href={pageUrl("sponsors")} onClick={e => followLink(e, () => setTab("sponsors"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 13, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Sponsors</a>
          <a className="ebll-gold" href={pageUrl("resources")} onClick={e => followLink(e, () => setTab("resources"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 13, cursor: "pointer", textDecoration: "underline", padding: 0 }}>Resources</a>
          <a className="ebll-gold" href={pageUrl("apparel")} onClick={e => followLink(e, () => setTab("apparel"))} style={{ background: "transparent", border: "none", color: GOLD_BRIGHT, fontWeight: 700, fontSize: 13, cursor: "pointer", textDecoration: "underline", padding: 0 }}>League Store</a>
        </div>
        <div className="ebll-gold" style={{ color: GOLD_BRIGHT }}>Mockup for board review · sample content · not the live site</div>
      </footer>

      <Floating edge="bottom" align="end">
        <AskEBLL go={nav} />
      </Floating>
    </div>
  );
}
