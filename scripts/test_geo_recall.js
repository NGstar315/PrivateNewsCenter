/*
 * scripts/test_geo_recall.js —— 事发地识别 / 事件类型 回归测试（P2）
 * ------------------------------------------------------------------
 * 用法：node scripts/test_geo_recall.js
 * 说明：内置小样本集（标题 + 期望国家 + 可选期望类型），用于发版前回归。
 *       新增规则或词典后重跑，避免改动引入回退。
 */
require('../assets/geo-data.js');
require('../assets/geo.js');

const G = globalThis.Geo;

const CASES = [
  { t: 'Bank of Japan raises interest rates', s: '', country: 'JP', type: 'economy' },
  { t: 'US and China trade talks resume in Geneva', s: '', country: 'US' },
  { t: 'Israel strikes Gaza after rocket attack', s: '', country: 'IL', type: 'conflict' },
  { t: 'Earthquake hits Turkey and Syria', s: '', country: 'TR', type: 'disaster' },
  { t: 'Nvidia shares surge on AI chip demand', s: '', country: '', type: 'tech' },
  { t: '东京股市大幅上涨', s: '', country: 'JP', type: 'economy' },
  { t: 'Germany approves new defense budget', s: '', country: 'DE', type: 'economy' },
  { t: 'France protests continue over pension reform', s: '', country: 'FR', type: 'society' },
  { t: 'Brazil floods displace thousands', s: '', country: 'BR', type: 'disaster' },
  { t: 'India launches lunar mission', s: '', country: 'IN' },
  { t: 'Russia warns NATO over military drills', s: '', country: 'RU', type: 'conflict' },
  { t: 'UK inflation falls to two-year low', s: '', country: 'GB', type: 'economy' },
  { t: 'South Africa election results announced', s: '', country: 'ZA', type: 'politics' },
  { t: 'Mexico City earthquake damages buildings', s: '', country: 'MX', type: 'disaster' },
  { t: 'Australia bans social media for teens', s: '', country: 'AU' },
  { t: 'Canada wildfire smoke reaches US', s: '', country: 'CA', type: 'disaster' },
  { t: 'Japan PM visits Washington', s: '', country: 'JP' },
  { t: 'EU sanctions Russian officials', s: '', country: 'RU', type: 'politics' },
  { t: 'Iran nuclear talks resume in Vienna', s: '', country: 'IR' },
  { t: 'Egypt opens new museum in Cairo', s: '', country: 'EG' },
  { t: 'Nigeria oil production rises', s: '', country: 'NG' },
  { t: 'Kenya police arrest protesters', s: '', country: 'KE', type: 'society' },
  { t: 'Ukraine drone attack damages refinery', s: '', country: 'UA', type: 'conflict' },
  { t: 'Poland border dispute with Belarus', s: '', country: 'PL' },
  { t: 'Vietnam exports hit record', s: '', country: 'VN', type: 'economy' },
  { t: 'FPC passenger traffic on international routes', s: 'MOSCOW, November 23. /TASS/', country: 'RU' },
  { t: 'Tokio Marine to boost currency-hedged overseas bonds', s: 'The Japanese life insurance arm plans...', country: 'JP' },
  { t: 'Amnesty calls for ICC genocide probe over Israel', s: '', country: 'IL' },
  { t: 'Risks from AI valuations weigh on financial stability', s: 'The outlook for euro area financial stability...', country: '' },
  { t: 'Weekly roundup of technology news', s: '', country: '' }
];

let countryPass = 0;
let typeTotal = 0;
let typePass = 0;
const fails = [];

for (const c of CASES) {
  const item = { title: c.t, summary: c.s || '', link: '' };
  const r = G.detect(item);
  const got = r.iso2 || '';
  if (got === c.country) countryPass++;
  else fails.push('国家 期望 ' + (c.country || '(空)') + ' 实得 ' + (got || '(空)') + ' ← ' + c.t);

  if (c.type) {
    typeTotal++;
    const et = G.classifyEvent(item);
    if (et && et.id === c.type) typePass++;
    else fails.push('类型 期望 ' + c.type + ' 实得 ' + (et ? et.id : '(空)') + ' ← ' + c.t);
  }
}

const total = CASES.length;
console.log('=== 事发地识别 / 事件类型 回归 ===');
console.log('国家识别：' + countryPass + ' / ' + total + ' = ' + ((countryPass / total) * 100).toFixed(1) + '%');
if (typeTotal) console.log('类型识别：' + typePass + ' / ' + typeTotal + ' = ' + ((typePass / typeTotal) * 100).toFixed(1) + '%');
if (fails.length) {
  console.log('\n未通过项：');
  for (const f of fails) console.log('  · ' + f);
}
console.log('\n阈值：国家 ≥ 85%，类型 ≥ 80%');
const ok = countryPass / total >= 0.85 && (!typeTotal || typePass / typeTotal >= 0.8);
console.log(ok ? '✅ 回归通过' : '❌ 回归未达标');
process.exit(ok ? 0 : 1);
