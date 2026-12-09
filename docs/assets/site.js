// World MTR Resourcepacks website.
// Every pack is a folder in packs/ of the repository: a .zip, README.md and thumbnail.png (or .jpg/.webp).
// README.md starts with a metadata block (name, author, country, tags...), see CONTRIBUTING.md.
// The pack list and each zip's history come from packs.json, which a GitHub Action rewrites when packs change
// (so visitors make no GitHub API calls); READMEs and zips are read from raw.githubusercontent.com.
// With ?ref=branch the site falls back to the GitHub API to preview that branch.

const REPO = { owner: "TonyD365", name: "World-MTR-Resourcepacks" };
const SITE_NAME = "World MTR Resourcepacks";
const REF = new URLSearchParams(location.search).get("ref") || "main"; // ?ref=branch previews another branch
const CACHE_MINUTES = 10;
const API = `https://api.github.com/repos/${REPO.owner}/${REPO.name}`;

const encodePath = (path) => path.split("/").filter(Boolean).map(encodeURIComponent).join("/");
const rawUrl = (path, ref = REF) =>
  `https://raw.githubusercontent.com/${REPO.owner}/${REPO.name}/${ref}/${encodePath(path)}`;
const githubUrl = (kind, path, ref = REF) =>
  `https://github.com/${REPO.owner}/${REPO.name}/${kind}/${ref}/${encodePath(path)}`;
const repoUrl = (path = "") => `https://github.com/${REPO.owner}/${REPO.name}${path}`;

/** Keep ?ref= on links inside the site. */
function siteLink(href) {
  if (REF === "main") return href;
  const [path, hash] = href.split("#");
  return path + (path.includes("?") ? "&" : "?") + "ref=" + encodeURIComponent(REF) + (hash ? "#" + hash : "");
}

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
  return Math.max(1, Math.round(bytes / 1024)) + " KB";
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });
}

function timeAgo(date) {
  const seconds = (new Date(date) - Date.now()) / 1000;
  const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, size] of units) if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  return "just now";
}

function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child);
  return node;
}

const ICONS = {
  download: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.5 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.5-3.5-8.5s1-5.9 3.5-8.5z"/>',
  tag: '<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8" cy="8" r="1.3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  bug: '<rect x="7" y="7" width="10" height="13" rx="5"/><path d="M12 11v9M3 13h4M17 13h4M4 7l3 2M20 7l-3 2M4 20l3-2M20 20l-3-2M9 7V5a3 3 0 0 1 6 0v2"/>',
  check: '<path d="M5 12.5 10 17 19 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  lamp: '<path d="M12 21V10M8.5 21h7M8 4h8l-1.3 6H9.3z"/><path d="M12 2v2"/>',
  sign: '<rect x="3.5" y="4" width="17" height="10" rx="1.5"/><path d="M12 14v7M8.5 21h7M7 9h10"/>',
  rail: '<path d="M8.5 3 6.5 21M15.5 3l2 18M7.9 7.5h8.2M7.4 12h9.2M6.9 16.5h10.2"/>',
  box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  train: '<rect x="5" y="3.5" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l1.5-3.5M15 21l-1.5-3.5"/><circle cx="9" cy="14.5" r=".8"/><circle cx="15" cy="14.5" r=".8"/>',
};

function icon(name) {
  const span = el("span", { class: "icon", "aria-hidden": "true" });
  span.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
  return span;
}

/** What a pack adds, from the "type" in its metadata. */
const TYPES = [
  { id: "vehicles", label: "Vehicles", one: "vehicle pack", icon: "train" },
  { id: "eyecandy", label: "Eye candy", one: "eye candy pack", icon: "lamp" },
  { id: "signs", label: "Signs", one: "sign pack", icon: "sign" },
  { id: "rails", label: "Rails", one: "rail pack", icon: "rail" },
  { id: "other", label: "Other", one: "add-on pack", icon: "box" },
];
const typeOf = (pack) => TYPES.find((t) => t.id === pack.type) || TYPES.at(-1);

/* ------------------------------------------------------------------ GitHub */

async function cached(key, loader) {
  const fullKey = `wmtr:${key}@${REF}`;
  try {
    const hit = JSON.parse(sessionStorage.getItem(fullKey) || "null");
    if (hit && Date.now() - hit.time < CACHE_MINUTES * 60 * 1000) return hit.value;
  } catch { /* ignore a broken cache */ }
  const value = await loader();
  try { sessionStorage.setItem(fullKey, JSON.stringify({ time: Date.now(), value })); } catch { /* full */ }
  return value;
}

async function githubJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(response.status === 403 || response.status === 429
      ? "GitHub is limiting requests right now. Please try again in a few minutes."
      : `Could not read the repository from GitHub (error ${response.status}).`);
  }
  return response.json();
}

/** All packs: [{id, folder, zip: {name, path, size}, thumbnail, readme}], from packs.json or one GitHub API call. */
/** packs.json, written by .github/scripts/make_index.py; null when previewing another branch or if it is missing. */
let indexPromise = null;
function packsIndex() {
  if (REF !== "main") return Promise.resolve(null);
  if (!indexPromise) indexPromise = fetch(new URL("packs.json", document.baseURI), { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return indexPromise;
}

async function listPacks() {
  const index = await packsIndex();
  if (index) return index.packs.map(({ history, ...pack }) => pack);
  return cached("tree", async () => {
    const tree = (await githubJson(`${API}/git/trees/${encodeURIComponent(REF)}?recursive=1`)).tree || [];
    const folders = new Map();
    for (const entry of tree) {
      const parts = entry.path.split("/");
      if (entry.type !== "blob" || parts.length !== 3 || parts[0] !== "packs") continue;
      const id = parts[1];
      if (!folders.has(id)) folders.set(id, { id, folder: `packs/${id}`, zip: null, thumbnail: null, readme: null });
      const pack = folders.get(id);
      const file = parts[2];
      if (/\.zip$/i.test(file) && !pack.zip) pack.zip = { name: file, path: entry.path, size: entry.size };
      else if (/^thumbnail\.(png|jpe?g|webp)$/i.test(file)) pack.thumbnail = entry.path;
      else if (/^readme\.md$/i.test(file)) pack.readme = entry.path;
    }
    return [...folders.values()].filter((p) => p.zip).sort((a, b) => a.id.localeCompare(b.id));
  });
}

/** Commits that touched a path, newest first, without merge commits. */
async function commitsFor(path) {
  const index = await packsIndex();
  const indexed = index?.packs.find((p) => p.zip.path === path);
  if (indexed) return indexed.history;
  return cached(`history:${path}`, async () => {
    const commits = await githubJson(
      `${API}/commits?sha=${encodeURIComponent(REF)}&path=${encodeURIComponent(path)}&per_page=100`);
    return commits
      .filter((c) => (c.parents || []).length < 2 && !/^Merge (pull request|branch)/.test(c.commit.message))
      .map((c) => ({
        sha: c.sha,
        date: c.commit.committer?.date || c.commit.author.date,
        message: c.commit.message,
        url: c.html_url,
        author: c.author?.login || c.commit.author.name,
      }));
  });
}

/* ------------------------------------------------------------------ README metadata */

/**
 * The metadata block at the top of a pack's README.md:
 *   ---
 *   name: GO Train
 *   tags: [Commuter rail, Locomotives]
 *   ---
 * Values are text, or lists written as [a, b] or as "- a" lines under the key.
 */
function parseFrontMatter(markdown) {
  const match = /^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/.exec(markdown);
  if (!match) return { data: {}, body: markdown };
  const data = {};
  let listKey = null;
  const unquote = (text) => text.trim().replace(/^(["'])(.*)\1$/, "$2");
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = /^\s+-\s*(.*)$/.exec(line) || (listKey && /^-\s*(.*)$/.exec(line));
    if (item && listKey) { data[listKey].push(unquote(item[1])); continue; }
    const pair = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!pair) continue;
    const key = pair[1].toLowerCase();
    const value = pair[2].trim();
    listKey = null;
    if (!value) { data[key] = []; listKey = key; }
    else if (/^\[.*\]$/.test(value)) data[key] = value.slice(1, -1).split(",").map(unquote).filter(Boolean);
    else data[key] = unquote(value);
  }
  return { data, body: markdown.slice(match[0].length) };
}

const asList = (value) => (Array.isArray(value) ? value : value ? String(value).split(",").map((v) => v.trim()) : [])
  .filter(Boolean);

/** Everything about one pack: files, metadata, README and history. */
const packCache = new Map();
function loadPack(pack) {
  if (!packCache.has(pack.id)) packCache.set(pack.id, (async () => {
    let markdown = "";
    if (pack.readme) {
      const response = await fetch(rawUrl(pack.readme));
      if (response.ok) markdown = await response.text();
    }
    const { data, body } = parseFrontMatter(markdown);
    const lines = body.split(/\r?\n/);
    const heading = lines.findIndex((line) => /^#\s+/.test(line));
    const title = data.name || (heading >= 0 ? lines[heading].replace(/^#\s+/, "").trim() : pack.id.replace(/-/g, " "));
    let summary = data.summary || "";
    if (!summary) {
      // the first paragraph that is plain text (not a heading, picture, "**Label:**" line, table, quote or list)
      let skipping = false;
      for (const line of lines.slice(heading + 1)) {
        const text = line.trim();
        if (!text) { if (summary) break; skipping = false; continue; }
        if (skipping) continue;
        if (!summary && /^(#|!\[|\*\*\w[^*]*:\*\*|\||>|-|\d+\.|```)/.test(text)) { skipping = true; continue; }
        summary += (summary ? " " : "") + text;
      }
      summary = summary.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "");
    }
    const images = [];
    for (const m of body.matchAll(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      images.push({ alt: m[1], src: resolveUrl(m[2], pack.folder) });
    }
    const worksWith = /\*\*Works with:\*\*\s*MTR\s*([\d.]+)/i.exec(body);
    // the pack's own history: every commit that changed its zip (not edits to its page or the site)
    const log = await commitsFor(pack.zip.path).catch(() => []);
    return {
      ...pack,
      title,
      summary,
      body,
      images,
      // authors are GitHub accounts, written "@name"
      author: asList(data.author || data.authors).map((a) => a.replace(/^@/, "")).filter((a) => /^[A-Za-z0-9-]+$/.test(a)),
      country: data.country || null,
      city: data.city || null,
      agency: data.agency || null,
      type: TYPES.some((t) => t.id === data.type) ? data.type : "other",
      tags: asList(data.tags),
      color: /^#[0-9a-f]{6}$/i.test(data.color || "") ? data.color : lineColor(pack.id),
      short: (/^[A-Za-z0-9]{1,5}$/.test(data.short || "") ? data.short
        : (data.agency || title).split(/\s+/).map((w) => w[0]).join("").replace(/[^A-Za-z0-9]/g, "").slice(0, 3)).toUpperCase(),
      minecraft: asList(data.minecraft),
      mtr: data.mtr || (worksWith ? worksWith[1] : null),
      license: data.license || "CC BY-NC-SA 4.0",
      history: log,
      updated: log[0]?.date || null,
      published: log.at(-1)?.date || null,
      search: searchText(pack.id, title, data.type === "eyecandy" ? "eye candy eyecandy" : data.type, data.agency, data.country, data.city, asList(data.tags).join(" "), body),
    };
  })());
  return packCache.get(pack.id);
}

async function loadAllPacks() {
  return Promise.all((await listPacks()).map(loadPack));
}

/** A steady colour for a pack that doesn't name one, from a set that reads well as a map line. */
function lineColor(id) {
  const colors = ["#1d5aa6", "#00853f", "#da291c", "#8a3ffc", "#e07b00", "#00838f", "#b0127e", "#5b6b00"];
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return colors[h % colors.length];
}

/** The pack's round line badge, like a line on a transit map. */
function bullet(pack, big) {
  return el("span", { class: big ? "bullet big" : "bullet", style: `--line:${pack.color}`, "aria-hidden": "true", text: pack.short });
}

/** Lower case, accents and markdown symbols removed, so a search ignores them. */
function searchText(...parts) {
  return parts.filter(Boolean).join(" ").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[#*_`|>\[\]()!-]+/g, " ").toLowerCase().replace(/\s+/g, " ");
}

const searchWords = (query) => searchText(query).trim().split(" ").filter(Boolean);

/** A relative link in a README, pointed at the file in the repository. */
function resolveUrl(href, base) {
  if (/^[a-z]+:|^\/\/|^#/i.test(href)) return href;
  const parts = (base ? base + "/" : "").split("/").filter(Boolean);
  for (const part of href.replace(/^\.\//, "").split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  const path = parts.join("/");
  return /\.(zip|png|jpe?g|webp|gif|svg)$/i.test(path) ? rawUrl(path) : githubUrl(/\.\w+$/.test(path) ? "blob" : "tree", path);
}

function slug(text) {
  return text.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s/g, "-");
}

/** Render markdown safely, with repository links fixed and anchors on headings. */
function renderMarkdown(markdown, base, tokensFilter) {
  let tokens = marked.lexer(markdown);
  if (tokensFilter) {
    const links = tokens.links;
    tokens = tokensFilter(tokens);
    tokens.links = links;
  }
  const article = el("article", { class: "markdown" });
  article.innerHTML = DOMPurify.sanitize(marked.parser(tokens));
  for (const img of article.querySelectorAll("img[src]")) {
    img.src = resolveUrl(img.getAttribute("src"), base);
    img.loading = "lazy";
  }
  for (const a of article.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href");
    if (href.startsWith("#")) continue;
    a.href = resolveUrl(href, base);
    a.target = "_blank";
    a.rel = "noopener";
  }
  for (const h of article.querySelectorAll("h1, h2, h3, h4")) h.id = slug(h.textContent);
  return article;
}

/* ------------------------------------------------------------------ shared pieces */

/** The pack's square icon, like a project icon on a mod site: its picture, or its badge if it has none. */
function packIcon(pack, className = "pack-icon") {
  return el("span", { class: className }, pack.thumbnail
    ? el("img", { src: rawUrl(pack.thumbnail), alt: "", loading: "lazy" })
    : bullet(pack, true));
}

function thumbnailImage(pack, className) {
  if (!pack.thumbnail) return el("div", { class: className + " thumb-missing" }, icon("train"));
  return el("img", { class: className, src: rawUrl(pack.thumbnail), alt: pack.title || pack.id, loading: "lazy" });
}

function packUrl(pack, tab) {
  return siteLink(`pack.html?id=${encodeURIComponent(pack.id)}${tab ? "#" + tab : ""}`);
}

function browseUrl(params) {
  const search = new URLSearchParams(params).toString();
  return siteLink("packs.html" + (search ? "?" + search : ""));
}

function tagChip(text, href, kind = "") {
  return href
    ? el("a", { class: `tag ${kind}`, href }, kind === "country" ? icon("globe") : null, text)
    : el("span", { class: `tag ${kind}` }, kind === "country" ? icon("globe") : null, text);
}

function packTags(pack, linked = true) {
  const type = typeOf(pack);
  const chips = [linked
    ? el("a", { class: "tag type", href: browseUrl({ type: type.id }) }, icon(type.icon), type.label)
    : el("span", { class: "tag type" }, icon(type.icon), type.label)];
  if (pack.country) chips.push(tagChip(pack.country, linked && browseUrl({ country: pack.country }), "country"));
  for (const tag of pack.tags) chips.push(tagChip(tag, linked && browseUrl({ tag })));
  return chips;
}

function downloadButton(pack, compact) {
  return el("a", {
    class: compact ? "button primary icon-button" : "button primary",
    href: rawUrl(pack.zip.path),
    download: pack.zip.name,
    title: `Download ${pack.zip.name} (${formatSize(pack.zip.size)})`,
    "aria-label": `Download ${pack.title}`,
  }, icon("download"), compact ? null : el("span", { text: "Download" }));
}

function byline(pack) {
  if (!pack.author.length) return null;
  return el("span", { class: "byline" }, "by ", ...pack.author.flatMap((login, i) => [
    i ? ", " : null,
    el("a", { href: `https://github.com/${encodeURIComponent(login)}`, target: "_blank", rel: "noopener", text: login }),
  ]));
}

/** A pack in a list or grid of results, like a search result on a mod site. */
function packResult(pack) {
  const item = el("article", { class: "result", style: `--line:${pack.color}` },
    el("a", { class: "result-banner", href: packUrl(pack), tabindex: "-1", "aria-hidden": "true" }, thumbnailImage(pack, "thumb")),
    el("a", { class: "result-icon", href: packUrl(pack), tabindex: "-1", "aria-hidden": "true" }, packIcon(pack)),
    el("div", { class: "result-main" },
      el("div", { class: "result-head" },
        el("h3", { class: "result-title" }, el("a", { class: "stretched", href: packUrl(pack), text: pack.title })),
        byline(pack)),
      el("p", { class: "result-summary", text: pack.summary }),
      el("div", { class: "tags" }, packTags(pack, false))),
    el("div", { class: "result-side" },
      el("div", { class: "stats" },
        el("span", { class: "stat", title: "Download size" }, icon("file"), formatSize(pack.zip.size)),
        pack.updated ? el("span", { class: "stat", title: `Updated ${formatDate(pack.updated)}` }, icon("clock"), timeAgo(pack.updated)) : null),
      downloadButton(pack, true)));
  return item;
}

function showError(container, message) {
  container.replaceChildren(el("div", { class: "notice" },
    el("p", { text: message }),
    el("p", {}, el("a", { href: githubUrl("tree", "packs"), text: "Browse the packs folder on GitHub instead" }))));
}

/* ------------------------------------------------------------------ browse page */

const FACETS = [
  { key: "country", label: "Country", values: (p) => (p.country ? [p.country] : []) },
  { key: "tag", label: "Categories", values: (p) => p.tags },
  { key: "mc", label: "Tested on Minecraft", values: (p) => p.minecraft },
];

const SORTS = {
  relevance: { label: "Relevance" },
  updated: { label: "Recently updated", compare: (a, b) => (b.updated || "").localeCompare(a.updated || "") },
  published: { label: "Newest", compare: (a, b) => (b.published || "").localeCompare(a.published || "") },
  name: { label: "Name", compare: (a, b) => a.title.localeCompare(b.title) },
  size: { label: "Download size", compare: (a, b) => b.zip.size - a.zip.size },
};

function relevance(pack, words) {
  const title = searchText(pack.title);
  const meta = searchText(pack.agency, pack.country, pack.city, pack.tags.join(" "));
  return words.reduce((score, w) => score + (title.includes(w) ? 10 : 0) + (meta.includes(w) ? 4 : 0), 0);
}

async function renderBrowse(root) {
  const results = root.querySelector("[data-results]");
  const filters = root.querySelector("[data-filters]");
  const input = root.querySelector("[data-pack-search]");
  const sortSelect = root.querySelector("[data-sort]");
  const count = root.querySelector("[data-pack-count]");
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get("q") || "",
    sort: params.get("sort") || "",
    view: localStorage.getItem("wmtr:view") || "list",
    type: TYPES.some((t) => t.id === params.get("type")) ? params.get("type") : "",
    selected: Object.fromEntries(FACETS.map((f) => [f.key, new Set(params.getAll(f.key))])),
  };
  input.value = state.q;

  for (const [value, { label }] of Object.entries(SORTS)) sortSelect.append(el("option", { value, text: label }));

  let packs;
  try {
    packs = await loadAllPacks();
  } catch (error) {
    showError(results, error.message);
    return;
  }

  // the filter sidebar, built from what the packs say about themselves
  const checkboxes = [];
  filters.replaceChildren(el("div", { class: "filters-head" },
    el("h2", {}, el("button", { class: "filters-toggle", type: "button", "aria-expanded": "false", text: "Filters", onclick: (event) => {
      const open = filters.classList.toggle("open");
      event.currentTarget.setAttribute("aria-expanded", String(open));
    } })),
    el("button", { class: "link-button", type: "button", text: "Clear all", onclick: () => {
      for (const set of Object.values(state.selected)) set.clear();
      for (const box of checkboxes) box.checked = false;
      update();
    } })));
  for (const facet of FACETS) {
    const counts = new Map();
    for (const pack of packs) for (const value of facet.values(pack)) counts.set(value, (counts.get(value) || 0) + 1);
    if (!counts.size) continue;
    const group = el("fieldset", { class: "facet" }, el("legend", { text: facet.label }));
    for (const [value, n] of [...counts].sort((a, b) => a[0].localeCompare(b[0]))) {
      const box = el("input", { type: "checkbox", value });
      box.checked = state.selected[facet.key].has(value);
      box.addEventListener("change", () => {
        state.selected[facet.key][box.checked ? "add" : "delete"](value);
        update();
      });
      checkboxes.push(box);
      group.append(el("label", { class: "facet-option" }, box, el("span", { text: value }), el("span", { class: "facet-count", text: n })));
    }
    filters.append(group);
  }

  // tabs for each kind of add-on, like the project types on a mod site
  const typeTabs = root.querySelector("[data-type-tabs]");
  const typeButtons = [{ id: "", label: "All", icon: "grid" }, ...TYPES].map((type) => {
    const n = type.id ? packs.filter((p) => p.type === type.id).length : packs.length;
    const button = el("button", { class: "type-tab", type: "button", "data-type": type.id },
      icon(type.icon), type.label, el("span", { class: "type-count", text: n }));
    button.addEventListener("click", () => { state.type = type.id; update(); });
    return button;
  });
  typeTabs?.replaceChildren(...typeButtons);

  const viewButtons = root.querySelectorAll("[data-view]");
  for (const button of viewButtons) {
    button.addEventListener("click", () => {
      state.view = button.dataset.view;
      localStorage.setItem("wmtr:view", state.view);
      update();
    });
  }

  function update() {
    state.q = input.value;
    const words = searchWords(state.q);
    const sort = SORTS[state.sort] ? state.sort : words.length ? "relevance" : "updated";
    sortSelect.value = sort;
    for (const button of typeButtons) button.setAttribute("aria-pressed", String(button.dataset.type === state.type));
    const ofType = state.type ? packs.filter((p) => p.type === state.type) : packs;
    let shown = ofType.filter((pack) => words.every((w) => pack.search.includes(w)) &&
      FACETS.every((f) => !state.selected[f.key].size || facet_any(f, pack)));
    function facet_any(f, pack) { return f.values(pack).some((v) => state.selected[f.key].has(v)); }
    shown = sort === "relevance"
      ? shown.sort((a, b) => relevance(b, words) - relevance(a, words) || a.title.localeCompare(b.title))
      : shown.sort(SORTS[sort].compare);

    results.className = `results-list view-${state.view}`;
    for (const button of viewButtons) button.setAttribute("aria-pressed", String(button.dataset.view === state.view));
    const filtered = words.length || FACETS.some((f) => state.selected[f.key].size);
    count.textContent = filtered ? `${shown.length} of ${ofType.length} packs` : `${ofType.length} pack${ofType.length === 1 ? "" : "s"}`;
    const typeLabel = TYPES.find((t) => t.id === state.type);
    const empty = !ofType.length && typeLabel
      ? el("div", { class: "empty" },
          el("p", { text: `No ${typeLabel.label.toLowerCase()} packs yet.` }),
          el("p", { class: "muted" }, "Made one? ", el("a", { href: siteLink("contribute.html"), text: "Add it to the collection" }),
            ", or ", el("a", { href: repoUrl("/issues/new?title=" + encodeURIComponent("Request: ")), target: "_blank", rel: "noopener", text: "request one" }), "."))
      : el("div", { class: "empty" },
          el("p", { text: words.length ? `No packs match "${state.q.trim()}".` : "No packs match these filters." }),
          el("p", { class: "muted" }, "Try fewer filters, or ",
            el("a", { href: repoUrl("/issues/new?title=" + encodeURIComponent("Request: ")), target: "_blank", rel: "noopener", text: "request an add-on" }), "."));
    results.replaceChildren(...(shown.length ? shown.map(packResult) : [empty]));

    const url = new URL(location.href);
    url.search = "";
    if (REF !== "main") url.searchParams.set("ref", REF);
    if (state.type) url.searchParams.set("type", state.type);
    if (state.q.trim()) url.searchParams.set("q", state.q.trim());
    for (const f of FACETS) for (const v of state.selected[f.key]) url.searchParams.append(f.key, v);
    if (state.sort && state.sort !== (words.length ? "relevance" : "updated")) url.searchParams.set("sort", state.sort);
    history.replaceState(null, "", url);
  }

  input.addEventListener("input", update);
  input.addEventListener("keydown", (event) => { if (event.key === "Escape") { input.value = ""; update(); } });
  sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; update(); });
  update();
}

/* ------------------------------------------------------------------ home page */

async function renderHome(root) {
  const latest = root.querySelector("[data-latest]");
  try {
    const packs = await loadAllPacks();
    const countries = new Set(packs.map((p) => p.country).filter(Boolean));
    const tags = new Set(packs.flatMap((p) => p.tags));
    const note = root.querySelector("[data-route-note]");
    if (note) note.textContent = `${packs.length} ${packs.length === 1 ? "pack" : "packs"} so far, from ${countries.size} ${countries.size === 1 ? "country" : "countries"}. Every one is free.`;
    const types = root.querySelector("[data-type-cards]");
    if (types) types.replaceChildren(...TYPES.map((type) => {
      const n = packs.filter((p) => p.type === type.id).length;
      return el("a", { class: "type-card", href: browseUrl({ type: type.id }) }, icon(type.icon),
        el("strong", { text: type.label }), el("span", { class: "muted", text: n ? `${n} ${n === 1 ? "pack" : "packs"}` : "None yet: add the first" }));
    }));
    const recent = [...packs].sort(SORTS.updated.compare).slice(0, 6);
    latest.className = "results-list view-grid";
    latest.replaceChildren(...recent.map(packResult));
    const chips = root.querySelector("[data-browse-chips]");
    if (chips) chips.replaceChildren(
      ...[...countries].sort().map((c) => tagChip(c, browseUrl({ country: c }), "country big")),
      ...[...tags].sort().map((t) => tagChip(t, browseUrl({ tag: t }), "big")));
  } catch (error) {
    showError(latest, error.message);
  }
}

/** A search box that opens the Packs page with what was typed (home page, page not found). */
function setUpSearchForm() {
  const form = document.querySelector("[data-home-search]");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = form.querySelector("input").value.trim();
    location.href = browseUrl(q ? { q } : {});
  });
}

/* ------------------------------------------------------------------ pack page */

const TABS = [
  { id: "description", label: "Description" },
  { id: "gallery", label: "Gallery" },
  { id: "changelog", label: "Changelog" },
  { id: "versions", label: "Versions" },
  { id: "install", label: "Install" },
];

function commitTitle(message) {
  const first = message.split("\n")[0].replace(/^[A-Za-z][\w ]{0,15}:\s+/, "");
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function sidebarCard(title, ...rows) {
  return el("section", { class: "side-card" }, el("h2", { text: title }), ...rows);
}

function detailRow(iconName, label, value) {
  if (!value) return null;
  return el("div", { class: "detail" }, icon(iconName), el("span", { class: "detail-label", text: label }),
    typeof value === "string" ? el("span", { class: "detail-value", text: value }) : value);
}

async function renderPackPage(container) {
  const id = new URLSearchParams(location.search).get("id");
  let pack;
  try {
    const entry = (await listPacks()).find((p) => p.id === id);
    if (!entry) {
      showError(container, "This pack was not found. It may have been renamed or removed.");
      return;
    }
    pack = await loadPack(entry);
  } catch (error) {
    showError(container, error.message);
    return;
  }
  document.title = `${pack.title} · ${SITE_NAME}`;
  reportLocation();
  document.querySelector('meta[name="description"]')?.setAttribute("content", pack.summary);
  // search engines index each pack under its own address
  document.querySelector('link[rel="canonical"]')?.setAttribute("href",
    `https://worldmtr.pages.dev/pack?id=${encodeURIComponent(pack.id)}`);

  // header
  const copyButton = el("button", { class: "button icon-button", type: "button", title: "Copy link to this pack", "aria-label": "Copy link" }, icon("link"));
  copyButton.addEventListener("click", async () => {
    await navigator.clipboard?.writeText(shareLink(false));
    copyButton.replaceChildren(icon("check"));
    setTimeout(() => copyButton.replaceChildren(icon("link")), 1500);
  });
  container.style.setProperty("--line", pack.color);
  const header = el("header", { class: "project-header" },
    packIcon(pack, "pack-icon big"),
    el("div", { class: "project-info" },
      el("div", { class: "project-name" },
        el("h1", { text: pack.title })),
      el("p", { class: "lead", text: pack.summary }),
      el("div", { class: "project-stats" },
        el("span", { class: "stat" }, icon("file"), formatSize(pack.zip.size)),
        pack.updated ? el("span", { class: "stat", title: formatDate(pack.updated) }, icon("clock"), "Updated " + timeAgo(pack.updated)) : null,
        el("div", { class: "tags" }, packTags(pack)))),
    el("div", { class: "project-actions" },
      el("a", { class: "button primary big", href: rawUrl(pack.zip.path), download: pack.zip.name },
        icon("download"), el("span", { text: "Download" })),
      el("a", { class: "button icon-button", href: githubUrl("tree", pack.folder), target: "_blank", rel: "noopener", title: "View on GitHub", "aria-label": "View on GitHub" }, icon("github")),
      copyButton));

  // tabs
  const tabBar = el("nav", { class: "tabs", role: "tablist" });
  const panel = el("div", { class: "tab-panel", role: "tabpanel" });
  const counts = { gallery: pack.images.length, changelog: pack.history.length };
  for (const tab of TABS) {
    tabBar.append(el("a", { class: "tab", href: "#" + tab.id, role: "tab", "data-tab": tab.id },
      tab.label, counts[tab.id] ? el("span", { class: "tab-count", text: counts[tab.id] }) : null));
  }

  const sidebar = el("aside", { class: "project-sidebar" },
    sidebarCard("Compatibility",
      pack.minecraft.length ? el("div", { class: "compat" }, el("h3", { text: "Tested on Minecraft" }),
        el("div", { class: "tags" }, pack.minecraft.map((v) => tagChip(v)))) : null,
      el("div", { class: "compat" }, el("h3", { text: "Requires" }),
        el("div", { class: "tags" }, tagChip(`MTR ${pack.mtr || "4"}${pack.mtr ? "+" : ""}`), tagChip("Resource pack")))),
    sidebarCard("Links",
      el("a", { class: "side-link", href: githubUrl("tree", pack.folder), target: "_blank", rel: "noopener" }, icon("github"), "Source files"),
      el("a", { class: "side-link", href: repoUrl("/issues/new?title=" + encodeURIComponent(`${pack.title}: `)), target: "_blank", rel: "noopener" }, icon("bug"), "Report an issue"),
      el("a", { class: "side-link", href: siteLink("install.html") }, icon("download"), "How to install")),
    pack.author.length ? sidebarCard("Creators", ...pack.author.map((login) =>
      el("a", { class: "creator", href: `https://github.com/${encodeURIComponent(login)}`, target: "_blank", rel: "noopener" },
        el("img", { src: `https://github.com/${encodeURIComponent(login)}.png?size=64`, alt: "", width: 32, height: 32, loading: "lazy" }), login))) : null,
    sidebarCard("Details",
      detailRow(typeOf(pack).icon, "Type", typeOf(pack).label),
      detailRow("globe", "Where", [pack.city, pack.country].filter(Boolean).join(", ")),
      detailRow("train", "Agency", pack.agency),
      detailRow("file", "License", el("a", { class: "detail-value", href: repoUrl("/blob/main/LICENSE"), target: "_blank", rel: "noopener", text: pack.license })),
      detailRow("clock", "Published", pack.published && formatDate(pack.published)),
      detailRow("clock", "Updated", pack.updated && formatDate(pack.updated))));

  container.replaceChildren(header, el("div", { class: "project-layout" }, el("div", { class: "project-main" }, tabBar, panel), sidebar));

  const views = {
    description: () => renderMarkdown(pack.body, pack.folder, (tokens) => {
      // without the title and first paragraph (the header shows them),
      // and without the "Download:" and "Works with:" lines (the button and sidebar replace them)
      let droppedTitle = false, droppedSummary = false;
      return tokens.filter((token) => {
        if (!droppedTitle && token.type === "heading" && token.depth === 1) return !(droppedTitle = true);
        if (token.type === "paragraph" && /^\*\*(Download|Works with):\*\*/.test(token.raw.trim())) return false;
        if (!droppedSummary && token.type === "paragraph" && !/^(!\[|\*\*)/.test(token.raw.trim())) return !(droppedSummary = true);
        return true;
      });
    }),
    gallery: () => galleryView(pack),
    changelog: () => changelogView(pack),
    versions: () => versionsView(pack),
    install: () => installView(pack),
  };

  function show() {
    const id = location.hash.slice(1);
    const tab = TABS.some((t) => t.id === id) ? id : "description";
    for (const a of tabBar.children) a.setAttribute("aria-selected", String(a.dataset.tab === tab));
    const content = views[tab]();
    if (content instanceof Promise) {
      panel.replaceChildren(el("p", { class: "loading", text: "Loading…" }));
      content.then((node) => panel.replaceChildren(node)).catch((error) => showError(panel, error.message));
    } else {
      panel.replaceChildren(content);
    }
  }
  window.addEventListener("hashchange", () => {
    if (TABS.some((t) => "#" + t.id === location.hash)) show();
  });
  show();
}

function galleryView(pack) {
  if (!pack.images.length) return el("p", { class: "empty muted", text: "This pack has no pictures yet." });
  const lightbox = openLightbox.bind(null, pack.images);
  return el("div", { class: "gallery" }, pack.images.map((image, i) =>
    el("figure", { class: "gallery-item" },
      el("button", { type: "button", onclick: () => lightbox(i), "aria-label": `View ${image.alt || "picture"}` },
        el("img", { src: image.src, alt: image.alt, loading: "lazy" })),
      image.alt ? el("figcaption", { text: image.alt }) : null)));
}

function openLightbox(images, start) {
  let index = start;
  const img = el("img", { alt: "" });
  const caption = el("p", { class: "lightbox-caption" });
  const counter = el("span", { class: "lightbox-counter" });
  const dialog = el("dialog", { class: "lightbox" },
    el("button", { class: "lightbox-close", type: "button", "aria-label": "Close", onclick: () => dialog.close() }, icon("close")),
    el("button", { class: "lightbox-nav prev", type: "button", "aria-label": "Previous", onclick: () => go(-1) }, icon("left")),
    el("figure", {}, img, el("figcaption", {}, caption, counter)),
    el("button", { class: "lightbox-nav next", type: "button", "aria-label": "Next", onclick: () => go(1) }, icon("right")));
  function go(step) {
    index = (index + step + images.length) % images.length;
    img.src = images[index].src;
    img.alt = images[index].alt;
    caption.textContent = images[index].alt;
    counter.textContent = `${index + 1} / ${images.length}`;
  }
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => dialog.remove());
  go(0);
  document.body.append(dialog);
  dialog.showModal();
}

function changelogView(pack) {
  if (!pack.history.length) {
    return el("p", { class: "empty muted" }, "The change history could not be loaded. ",
      el("a", { href: repoUrl(`/commits/${REF}/${encodePath(pack.zip.path)}`), target: "_blank", rel: "noopener", text: "See it on GitHub" }), ".");
  }
  const days = new Map();
  for (const c of pack.history) {
    const day = formatDate(c.date);
    if (!days.has(day)) days.set(day, []);
    days.get(day).push(c);
  }
  return el("div", { class: "changelog" }, [...days].map(([day, commits]) =>
    el("section", { class: "changelog-day" },
      el("h3", { text: day }),
      el("ul", {}, commits.map((c) => el("li", {},
        el("span", { text: commitTitle(c.message) }), " ",
        el("a", { class: "sha", href: c.url, target: "_blank", rel: "noopener", text: c.sha.slice(0, 7) })))))));
}

async function versionsView(pack) {
  const commits = pack.history;
  if (!commits.length) return el("p", { class: "empty muted", text: "No versions found." });
  // name each upload of the zip by its date; several on one day get .2, .3...
  const perDay = new Map();
  const named = [...commits].reverse().map((c) => {
    const d = new Date(c.date);
    const day = `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${String(d.getUTCDate()).padStart(2, "0")}`;
    const n = (perDay.get(day) || 0) + 1;
    perDay.set(day, n);
    return { ...c, name: n > 1 ? `${day}.${n}` : day };
  }).reverse();
  const table = el("table", { class: "versions" },
    el("thead", {}, el("tr", {}, el("th", { text: "Version" }), el("th", { text: "Changes" }), el("th", { text: "Published" }), el("th", { text: "" }))),
    el("tbody", {}, named.map((v, i) => el("tr", {},
      el("td", {}, el("strong", { text: v.name }), i === 0 ? el("span", { class: "latest", text: "Latest" }) : null,
        ),
      el("td", { class: "version-changes" }, el("a", { href: v.url, target: "_blank", rel: "noopener", text: commitTitle(v.message) })),
      el("td", { class: "muted nowrap", title: formatDate(v.date), text: timeAgo(v.date) }),
      el("td", {}, el("a", { class: "button icon-button" + (i === 0 ? " primary" : ""), href: rawUrl(pack.zip.path, v.sha), download: pack.zip.name, title: `Download ${v.name}`, "aria-label": `Download ${v.name}` }, icon("download")))))));
  return el("div", {}, el("p", { class: "muted small", text: "Every time the pack's zip changed. Older versions stay downloadable, but only the latest one gets fixes." }), el("div", { class: "table-scroll" }, table));
}

function installView(pack) {
  return el("div", { class: "markdown" },
    el("ol", { class: "steps" },
      el("li", {}, el("strong", { text: "Install MTR. " }), `This pack needs Minecraft Transit Railway ${pack.mtr ? pack.mtr + " or newer" : "4"}` +
        (pack.minecraft.length ? `. It was tested on Minecraft ${pack.minecraft.join(", ")}.` : ".")),
      el("li", {}, el("strong", { text: "Download the pack. " }), "Keep it as a ",
        el("code", { text: pack.zip.name }), " file: do not unzip it.", el("br"),
        el("a", { class: "button primary inline", href: rawUrl(pack.zip.path), download: pack.zip.name }, icon("download"), `Download ${formatSize(pack.zip.size)}`)),
      el("li", {}, el("strong", { text: "Put it in your resource packs folder. " }),
        "In game, open Options → Resource Packs → Open Pack Folder, and move the zip there."),
      el("li", {}, el("strong", { text: "Turn it on. " }),
        "Move the pack to the Selected side and press Done. If Minecraft says it was made for another version, choose Yes: it still works."),
      el("li", {}, el("strong", { text: "Use it. " }), pack.type === "vehicles"
        ? "The new vehicles appear in MTR's vehicle list when you set up a siding in your depot."
        : "The new items appear in MTR's own lists for them, next to the built-in ones.")),
    el("p", {}, "Stuck? See the ", el("a", { href: siteLink("install.html#troubleshooting"), text: "full install guide and troubleshooting" }), "."));
}

/* ------------------------------------------------------------------ markdown pages (contribute) */

async function renderMarkdownPage(container) {
  const path = container.dataset.markdownPage;
  try {
    const response = await fetch(rawUrl(path));
    if (!response.ok) throw new Error(`Could not load ${path} from GitHub (error ${response.status}).`);
    const markdown = await response.text();
    const article = renderMarkdown(markdown, path.includes("/") ? path.replace(/\/[^/]*$/, "") : "",
      (tokens) => tokens.filter((t, i) => !(i === tokens.findIndex((x) => x.type === "heading") && t.depth === 1)));
    // section links in the side
    const toc = document.querySelector("[data-toc]");
    if (toc) {
      toc.replaceChildren(...[...article.querySelectorAll("h2")].map((h) =>
        el("a", { class: "side-link", href: "#" + h.id, text: h.textContent })));
    }
    container.replaceChildren(article);
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  } catch (error) {
    showError(container, error.message);
  }
}

/* ------------------------------------------------------------------ inside the short-address frame */
// The site can be shown full-window inside a frame on a short address. When it is, it tells that page where
// it is after every move, so the address bar and tab title follow, and it learns the short address for "Copy link".

const FRAMED = window.parent !== window;
let frameBase = null; // the short address, e.g. https://worldmtr.pages.dev/, sent by the frame page

/** This page's address, written as the short address when the site is framed. */
function shareLink(withHash = true) {
  const url = new URL(location.href);
  if (!withHash) url.hash = "";
  if (!frameBase) return url.href;
  // install.html becomes <short address>/install, keeping ?id=… and #…
  const page = (url.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
  return frameBase + (page === "index" ? "" : page) + url.search + url.hash;
}

function reportLocation() {
  if (FRAMED) parent.postMessage({ type: "wmtr:location", href: location.href, title: document.title }, "*");
}

function setUpFrame() {
  if (!FRAMED) return;
  window.addEventListener("message", (event) => {
    const data = event.data;
    if (event.source === parent && data?.type === "wmtr:frame" && /^https:\/\/[^\s]+$/.test(data.base || "")) frameBase = data.base;
  });
  const replace = history.replaceState.bind(history);
  history.replaceState = (...args) => { replace(...args); reportLocation(); };
  window.addEventListener("hashchange", reportLocation);
  // other sites refuse to open inside a frame, so links that leave the site open in a new tab
  document.addEventListener("click", (event) => {
    const a = event.target.closest?.("a[href]");
    if (!a || a.target || a.hasAttribute("download")) return;
    if (new URL(a.href, location.href).origin !== location.origin) {
      a.target = "_blank";
      a.rel = "noopener";
    }
  }, true);
  reportLocation();
}

/* ------------------------------------------------------------------ every page */

function setUpHeader() {
  const page = location.pathname.split("/").pop() || "index.html";
  const current = page === "pack.html" ? "packs.html" : page;
  for (const a of document.querySelectorAll("[data-page]")) {
    if (a.dataset.page === current && a.closest(".nav")) a.setAttribute("aria-current", "page");
    if (a.dataset.page.endsWith(".html")) a.href = siteLink(a.getAttribute("href"));
  }
  const brand = document.querySelector(".brand");
  if (brand) brand.href = siteLink("index.html");

  const toggle = document.querySelector("[data-theme-toggle]");
  if (toggle) {
    const paint = () => {
      const dark = document.documentElement.dataset.theme !== "light";
      toggle.replaceChildren(icon(dark ? "sun" : "moon"));
      toggle.title = dark ? "Switch to light theme" : "Switch to dark theme";
      toggle.setAttribute("aria-label", toggle.title);
    };
    toggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("wmtr:theme", next);
      paint();
    });
    paint();
  }

  // "/" jumps to the search box
  document.addEventListener("keydown", (event) => {
    const input = document.querySelector("[data-pack-search], [data-home-search] input");
    if (event.key === "/" && input && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      event.preventDefault();
      input.focus();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setUpFrame();
  setUpSearchForm();
  setUpHeader();
  const home = document.querySelector("[data-home]");
  if (home) renderHome(home);
  const browse = document.querySelector("[data-browse]");
  if (browse) renderBrowse(browse);
  const page = document.querySelector("[data-pack-page]");
  if (page) renderPackPage(page);
  const markdownPage = document.querySelector("[data-markdown-page]");
  if (markdownPage) renderMarkdownPage(markdownPage);
});
