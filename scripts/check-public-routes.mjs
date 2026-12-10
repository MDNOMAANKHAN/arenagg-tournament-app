import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const appRoot = path.join(root, "src", "app");
const publicRoot = path.join(appRoot, "(site)");
const failures = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

function routeFromPage(file) {
  let relative = path.relative(appRoot, path.dirname(file)).split(path.sep);
  relative = relative.filter((segment) => !(segment.startsWith("(") && segment.endsWith(")")));
  return "/" + relative.join("/");
}

function matchesRoute(candidate, route) {
  const a = candidate.split("/").filter(Boolean);
  const b = route.split("/").filter(Boolean);
  if (a.length !== b.length) return false;
  return b.every((segment, index) =>
    (segment.startsWith("[") && segment.endsWith("]")) || segment === a[index]
  );
}

const allFiles = await walk(appRoot);
const pageFiles = allFiles.filter((file) => path.basename(file) === "page.tsx");
const routes = new Set(pageFiles.map(routeFromPage));
const redirects = new Set(["/privacy-policy"]); // configured permanent redirect in next.config.js
const publicFiles = await walk(publicRoot);
let checkedLinks = 0;

for (const file of publicFiles.filter((name) => /\.(tsx|ts|jsx|js)$/.test(name))) {
  const source = await readFile(file, "utf8");
  const staticHref = /\bhref\s*=\s*["'](\/[^"'#?]*)/g;
  for (const match of source.matchAll(staticHref)) {
    const href = match[1].replace(/\/$/, "") || "/";
    if (href.startsWith("/#")) continue;
    checkedLinks += 1;
    if (!redirects.has(href) && ![...routes].some((route) => matchesRoute(href, route))) {
      failures.push(`${path.relative(root, file)}: internal href "${href}" has no matching app page or configured redirect`);
    }
  }
}

const sitemapFile = path.join(appRoot, "sitemap.ts");
const sitemap = await readFile(sitemapFile, "utf8");
const sitemapPaths = [
  ...(/url:\s*siteUrl/.test(sitemap) ? ["/"] : []),
  ...[...sitemap.matchAll(/\$\{siteUrl\}(\/[^'`"]*)?/g)]
    .map((match) => (match[1] || "/").replace(/\/$/, "") || "/"),
];
const privatePrefixes = ["/admin", "/api", "/register", "/registration", "/track", "/privacy-request"];

for (const route of sitemapPaths) {
  if (privatePrefixes.some((prefix) => route === prefix || route.startsWith(prefix + "/"))) {
    failures.push(`Private or transactional route appears in sitemap: ${route}`);
  }
  if (![...routes].some((pageRoute) => matchesRoute(route, pageRoute))) {
    failures.push(`Sitemap route "${route}" has no matching app page`);
  }
}

assert.ok(routes.has("/"), "Homepage route must exist");
assert.ok(sitemapPaths.includes("/"), "Sitemap must include the homepage");
assert.ok(checkedLinks > 0, "Public source should contain internal links");

if (failures.length) {
  console.error("Public route checks failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Public route checks passed: ${checkedLinks} static internal links and ${sitemapPaths.length} sitemap routes checked.`);
}
