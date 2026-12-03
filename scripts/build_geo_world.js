/*
 * scripts/build_geo_world.js —— 生成离线世界轮廓数据（P1）
 * ------------------------------------------------------------------
 * 输入：node_modules/world-atlas/countries-50m.json（TopoJSON，Natural Earth 50m）
 * 输出：assets/geo/world-50m.js（window.__WORLD_GEO__ = FeatureCollection）
 * 处理：TopoJSON→GeoJSON、Douglas-Peucker 简化、name→ISO2 映射、小岛过滤
 * 用法：node scripts/build_geo_world.js
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');

const root = path.resolve(__dirname, '..');
const topo = require(path.join(root, 'node_modules/world-atlas/countries-50m.json'));
require(path.join(root, 'assets/geo-data.js'));
const GD = globalThis.GeoData;

// Natural Earth 名称 → ISO2（覆盖与词典英文名不一致的项）
const NAME_OVERRIDES = {
  'United States of America': 'US',
  'Dem. Rep. Congo': 'CD',
  'Congo': 'CG',
  'Central African Rep.': 'CF',
  'S. Sudan': 'SS',
  'Bosnia and Herz.': 'BA',
  'Macedonia': 'MK',
  'Czechia': 'CZ',
  'Dominican Rep.': 'DO',
  'Eq. Guinea': 'GQ',
  'Solomon Is.': 'SB',
  "Côte d'Ivoire": 'CI',
  'eSwatini': 'SZ',
  'Lao PDR': 'LA',
  'Dem. Rep. Korea': 'KP',
  'Korea': 'KR',
  'Myanmar': 'MM',
  // 中国领土完整：台湾、香港、澳门统一归入 CN
  'Taiwan': 'CN',
  'Hong Kong': 'CN',
  'Macao': 'CN',
  'Macau': 'CN',
  'Palestine': 'PS',
  'Western Sahara': 'EH',
  'W. Sahara': 'EH',
  'Greenland': 'GL',
  'Fr. S. Antarctic Lands': 'TF',
  'St. Vin. and Gren.': 'VC',
  'St. Kitts and Nevis': 'KN',
  'St. Lucia': 'LC',
  'São Tomé and Principe': 'ST',
  'Marshall Is.': 'MH',
  'Somaliland': 'SO',
  'Antigua and Barb.': 'AG'
};

const nameToIso = {};
for (const line of GD.COUNTRIES) {
  const p = line.split('|');
  const iso2 = p[0];
  nameToIso[p[2].toLowerCase()] = iso2;
  for (const a of (p[3] || '').split(',')) {
    const t = a.trim();
    if (t) nameToIso[t.toLowerCase()] = iso2;
  }
}
for (const k of Object.keys(NAME_OVERRIDES)) {
  nameToIso[k.toLowerCase()] = NAME_OVERRIDES[k];
}

// ---------- Douglas-Peucker ----------
function perpDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function dp(points, tol, first, last, keep) {
  let maxD = 0, idx = -1;
  for (let i = first + 1; i < last; i++) {
    const d = perpDist(points[i], points[first], points[last]);
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD > tol && idx > 0) {
    dp(points, tol, first, idx, keep);
    keep.add(idx);
    dp(points, tol, idx, last, keep);
  }
}

function simplifyRing(ring, tol) {
  if (ring.length <= 5) return ring;
  const keep = new Set([0, ring.length - 1]);
  dp(ring, tol, 0, ring.length - 1, keep);
  const out = [];
  for (let i = 0; i < ring.length; i++) if (keep.has(i)) out.push(ring[i]);
  return out.length >= 4 ? out : ring;
}

function ringArea(ring) {
  let s = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    s += (ring[j][0] * ring[i][1]) - (ring[i][0] * ring[j][1]);
  }
  return Math.abs(s / 2);
}

const TOL = 0.08;       // 简化容差（度）
// 分级过滤：主权国家（有 ISO2）保留主要岛屿；属地/无人礁过滤更狠，避免视觉噪点
const MIN_AREA_WITH_ISO = 0.02;
const MIN_AREA_NO_ISO = 0.45;

const d3 = require('d3-geo');
const { geoMiller } = require('d3-geo-projection');
const MAP_W = 1000;
// Miller 圆柱投影：矩形、无弧度，高纬拉伸远小于 Mercator，是经典印刷世界地图的常用投影
const probePath = d3.geoPath(geoMiller().scale(100).translate([0, 0]));
const pb = probePath.bounds({ type: 'Sphere' });
const ratio = (pb[1][1] - pb[0][1]) / (pb[1][0] - pb[0][0]);
const MAP_H = Math.round(MAP_W * ratio);
const projection = geoMiller().fitExtent([[0, 0], [MAP_W, MAP_H]], { type: 'Sphere' });
const pathGen = d3.geoPath(projection);

function toPathD(geom) {
  try {
    const raw = pathGen(geom);
    if (!raw) return '';
    return raw.replace(/(\d+\.\d)\d+/g, '$1'); // 保留 2 位小数，压缩体积
  } catch (_) { return ''; }
}

const fc = topojson.feature(topo, topo.objects.countries);
const features = [];
const missed = [];

for (const f of fc.features) {
  const name = (f.properties && f.properties.name) || '';
  const iso2 = nameToIso[name.toLowerCase()] || '';
  if (!iso2) missed.push(name);

  const g = f.geometry;
  if (!g) continue;
  let outGeom = null;

  const minArea = iso2 ? MIN_AREA_WITH_ISO : MIN_AREA_NO_ISO;

  if (g.type === 'Polygon') {
    const rings = g.coordinates
      .filter(r => ringArea(r) >= minArea || r === g.coordinates[0])
      .map(r => simplifyRing(r, TOL));
    if (rings.length && ringArea(rings[0]) >= minArea) outGeom = { type: 'Polygon', coordinates: rings };
  } else if (g.type === 'MultiPolygon') {
    const polys = [];
    for (const poly of g.coordinates) {
      if (!poly.length || ringArea(poly[0]) < minArea) continue;
      polys.push(poly.map(r => simplifyRing(r, TOL)));
    }
    if (polys.length) outGeom = { type: 'MultiPolygon', coordinates: polys };
  }
  if (!outGeom) continue;

  const d = toPathD(outGeom);
  if (!d) continue;
  features.push({ iso2, name, d });
}

const out = { width: MAP_W, height: MAP_H, features };
const outDir = path.join(root, 'assets', 'geo');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'world-50m.js');
fs.writeFileSync(outFile, 'window.__WORLD_GEO__=' + JSON.stringify(out) + ';\n');

let pathLen = 0;
for (const f of features) pathLen += f.d.length;

console.log('✅ 生成 ' + outFile);
console.log('   features: ' + features.length + '，路径总长: ' + (pathLen / 1024).toFixed(0) + ' KB，体积: ' + (fs.statSync(outFile).size / 1024).toFixed(0) + ' KB');
console.log('   有 ISO2 的: ' + features.filter(f => f.iso2).length);
if (missed.length) console.log('   ⚠ 未映射名称（' + missed.length + '）: ' + missed.slice(0, 40).join(' | '));
