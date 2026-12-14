// Weigh the first load of every route: initial JavaScript (raw, gzip and
// transferred), font files, LCP and CLS on a slow connection with the cache
// off, plus the characters and OpenType features each font is actually used
// for and one screenshot per page for the pixel diff.
//
//   node perf.cjs run perf.config.cjs before    -> out/web-performance/before/
//   node perf.cjs run perf.config.cjs after     -> out/web-performance/after/
//   node perf.cjs compare before after          -> out/web-performance/compare/
//   node perf.cjs login perf.config.cjs         -> saves config.storageState
//
// `login` opens a browser at baseURL for the user to sign in themselves, then
// saves the session to the storageState file. The password stays in the
// browser and never passes through this script or the agent running it.
//
// Measure a production build served locally (`vite preview`, `next start`,
// `astro preview`), never the dev server. Needs `npm i -D playwright-core` and
// Google Chrome (CHROME_PATH= for another build).
//
// Config (perf.config.cjs):
//
//   module.exports = {
//     baseURL: "http://localhost:4173",
//     routes: ["/", "/pricing", "/projects"],
//     storageState: "auth.json",          // optional: a signed-in session
//     network: "slow4g",                  // "slow4g" | "3g" | false
//     runs: 3,                            // loads per route and width; the median one is reported
//     settle: 2000,                       // ms to keep watching after the load settles
//     widths: { mobile: [390, 844], desktop: [1440, 900] },  // optional
//   };
//
// Bytes are exact. LCP moves between runs, so it is the median of `runs` and
// the report shows its range. Page text is never copied into the report: it
// lists counts and code points, and the characters themselves stay in
// report.json.
//
// Env: CHROME_PATH, HEADED=1
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.join(process.cwd(), "out", "web-performance");

// DevTools' presets. Throughput is in bytes per second.
const NETWORK = {
  slow4g: { latency: 562.5, downloadThroughput: (1.6 * 1024 * 1024 * 0.9) / 8, uploadThroughput: (750 * 1024 * 0.9) / 8 },
  "3g": { latency: 2000, downloadThroughput: (500 * 1024 * 0.8) / 8, uploadThroughput: (500 * 1024 * 0.8) / 8 },
};
const DEFAULT_WIDTHS = { mobile: [390, 844], desktop: [1440, 900] };
// Per-channel difference that still counts as the same pixel (colour rounding).
const PIXEL_TOLERANCE = 2;
// Computed-style properties that switch OpenType features or variable axes on.
const FEATURE_PROPS = ["fontFeatureSettings", "fontVariantNumeric", "fontVariantLigatures", "fontVariantCaps", "fontVariantEastAsian", "fontVariantPosition", "fontVariationSettings", "fontKerning"];
// Past this the canvas cannot hold the page, so the diff says so instead of guessing.
const MAX_DIFF_PIXELS = 100e6;

const slug = (s) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "home";
const kb = (n) => (n == null ? "-" : (n / 1024).toFixed(1) + " KB");
const median = (xs) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };

// Runs in the page before any of its scripts.
function observe() {
  window.__lcp = null;
  window.__shifts = [];
  // Elements are named by selector only, never by their text: a page can render
  // anyone's content and the report is read by an agent.
  const describe = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += "#" + el.id;
    const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3) : [];
    return cls.length ? s + "." + cls.join(".") : s;
  };
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) window.__lcp = { t: Math.round(e.startTime), size: e.size, url: e.url || "", node: e.element ? describe(e.element) : "" };
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) window.__shifts.push({ t: e.startTime, value: e.value, afterInput: e.hadRecentInput });
  }).observe({ type: "layout-shift", buffered: true });
}

// The characters each font is used for, grouped by family, weight and style,
// with the font features that text asks for. Over-including is safe for a
// subset; under-including is not, so nothing is skipped as "hidden".
function collectText(FEATURE_PROPS) {
  const groups = {};
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    if (!el || !node.nodeValue.trim() || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) continue;
    const cs = getComputedStyle(el);
    const family = cs.fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, "");
    const key = `${family}|${cs.fontWeight}|${cs.fontStyle}`;
    const g = (groups[key] ||= { family, weight: cs.fontWeight, style: cs.fontStyle, chars: new Set(), features: new Set() });
    let text = node.nodeValue;
    if (cs.textTransform === "uppercase") text = text.toUpperCase();
    else if (cs.textTransform === "lowercase") text = text.toLowerCase();
    else if (cs.textTransform === "capitalize") text += text.toUpperCase();
    for (const ch of text) g.chars.add(ch);
    for (const prop of FEATURE_PROPS) {
      if (cs[prop] && cs[prop] !== "normal") g.features.add(`${prop}: ${cs[prop]}`);
    }
  }
  // Text that is not a text node: input values and placeholders, select options.
  for (const el of document.querySelectorAll("input, textarea, option")) {
    const text = (el.placeholder || "") + (el.tagName === "OPTION" ? el.textContent : el.value || "");
    if (!text) continue;
    const cs = getComputedStyle(el);
    const family = cs.fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, "");
    const key = `${family}|${cs.fontWeight}|${cs.fontStyle}`;
    const g = (groups[key] ||= { family, weight: cs.fontWeight, style: cs.fontStyle, chars: new Set(), features: new Set() });
    for (const ch of text) g.chars.add(ch);
  }
  const faces = [...document.fonts].map((f) => ({ family: f.family.replace(/^["']|["']$/g, ""), weight: f.weight, style: f.style, unicodeRange: f.unicodeRange, status: f.status }));
  return {
    text: Object.values(groups).map((g) => ({ family: g.family, weight: g.weight, style: g.style, chars: [...g.chars].sort().join(""), features: [...g.features] })),
    faces,
  };
}

// CLS as Chrome scores it: the largest session window of shifts without recent input.
function cls(shifts) {
  let best = 0, sum = 0, start = -Infinity, last = -Infinity;
  for (const s of shifts.filter((s) => !s.afterInput)) {
    if (s.t - last > 1000 || s.t - start > 5000) { sum = 0; start = s.t; }
    sum += s.value; last = s.t;
    best = Math.max(best, sum);
  }
  return Number(best.toFixed(4));
}

// A URL as the report names it: the path for the app's own files, host and path for anyone else's.
function short(url, base) {
  if (url.startsWith("data:")) return "data:";
  try {
    const u = new URL(url);
    return u.host === new URL(base).host ? u.pathname : u.host + u.pathname;
  } catch { return url.slice(0, 80); }
}

async function once(browser, config, route, [widthName, [width, height]], screenshotFile) {
  const mobile = widthName === "mobile";
  const ctx = await browser.newContext({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    storageState: config.storageState || undefined, serviceWorkers: "block",
  });
  const page = await ctx.newPage();
  await page.addInitScript(observe);

  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Page.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  const network = config.network === undefined ? "slow4g" : config.network;
  if (network) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...NETWORK[network] });
  if (mobile) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  const reqs = new Map();
  let loaded = false;
  cdp.on("Page.loadEventFired", () => { loaded = true; });
  // A script is "initial" when it was requested before the load event, whenever it finished.
  cdp.on("Network.requestWillBeSent", (e) => {
    if ((e.type === "Script" || e.type === "Font") && !reqs.has(e.requestId)) reqs.set(e.requestId, { type: e.type, initial: !loaded });
  });
  cdp.on("Network.responseReceived", (e) => {
    const r = reqs.get(e.requestId);
    if (r) { r.url = e.response.url; r.status = e.response.status; }
  });
  cdp.on("Network.loadingFinished", (e) => {
    const r = reqs.get(e.requestId);
    if (r) r.transfer = e.encodedDataLength;
  });

  let error = null, extra = { text: [], faces: [] }, lcp = null, shifts = [], shot = false, unread = 0;
  const files = [];
  try {
    await page.goto(new URL(route, config.baseURL).href, { waitUntil: "load", timeout: 120000 });
    await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(config.settle ?? 2000);
    await page.evaluate(() => document.fonts.ready);

    for (const [requestId, r] of reqs) {
      if (r.transfer == null || r.status >= 400) continue;
      const body = await cdp.send("Network.getResponseBody", { requestId }).catch(() => null);
      if (!body) { unread++; continue; }
      const buf = Buffer.from(body.body, body.base64Encoded ? "base64" : "utf8");
      files.push({ url: r.url, type: r.type, initial: r.initial, transfer: r.transfer, raw: buf.length, gzip: r.type === "Script" ? zlib.gzipSync(buf, { level: 9 }).length : null });
    }
    lcp = await page.evaluate(() => window.__lcp);
    shifts = await page.evaluate(() => window.__shifts);
    extra = await page.evaluate(collectText, FEATURE_PROPS);
    if (screenshotFile) {
      await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
      // Scroll through the page so content that loads on scroll is on it, the same way before and after.
      await page.evaluate(async (step) => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 150)); }
        window.scrollTo(0, 0);
      }, height);
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
      await page.screenshot({ path: screenshotFile, fullPage: true });
      shot = true;
    }
  } catch (e) {
    error = e.message.split("\n")[0];
  }
  await ctx.close();
  return { error, lcp, cls: cls(shifts), files, unread, shot, ...extra };
}

async function measure(browser, config, route, widthEntry, dir) {
  const [widthName] = widthEntry;
  const runs = config.runs ?? 3;
  const shotFile = `${slug(route)}-${widthName}.png`;
  const results = [];
  let shot = false;
  // The screenshot comes from the first run that finishes; the others skip it.
  for (let i = 0; i < runs; i++) {
    const r = await once(browser, config, route, widthEntry, shot ? null : path.join(dir, shotFile));
    shot = shot || r.shot;
    results.push(r);
  }

  // Bytes, scripts and fonts come from the run with the median LCP, so they describe one real load.
  // LCP and CLS are medians over every run. A run without an LCP ranks last.
  const ok = results.filter((r) => !r.error);
  const ranked = ok.slice().sort((a, b) => (a.lcp ? a.lcp.t : 1e12) - (b.lcp ? b.lcp.t : 1e12));
  const rep = ranked[Math.floor(ranked.length / 2)] || results[0];
  const lcps = ok.map((r) => r.lcp?.t).filter((t) => t != null);
  const scripts = rep.files.filter((f) => f.type === "Script");
  const initial = scripts.filter((f) => f.initial);
  const sum = (xs, k) => xs.reduce((n, f) => n + (f[k] || 0), 0);
  const fonts = rep.files.filter((f) => f.type === "Font");
  const failed = ok.length === 0;
  return {
    name: route, route, width: widthName, runs, error: failed ? rep.error : null, unread: rep.unread, screenshot: shot ? shotFile : null,
    lcp: rep.lcp && { median: median(lcps), min: Math.min(...lcps), max: Math.max(...lcps), size: rep.lcp.size, node: rep.lcp.node, url: rep.lcp.url ? short(rep.lcp.url, config.baseURL) : "" },
    cls: median(ok.map((r) => r.cls)),
    js: { initialRaw: sum(initial, "raw"), initialGzip: sum(initial, "gzip"), initialTransfer: sum(initial, "transfer"), initialFiles: initial.length, files: scripts.map((f) => ({ ...f, url: short(f.url, config.baseURL) })) },
    fonts: { total: sum(fonts, "raw"), transfer: sum(fonts, "transfer"), files: fonts.map((f) => ({ ...f, url: short(f.url, config.baseURL) })), faces: rep.faces },
    text: rep.text,
  };
}

// "U+41-5A, U+61" from a string of characters.
function ranges(chars) {
  const cps = [...new Set([...chars].map((c) => c.codePointAt(0)))].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < cps.length; i++) {
    let j = i;
    while (cps[j + 1] === cps[j] + 1) j++;
    const hex = (n) => "U+" + n.toString(16).toUpperCase();
    out.push(j > i ? `${hex(cps[i])}-${hex(cps[j])}` : hex(cps[i]));
    i = j;
  }
  return out.join(", ");
}

function writeReport(dir, label, results) {
  fs.writeFileSync(path.join(dir, "report.json"), JSON.stringify(results, null, 2));
  const lines = [`# First load: ${label}`, ""];
  lines.push("| Page | Width | Initial JS (gzip) | Initial JS (raw) | Initial JS files | Fonts | LCP median (range) | CLS |", "| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of results) {
    const lcp = r.lcp ? `${r.lcp.median}ms (${r.lcp.min}-${r.lcp.max})` : "-";
    lines.push(`| ${r.name} | ${r.width} | ${kb(r.js.initialGzip)} | ${kb(r.js.initialRaw)} | ${r.js.initialFiles} | ${kb(r.fonts.total)} | ${lcp} | ${r.cls ?? "-"} |`);
  }
  for (const r of results) {
    lines.push("", `## ${r.name} (${r.width})`, "", `Route \`${r.route}\` · ${r.screenshot ? `screenshot \`${r.screenshot}\`` : "no screenshot"}`);
    if (r.error) lines.push("", `**Error:** ${r.error}`);
    if (r.unread) lines.push("", `**${r.unread} script or font file(s) could not be read, so the totals below are low.**`);
    if (r.lcp) lines.push("", `LCP element \`${r.lcp.node || "?"}\`${r.lcp.url ? ` (${r.lcp.url})` : ""}`);
    const top = r.js.files.slice().sort((a, b) => b.gzip - a.gzip).slice(0, 10);
    if (top.length) {
      lines.push("", "| Script | When | Raw | Gzip | Transferred |", "| --- | --- | --- | --- | --- |");
      for (const f of top) lines.push(`| \`${f.url}\` | ${f.initial ? "before load" : "after load"} | ${kb(f.raw)} | ${kb(f.gzip)} | ${kb(f.transfer)} |`);
    }
    if (r.fonts.files.length) {
      lines.push("", "| Font file | Bytes | Transferred |", "| --- | --- | --- |");
      for (const f of r.fonts.files) lines.push(`| \`${f.url}\` | ${kb(f.raw)} | ${kb(f.transfer)} |`);
    }
    if (r.text.length) {
      lines.push("", "| Used as | Distinct characters | Code points | Features asked for |", "| --- | --- | --- | --- |");
      for (const t of r.text) lines.push(`| ${t.family} ${t.weight} ${t.style} | ${[...t.chars].length} | ${ranges(t.chars)} | ${t.features.join("; ") || "-"} |`);
    }
  }
  fs.writeFileSync(path.join(dir, "report.md"), lines.join("\n") + "\n");
}

async function launch(headless) {
  const { chromium } = require("playwright-core");
  return chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : "chrome",
    executablePath: process.env.CHROME_PATH || undefined,
    headless,
  });
}

async function run(configPath, label) {
  if (!configPath || !label) throw new Error("usage: node perf.cjs run <config> <label>");
  if (slug(label) === "compare") throw new Error("'compare' is reserved for the compare output");
  const config = require(path.resolve(configPath));
  if (!config.baseURL) throw new Error("config.baseURL is required");
  if (config.network && !NETWORK[config.network]) throw new Error(`config.network must be "slow4g", "3g" or false, got ${JSON.stringify(config.network)}`);
  const dir = path.join(ROOT, slug(label));
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const browser = await launch(process.env.HEADED !== "1");
  const results = [];
  for (const route of config.routes || []) {
    for (const w of Object.entries(config.widths || DEFAULT_WIDTHS)) {
      const r = await measure(browser, config, route, w, dir);
      results.push(r);
      console.log(`${r.error ? "!" : "✓"} ${r.name} ${r.width}: JS ${kb(r.js.initialGzip)} gzip, fonts ${kb(r.fonts.total)}, LCP ${r.lcp ? r.lcp.median + "ms" : "-"}, CLS ${r.cls ?? "-"}${r.error ? ` (${r.error})` : ""}`);
    }
  }
  await browser.close();
  writeReport(dir, label, results);
  console.log(`\n${path.relative(process.cwd(), path.join(dir, "report.md"))}`);
}

async function login(configPath) {
  if (!configPath) throw new Error("usage: node perf.cjs login <config>");
  const config = require(path.resolve(configPath));
  if (!config.baseURL) throw new Error("config.baseURL is required");
  const file = path.resolve(config.storageState || "auth.json");
  const browser = await launch(false);
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(config.baseURL);
  console.log("Sign in in the browser window, then press Enter here.");
  await new Promise((resolve) => process.stdin.once("data", resolve));
  await ctx.storageState({ path: file });
  await browser.close();
  console.log(`Saved the session to ${path.relative(process.cwd(), file)}. Keep it out of git.`);
  process.exit(0);
}

// Runs in the page: compares two PNGs pixel by pixel and draws the differences in red.
async function diffImages([a, b, tolerance, maxPixels]) {
  const load = (b64) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = "data:image/png;base64," + b64; });
  const [ia, ib] = await Promise.all([load(a), load(b)]);
  if (ia.width !== ib.width || ia.height !== ib.height) return { sizeMismatch: [`${ia.width}×${ia.height}`, `${ib.width}×${ib.height}`] };
  if (ia.width * ia.height > maxPixels || Math.max(ia.width, ia.height) > 32000) return { tooLarge: `${ia.width}×${ia.height}` };
  const pixels = (img) => {
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, c.width, c.height);
  };
  const da = pixels(ia), db = pixels(ib);
  const out = new ImageData(da.width, da.height);
  let diff = 0;
  for (let i = 0; i < da.data.length; i += 4) {
    const changed = [0, 1, 2, 3].some((k) => Math.abs(da.data[i + k] - db.data[i + k]) > tolerance);
    if (changed) { diff++; out.data.set([255, 45, 45, 255], i); }
    else out.data.set([da.data[i], da.data[i + 1], da.data[i + 2], 70], i);
  }
  const c = document.createElement("canvas");
  c.width = out.width; c.height = out.height;
  c.getContext("2d").putImageData(out, 0, 0);
  return { diff, total: da.width * da.height, png: c.toDataURL("image/png").split(",")[1] };
}

async function compare(beforeLabel, afterLabel) {
  if (!beforeLabel || !afterLabel) throw new Error("usage: node perf.cjs compare <before> <after>");
  const dirs = [beforeLabel, afterLabel].map((l) => path.join(ROOT, slug(l)));
  const [before, after] = dirs.map((d) => JSON.parse(fs.readFileSync(path.join(d, "report.json"), "utf8")));
  const out = path.join(ROOT, "compare");
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  const browser = await launch(true);
  const page = await browser.newPage();
  const delta = (x, y, fmt) => (x == null || y == null ? "-" : `${fmt(x)} → ${fmt(y)} (${y - x >= 0 ? "+" : "-"}${fmt(Math.abs(y - x))})`);
  // LCP carries its range, so a change inside the noise is visible as one.
  const lcpCell = (x, y) => {
    if (!x || !y) return "-";
    const inside = y.median >= x.min && y.median <= x.max;
    return `${x.median}ms (${x.min}-${x.max}) → ${y.median}ms (${y.min}-${y.max})${inside ? ", within range" : ""}`;
  };
  const lines = [`# First load: ${beforeLabel} → ${afterLabel}`, "", "| Page | Width | Initial JS (gzip) | Fonts | LCP | CLS | Pixels changed |", "| --- | --- | --- | --- | --- | --- | --- |"];
  for (const b of before) {
    const a = after.find((r) => r.route === b.route && r.width === b.width);
    if (!a) continue;
    // A run that failed has no numbers, and a zero from it would read as a saving.
    if (a.error || b.error) {
      lines.push(`| ${b.name} | ${b.width} | error: ${b.error || a.error} | | | | |`);
      continue;
    }
    let pixels = "no screenshot";
    const files = dirs.map((d, i) => (i ? a : b).screenshot && path.join(d, (i ? a : b).screenshot));
    if (files.every((f) => f && fs.existsSync(f))) {
      const res = await page.evaluate(diffImages, [...files.map((f) => fs.readFileSync(f).toString("base64")), PIXEL_TOLERANCE, MAX_DIFF_PIXELS]);
      if (res.sizeMismatch) pixels = `page size changed (${res.sizeMismatch[0]} → ${res.sizeMismatch[1]})`;
      else if (res.tooLarge) pixels = `page too large to diff (${res.tooLarge})`;
      else {
        pixels = res.diff === 0 ? "0" : `${res.diff} (${((res.diff / res.total) * 100).toFixed(2)}%)`;
        if (res.diff) fs.writeFileSync(path.join(out, `${slug(b.route)}-${b.width}.diff.png`), Buffer.from(res.png, "base64"));
      }
    }
    lines.push(`| ${b.name} | ${b.width} | ${delta(b.js.initialGzip, a.js.initialGzip, kb)} | ${delta(b.fonts.total, a.fonts.total, kb)} | ${lcpCell(b.lcp, a.lcp)} | ${b.cls ?? "-"} → ${a.cls ?? "-"} | ${pixels} |`);
  }
  await browser.close();
  fs.writeFileSync(path.join(out, "compare.md"), lines.join("\n") + "\n");
  console.log(lines.join("\n"));
  console.log(`\n${path.relative(process.cwd(), path.join(out, "compare.md"))}`);
}

const [cmd, a, b] = process.argv.slice(2);
const usage = "usage: node perf.cjs run <config> <label> | compare <before> <after> | login <config>";
(cmd === "run" ? run(a, b) : cmd === "compare" ? compare(a, b) : cmd === "login" ? login(a) : Promise.reject(new Error(usage)))
  .catch((e) => { console.error(e.message); process.exit(1); });
