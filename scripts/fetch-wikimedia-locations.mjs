import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const USER_AGENT =
  "GeoGuessrFreeEdition/1.0 (https://github.com/AkitoNako/geoguessr-mvp)";

const EXCLUDE_TITLE_RE =
  /(map|locator|flag|coat of arms|emblem|logo|diagram|chart|sign|plaque|poster|ticket|stamp|coin|banknote|statue|bust|portrait|menu|food|ramen|sushi|cake|dish|flower|bird|cat|dog|insect|train_interior|museum_exhibit|painting|drawing|plan|blueprint|grave|tomb|memorial_stone|manhole)/i;

function stripHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

function isGoodPhotoCandidate(page) {
  const title = page.title || "";
  if (!/\.(jpe?g|webp)$/i.test(title)) return false;
  if (EXCLUDE_TITLE_RE.test(title)) return false;

  const info = page.imageinfo?.[0];
  const coord = page.coordinates?.[0];
  if (!info || !coord) return false;
  if (!info.thumburl) return false;
  if (typeof coord.lat !== "number" || typeof coord.lon !== "number") {
    return false;
  }

  const w = info.width || 0;
  const h = info.height || 0;
  if (w < 900 || h < 500) return false;

  const ratio = w / h;
  // 横長の風景・パノラマ写真のみ採用
  if (ratio < 1.25 || ratio > 4.5) return false;

  return true;
}

function detectPanorama(page) {
  const title = page.title || "";
  const info = page.imageinfo?.[0];
  const w = info?.width || 0;
  const h = info?.height || 0;
  const ratio = h > 0 ? w / h : 0;
  const desc = stripHtml(info?.extmetadata?.ImageDescription?.value || "");
  const has360Keyword = /(360|equirectangular|photosphere|spherical)/i.test(
    `${title} ${desc}`
  );
  // 2:1 比率の360度正距円筒図法パノラマを判定
  return (ratio >= 1.92 && ratio <= 2.12 && (has360Keyword || w >= 3000)) || (has360Keyword && ratio >= 1.85 && ratio <= 2.2);
}

function scoreCandidate(page) {
  const info = page.imageinfo[0];
  const w = info.width || 0;
  const h = info.height || 0;
  const ratio = w / h;
  let score = 0;

  if (detectPanorama(page)) score += 100;
  if (ratio >= 1.4 && ratio <= 2.1) score += 20;
  if (w >= 1600) score += 15;
  if (/(street|road|view|bridge|station|city|town|square|avenue|harbor|port|bridge|castle|park|通り|街|駅|橋|風景|国道)/i.test(page.title || "")) {
    score += 15;
  }
  return score;
}

async function fetchBestPhotoNear(seed, radius = 3500) {
  const params = new URLSearchParams({
    action: "query",
    generator: "geosearch",
    ggsnamespace: "6",
    ggscoord: `${seed.lat}|${seed.lng}`,
    ggsradius: String(radius),
    ggslimit: "15",
    prop: "imageinfo|coordinates",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1600",
    format: "json",
    origin: "*",
  });

  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const data = await fetchJson(url);
  const pages = Object.values(data?.query?.pages || {});
  const valid = pages.filter(isGoodPhotoCandidate);

  if (valid.length === 0) return null;

  valid.sort((a, b) => scoreCandidate(b) - scoreCandidate(a));
  const best = valid[0];
  const info = best.imageinfo[0];
  const coord = best.coordinates[0];
  const artist = stripHtml(info.extmetadata?.Artist?.value || "");
  const license = stripHtml(info.extmetadata?.LicenseShortName?.value || "CC");
  const isPanorama = detectPanorama(best);

  return {
    id: seed.id,
    name: seed.name,
    country: seed.country,
    region: seed.region,
    lat: Number(coord.lat.toFixed(6)),
    lng: Number(coord.lon.toFixed(6)),
    imageUrl: info.thumburl,
    commonsPageUrl: info.descriptionurl || "",
    isPanorama,
    attribution: artist
      ? `${artist.slice(0, 60)} (${license})`
      : `Wikimedia Commons (${license})`,
  };
}

async function fetch360CategorySamples(categoryName, limit, regionFallback, idPrefix) {
  const params = new URLSearchParams({
    action: "query",
    generator: "categorymembers",
    gcmtitle: categoryName,
    gcmtype: "file",
    gcmlimit: String(limit),
    prop: "imageinfo|coordinates",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "2048",
    format: "json",
    origin: "*",
  });

  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const data = await fetchJson(url);
  const pages = Object.values(data?.query?.pages || {});
  const results = [];
  let idx = 1;

  for (const page of pages) {
    if (!isGoodPhotoCandidate(page)) continue;
    const info = page.imageinfo[0];
    const coord = page.coordinates[0];
    const ratio = (info.width || 0) / (info.height || 1);
    if (ratio < 1.85 || ratio > 2.2) continue;

    const cleanName = (page.title || "")
      .replace(/^File:/i, "")
      .replace(/\.[^.]+$/, "")
      .replace(/_/g, " ")
      .slice(0, 50);

    const artist = stripHtml(info.extmetadata?.Artist?.value || "");
    const license = stripHtml(info.extmetadata?.LicenseShortName?.value || "CC");

    results.push({
      id: `${idPrefix}-${String(idx++).padStart(3, "0")}`,
      name: cleanName || "360°パノラマ地点",
      country: regionFallback === "日本" ? "日本" : "360°パノラマ",
      region: regionFallback,
      lat: Number(coord.lat.toFixed(6)),
      lng: Number(coord.lon.toFixed(6)),
      imageUrl: info.thumburl,
      commonsPageUrl: info.descriptionurl || "",
      isPanorama: true,
      attribution: artist
        ? `${artist.slice(0, 60)} (${license})`
        : `Wikimedia Commons (${license})`,
    });
  }

  return results;
}

async function processSeeds(seeds, concurrency = 6) {
  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < seeds.length) {
      const idx = cursor++;
      const seed = seeds[idx];
      try {
        let item = await fetchBestPhotoNear(seed, 3500);
        if (!item) {
          item = await fetchBestPhotoNear(seed, 10000);
        }
        if (item) {
          results.push(item);
        }
      } catch {
        // 1件のネットワークエラーで全体を止めない
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}

async function main() {
  const japanSeeds = JSON.parse(
    fs.readFileSync(path.join(rootDir, "src/data/japanLocations.json"), "utf8")
  );
  const worldSeeds = JSON.parse(
    fs.readFileSync(path.join(rootDir, "src/data/worldLocations.json"), "utf8")
  );

  console.log(`Fetching Japan Wikimedia photos for ${japanSeeds.length} seeds...`);
  const japanResults = await processSeeds(japanSeeds, 8);

  console.log(`Fetching World Wikimedia photos for ${worldSeeds.length} seeds...`);
  const worldResults = await processSeeds(worldSeeds, 8);

  console.log("Fetching 360 equirectangular panoramas...");
  let worldPanos = [];
  try {
    worldPanos = await fetch360CategorySamples(
      "Category:360° panoramas with equirectangular projection",
      50,
      "360°パノラマ",
      "wd-pano"
    );
  } catch (e) {
    console.warn("Failed to fetch 360 category:", e.message);
  }

  // 画像URLで重複排除
  const dedupByUrl = (items) => {
    const seen = new Set();
    return items.filter((item) => {
      if (seen.has(item.imageUrl)) return false;
      seen.add(item.imageUrl);
      return true;
    });
  };

  const finalJapan = dedupByUrl(japanResults).sort((a, b) =>
    a.id.localeCompare(b.id)
  );
  const finalWorld = dedupByUrl([...worldResults, ...worldPanos]).sort((a, b) =>
    a.id.localeCompare(b.id)
  );

  const jpPrefs = new Set(finalJapan.map((x) => x.country));
  const jpPanoCount = finalJapan.filter((x) => x.isPanorama).length;
  const wdPanoCount = finalWorld.filter((x) => x.isPanorama).length;

  fs.writeFileSync(
    path.join(rootDir, "src/data/japanLocations.json"),
    JSON.stringify(finalJapan, null, 2) + "\n",
    "utf8"
  );
  fs.writeFileSync(
    path.join(rootDir, "src/data/worldLocations.json"),
    JSON.stringify(finalWorld, null, 2) + "\n",
    "utf8"
  );

  console.log("DONE:", {
    japanCount: finalJapan.length,
    japanPrefectures: jpPrefs.size,
    japanPanoramas: jpPanoCount,
    worldCount: finalWorld.length,
    worldPanoramas: wdPanoCount,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
