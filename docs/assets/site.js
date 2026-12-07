// American MTR Resourcepacks website.
// Every pack is a folder in packs/ of the repository: a .zip, README.md and thumbnail.png (or .jpg/.webp).
// The list is read live from GitHub, so a merged pack shows up here without rebuilding the site.

const REPO = { owner: "TonyD365", name: "American-MTR-Resourcepacks" };
const REF = new URLSearchParams(location.search).get("ref") || "main"; // ?ref=branch previews another branch
const CACHE_MINUTES = 10;

const encodePath = (path) => path.split("/").map(encodeURIComponent).join("/");
const rawUrl = (path) => `https://raw.githubusercontent.com/${REPO.owner}/${REPO.name}/${REF}/${encodePath(path)}`;
const githubUrl = (kind, path) => `https://github.com/${REPO.owner}/${REPO.name}/${kind}/${REF}/${encodePath(path)}`;

/** Keep ?ref= on links inside the site. */
function siteLink(href) {
  if (REF === "main") return href;
  return href + (href.includes("?") ? "&" : "?") + "ref=" + encodeURIComponent(REF);
}

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
  return Math.max(1, Math.round(bytes / 1024)) + " KB";
}

function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) if (child) node.append(child);
  return node;
}

/** All packs: [{id, folder, zip: {name, path, size}, thumbnail, readme}], from one GitHub API call. */
async function listPacks() {
  const key = `packs:${REF}`;
  const cached = JSON.parse(sessionStorage.getItem(key) || "null");
  if (cached && Date.now() - cached.time < CACHE_MINUTES * 60 * 1000) return cached.packs;

  const response = await fetch(
    `https://api.github.com/repos/${REPO.owner}/${REPO.name}/git/trees/${encodeURIComponent(REF)}?recursive=1`);
  if (!response.ok) {
    throw new Error(response.status === 403 || response.status === 429
      ? "GitHub is limiting requests right now. Please try again in a few minutes."
      : `Could not read the pack list from GitHub (error ${response.status}).`);
  }
  const tree = (await response.json()).tree || [];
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
  const packs = [...folders.values()].filter((p) => p.zip).sort((a, b) => a.id.localeCompare(b.id));
  sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), packs }));
  return packs;
}

/** The pack page's markdown, with its title and first paragraph pulled out for cards. */
async function readPack(pack) {
  let markdown = "";
  if (pack.readme) {
    const response = await fetch(rawUrl(pack.readme));
    if (response.ok) markdown = await response.text();
  }
  const lines = markdown.split(/\r?\n/);
  const heading = lines.findIndex((line) => /^#\s+/.test(line));
  const title = heading >= 0 ? lines[heading].replace(/^#\s+/, "").trim() : pack.id.replace(/-/g, " ");
  let summary = "";
  for (const line of lines.slice(heading + 1)) {
    const text = line.trim();
    if (!text) { if (summary) break; continue; }
    if (/^(#|!\[|\*\*|\||>|-|\d+\.)/.test(text)) { if (summary) break; continue; }
    summary += (summary ? " " : "") + text;
  }
  summary = summary.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "");
  return { title, summary, markdown };
}

function thumbnailImage(pack, title, className) {
  if (!pack.thumbnail) return el("div", { class: className + " thumb-missing", text: "No picture" });
  return el("img", { class: className, src: rawUrl(pack.thumbnail), alt: title, loading: "lazy" });
}

async function packCard(pack) {
  const card = el("a", { class: "card", href: siteLink(`pack.html?id=${encodeURIComponent(pack.id)}`) });
  const body = el("div", { class: "card-body" });
  const titleNode = el("h3", { text: pack.id.replace(/-/g, " ") });
  const summaryNode = el("p", { class: "card-summary" });
  const meta = el("p", { class: "card-meta", text: `${pack.zip.name} · ${formatSize(pack.zip.size)}` });
  body.append(titleNode, summaryNode, meta);
  const thumbSlot = el("div", { class: "card-thumb" }, thumbnailImage(pack, pack.id, "thumb"));
  card.append(thumbSlot, body);
  readPack(pack).then(({ title, summary }) => {
    titleNode.textContent = title;
    summaryNode.textContent = summary;
    const img = thumbSlot.querySelector("img");
    if (img) img.alt = title;
  });
  return card;
}

function showError(container, message) {
  container.replaceChildren(el("div", { class: "notice" },
    el("p", { text: message }),
    el("p", {}, el("a", { href: githubUrl("tree", "packs"), text: "Browse the packs folder on GitHub instead" }))));
}

async function renderPackGrid(container, limit) {
  try {
    let packs = await listPacks();
    if (limit) packs = packs.slice(0, limit);
    if (!packs.length) {
      container.replaceChildren(el("p", { class: "muted", text: "No packs yet." }));
      return;
    }
    container.replaceChildren(...(await Promise.all(packs.map(packCard))));
  } catch (error) {
    showError(container, error.message);
  }
}

/** Make the README's relative links and pictures point at the files in the repository. */
function fixLinks(root, pack) {
  for (const img of root.querySelectorAll("img[src]")) {
    const src = img.getAttribute("src");
    if (!/^[a-z]+:|^\/\//i.test(src)) img.src = rawUrl(`${pack.folder}/${src.replace(/^\.\//, "")}`);
    img.loading = "lazy";
  }
  for (const a of root.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href");
    if (href.startsWith("#")) continue;
    if (!/^[a-z]+:|^\/\//i.test(href)) {
      const path = `${pack.folder}/${href.replace(/^\.\//, "")}`;
      a.href = /\.(zip|png|jpe?g|webp|gif)$/i.test(href) ? rawUrl(path) : githubUrl("blob", path);
    }
    a.target = "_blank";
    a.rel = "noopener";
  }
}

async function renderPackPage(container) {
  const id = new URLSearchParams(location.search).get("id");
  try {
    const pack = (await listPacks()).find((p) => p.id === id);
    if (!pack) {
      showError(container, "This pack was not found. It may have been renamed or removed.");
      return;
    }
    const { title, summary, markdown } = await readPack(pack);
    document.title = `${title} · American MTR Resourcepacks`;

    const download = el("a", { class: "button primary", href: rawUrl(pack.zip.path), download: pack.zip.name },
      el("span", { text: "Download" }), el("small", { text: `${pack.zip.name} · ${formatSize(pack.zip.size)}` }));
    const source = el("a", { class: "button", href: githubUrl("tree", pack.folder), target: "_blank", rel: "noopener",
      text: "View on GitHub" });
    const hero = el("section", { class: "pack-hero" },
      el("div", { class: "pack-hero-picture" }, thumbnailImage(pack, title, "thumb-large")),
      el("div", { class: "pack-hero-text" },
        el("a", { class: "back", href: siteLink("packs.html"), text: "← All packs" }),
        el("h1", { text: title }),
        summary ? el("p", { class: "lead", text: summary }) : null,
        el("div", { class: "actions" }, download, source),
        el("p", { class: "muted small", text: "Put the zip in .minecraft/resourcepacks without unzipping it, enable it in game, then press F3 + T." })));

    // the page body: the README without its title and first paragraph, which the hero already shows
    // and without the "Download:" line, which the button replaces
    const tokens = marked.lexer(markdown);
    let droppedTitle = false, droppedSummary = !summary;
    const kept = tokens.filter((token) => {
      if (!droppedTitle && token.type === "heading" && token.depth === 1) return !(droppedTitle = true);
      if (token.type === "paragraph" && /^\*\*Download:\*\*/.test(token.raw.trim())) return false;
      if (!droppedSummary && token.type === "paragraph" && !/^(!\[|\*\*)/.test(token.raw.trim())) {
        return !(droppedSummary = true);
      }
      return true;
    });
    kept.links = tokens.links;
    const article = el("article", { class: "markdown" });
    article.innerHTML = DOMPurify.sanitize(marked.parser(kept));
    fixLinks(article, pack);
    container.replaceChildren(hero, article);
  } catch (error) {
    showError(container, error.message);
  }
}

function markCurrentNav() {
  const page = location.pathname.split("/").pop() || "index.html";
  const current = page === "pack.html" ? "packs.html" : page;
  for (const a of document.querySelectorAll(".nav a[data-page]")) {
    if (a.dataset.page === current) a.setAttribute("aria-current", "page");
    if (a.dataset.page.endsWith(".html")) a.href = siteLink(a.dataset.page);
  }
  const brand = document.querySelector(".brand");
  if (brand) brand.href = siteLink("index.html");
}

document.addEventListener("DOMContentLoaded", () => {
  markCurrentNav();
  const grid = document.querySelector("[data-pack-grid]");
  if (grid) renderPackGrid(grid, Number(grid.dataset.limit) || 0);
  const page = document.querySelector("[data-pack-page]");
  if (page) renderPackPage(page);
});
