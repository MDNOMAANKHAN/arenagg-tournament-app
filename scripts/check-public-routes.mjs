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

const readSource = (relativePath) => readFile(path.join(root, relativePath), "utf8");
const lifecycle = await readSource("src/lib/format.ts");
const tournamentDetail = await readSource("src/app/(site)/tournaments/[id]/page.tsx");
const registerPage = await readSource("src/app/(site)/register/[id]/page.tsx");
const confirmationPage = await readSource("src/app/(site)/registration/[code]/page.tsx");
const registerForm = await readSource("src/components/RegisterForm.tsx");
const rootLayout = await readSource("src/app/layout.tsx");
const publicLayout = await readSource("src/app/(site)/layout.tsx");
const homepage = await readSource("src/app/(site)/page.tsx");
const nextConfig = await readSource("next.config.js");

if (!lifecycle.includes("t.status === 'open' && left > 0 && hasValidStartTime && !hasStarted")) {
  failures.push("Registration eligibility must fail closed for non-open, full, invalid-date, or already-started tournaments");
}
if (!tournamentDetail.includes("slotInfo(t)") || !tournamentDetail.includes("s.canRegister")) {
  failures.push("Tournament detail page must use the shared registration eligibility helper");
}
if (!registerPage.includes("slotInfo(t)") || !registerPage.includes("s.canRegister ?") || !registerPage.includes("<RegisterForm")) {
  failures.push("Registration page must render the form only when the shared eligibility helper allows it");
}
if (!confirmationPage.includes("robots: { index: false")) {
  failures.push("Registration confirmation pages must remain noindex");
}
if (!rootLayout.includes('metadataBase: new URL(siteUrl)') || !rootLayout.includes('<html lang="en-IN">')) {
  failures.push("Root metadata must define the canonical site base and document language");
}
if (!publicLayout.includes('href="#main-content"') || !publicLayout.includes('aria-label="Footer navigation"')) {
  failures.push("Public layout must retain the skip link and labelled footer navigation");
}
if (!/\b(sm|md|lg|xl):/.test(homepage) || !registerForm.includes("sm:grid-cols-2")) {
  failures.push("Homepage and registration form must retain responsive layout breakpoints");
}
if (!nextConfig.includes("formats: ['image/avif', 'image/webp']")) {
  failures.push("Next.js image delivery must retain AVIF/WebP optimization formats");
}
if (!registerForm.includes("fetch('/api/register'")) {
  failures.push("Registration form submission handler was not found; review registration flow manually");
}

const homeTitle = homepage.match(/title:\s*"([^"]+)"/)?.[1] ?? "";
const homeDescription = homepage.match(/description:\s*\n\s*"([^"]+)"/)?.[1] ?? "";
if (!homeTitle || homeTitle.length > 60) {
  failures.push("Homepage SEO title must be present and no longer than 60 characters");
}
if (!homeDescription || homeDescription.length < 70 || homeDescription.length > 160) {
  failures.push("Homepage meta description must be present and between 70 and 160 characters");
}
assert.ok(routes.has("/"), "Homepage route must exist");
assert.ok(sitemapPaths.includes("/"), "Public homepage must be included in the sitemap");
assert.ok(!nextConfig.includes("source: '/',\n        destination: '/login'"), "Homepage must not redirect visitors to login");
assert.ok(checkedLinks > 0, "Public source should contain internal links");

if (failures.length) {
  console.error("Public route checks failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Public route checks passed: ${checkedLinks} static internal links and ${sitemapPaths.length} sitemap routes checked.`);
}
