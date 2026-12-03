/*
 * geo.js —— 事件事发地识别与矩阵渲染（P0，零 AI）
 * ------------------------------------------------------------------
 * 识别链：标题 → 摘要/正文首段 → URL 路径
 * 明确不使用「发布者/信源所在地」，避免把报道视角当成事发地。
 * 输出带置信度（high/medium/low），支持人工纠正。
 */
(function (global) {
  'use strict';

  const D = global.GeoData || { COUNTRIES: [], CITIES: [], EXCLUDE: [], REGION_NAMES: {} };
  const REGION_NAMES = D.REGION_NAMES || {};

  // ---------- 索引构建 ----------
  const countryMeta = {}; // iso2 -> { zh, en, region }
  const entries = [];     // { lower, iso2, kind, zh }

  function pushEntry(text, iso2, kind, zh) {
    const t = String(text || '').trim();
    if (!t || t.length < 2) return;
    // 短词（US / UK / UAE 等）必须大小写敏感匹配，避免命中英文代词 "us"
    entries.push({ text: t, lower: t.toLowerCase(), short: t.length <= 3, iso2, kind, zh });
  }

  for (const line of D.COUNTRIES) {
    const parts = line.split('|');
    const iso2 = parts[0];
    const zh = parts[1];
    const en = parts[2];
    const aliases = parts[3] || '';
    countryMeta[iso2] = { zh, en, region: parts[4] || '' };
    pushEntry(zh, iso2, 'country', zh);
    pushEntry(en, iso2, 'country', zh);
    for (const a of aliases.split(',')) pushEntry(a, iso2, 'country', zh);
  }
  for (const line of D.CITIES) {
    const parts = line.split('|');
    const zh = parts[0];
    const en = parts[1];
    const iso2 = parts[2];
    pushEntry(zh, iso2, 'city', (countryMeta[iso2] || {}).zh || zh);
    pushEntry(en, iso2, 'city', (countryMeta[iso2] || {}).zh || zh);
  }
  // 长词优先，避免 "Congo" 抢在 "DR Congo" 前面
  entries.sort((a, b) => b.lower.length - a.lower.length);

  const EXCLUDE = (D.EXCLUDE || []).map(s => s.toLowerCase());

  // ---------- 文本匹配 ----------
  function isWordChar(ch) {
    if (!ch) return false;
    return /[0-9a-zA-Z\u00C0-\u024F]/.test(ch);
  }

  function wordBoundaryIndex(lower, word) {
    let idx = lower.indexOf(word);
    while (idx >= 0) {
      const before = idx > 0 ? lower[idx - 1] : '';
      const after = lower[idx + word.length] || '';
      if (!isWordChar(before) && !isWordChar(after)) return idx;
      idx = lower.indexOf(word, idx + 1);
    }
    return -1;
  }

  function isExcluded(lower, idx, len) {
    if (!EXCLUDE.length) return false;
    const ctx = lower.slice(Math.max(0, idx - 32), idx + len + 32);
    for (const e of EXCLUDE) if (ctx.indexOf(e) >= 0) return true;
    return false;
  }

  /** 在文本中找地名命中：位置优先（标题首个地名），同位置取更长词 */
  function matchText(text) {
    if (!text) return null;
    const raw = String(text);
    const lower = raw.toLowerCase();
    let best = null;
    for (const e of entries) {
      let idx = -1;
      if (/[\u4e00-\u9fa5]/.test(e.lower)) {
        idx = raw.indexOf(e.lower);
      } else if (e.short) {
        // 短词大小写敏感（US / UK / UAE），避免 "us" 代词误命中
        const i = raw.indexOf(e.text);
        if (i >= 0) {
          const before = i > 0 ? raw[i - 1] : '';
          const after = raw[i + e.text.length] || '';
          if (!isWordChar(before) && !isWordChar(after)) idx = i;
        }
      } else {
        idx = wordBoundaryIndex(lower, e.lower);
      }
      if (idx < 0) continue;
      if (isExcluded(lower, idx, e.lower.length)) continue;
      if (!best || idx < best.idx || (idx === best.idx && e.lower.length > best.len)) {
        best = { iso2: e.iso2, kind: e.kind, zh: e.zh, matched: e.lower, idx, len: e.lower.length };
        if (idx === 0 && e.kind === 'country') break; // 标题开头即国家，已最优
      }
    }
    return best;
  }

  function matchUrl(url) {
    if (!url) return null;
    try {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./, '');
      // 域名国家后缀（.jp / .kr / .de 等）
      const cc = host.split('.').pop();
      const byTld = entries.find(e => e.kind === 'country' && e.lower === cc);
      if (byTld && cc.length === 2) return { iso2: byTld.iso2, kind: 'country', zh: byTld.zh, matched: cc };
      const path = decodeURIComponent(u.pathname || '').replace(/[-_/]/g, ' ');
      return matchText(path);
    } catch (_) {
      return null;
    }
  }

  function stripHtml(html) {
    return String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z]+;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * 识别一条新闻的事发地
   * @returns {{iso2:string, confidence:'high'|'medium'|'low'|'none', by:string, cityZh?:string}}
   */
  function detect(item) {
    if (!item) return { iso2: '', confidence: 'none', by: '' };
    const title = item.title || '';

    let hit = matchText(title);
    if (hit) {
      return {
        iso2: hit.iso2,
        confidence: 'high',
        by: hit.kind === 'city' ? 'title-city' : 'title-country',
        cityZh: hit.kind === 'city' ? hit.matched : ''
      };
    }

    const body = stripHtml(item.summary || item.content || '').slice(0, 320);
    hit = matchText(body);
    if (hit) {
      return {
        iso2: hit.iso2,
        confidence: 'medium',
        by: hit.kind === 'city' ? 'summary-city' : 'summary-country',
        cityZh: hit.kind === 'city' ? hit.matched : ''
      };
    }

    hit = matchUrl(item.link);
    if (hit) return { iso2: hit.iso2, confidence: 'low', by: 'url', cityZh: '' };

    return { iso2: '', confidence: 'none', by: '' };
  }

  // ---------- 事件类型分类（P2，零 AI） ----------
  const EVENT_TYPES = D.EVENT_TYPES || [];
  const typeIndex = EVENT_TYPES.map(t => ({
    id: t.id,
    name: t.name,
    color: t.color,
    keywords: (t.keywords || []).map(k => String(k).toLowerCase())
  }));

  /**
   * 按关键词给新闻打事件类型；标题命中权重 3，摘要命中权重 1
   * @returns {{id,name,color,score}|null}
   */
  function classifyEvent(item) {
    if (!item) return null;
    const title = String(item.title || '').toLowerCase();
    const body = stripHtml(item.summary || item.content || '').slice(0, 320).toLowerCase();
    let best = null;
    for (const t of typeIndex) {
      let score = 0;
      for (const k of t.keywords) {
        if (/[\u4e00-\u9fa5]/.test(k)) {
          if (title.indexOf(k) >= 0) score += 3;
          else if (body.indexOf(k) >= 0) score += 1;
        } else {
          // 英文关键词兼容复数（flood/floods、export/exports、interest rate/interest rates）
          if (wordBoundaryIndex(title, k) >= 0 || wordBoundaryIndex(title, k + 's') >= 0) score += 3;
          else if (wordBoundaryIndex(body, k) >= 0 || wordBoundaryIndex(body, k + 's') >= 0) score += 1;
        }
      }
      if (score > 0 && (!best || score > best.score)) best = { id: t.id, name: t.name, color: t.color, score };
    }
    return best;
  }

  // ---------- 聚合 ----------
  function levelOf(count) {
    if (count >= 11) return 3;
    if (count >= 4) return 2;
    if (count >= 1) return 1;
    return 0;
  }

  function regionOf(iso2) {
    const m = countryMeta[iso2];
    return m ? m.region : '';
  }
  function countryName(iso2) {
    const m = countryMeta[iso2];
    return m ? m.zh : iso2;
  }

  // 供「修正事发地」使用：完整国家列表
  function listCountries() {
    return D.COUNTRIES.map(line => {
      const parts = String(line).split('|');
      return { iso2: parts[0], name: parts[1], region: parts[2] || '' };
    }).filter(c => c.iso2 && c.name);
  }
  function regionName(code) {
    return REGION_NAMES[code] || '其他';
  }

  /**
   * 按国家聚合
   * @param {Array} items 新闻（已按时间范围过滤）
   * @param {Object} results dedupeKey -> detect 结果
   * @returns {{byCountry: Map, unlocated: Array, total:number, located:number}}
   */
  function aggregate(items, results) {
    const byCountry = new Map();
    const unlocated = [];
    for (const it of items) {
      const key = it.__geoKey || '';
      const r = results[key];
      if (!r || !r.iso2) { unlocated.push(it); continue; }
      let bucket = byCountry.get(r.iso2);
      if (!bucket) {
        bucket = {
          iso2: r.iso2, name: countryName(r.iso2), region: regionOf(r.iso2),
          items: [], confidence: r.confidence, types: {}, cities: {}
        };
        byCountry.set(r.iso2, bucket);
      }
      bucket.items.push(it);
      if (r.confidence === 'high') bucket.hasHigh = true;

      const t = classifyEvent(it);
      if (t) {
        if (!bucket.types[t.id]) bucket.types[t.id] = { id: t.id, name: t.name, color: t.color, count: 0 };
        bucket.types[t.id].count++;
        it.__eventType = t.id;
      }
      if (r.cityZh) {
        bucket.cities[r.cityZh] = (bucket.cities[r.cityZh] || 0) + 1;
        it.__geoCity = r.cityZh;
      }
    }

    for (const b of byCountry.values()) {
      b.count = b.items.length;
      b.level = levelOf(b.count);
      // 主导事件类型（数量最多者）
      let top = null;
      for (const id of Object.keys(b.types)) {
        const t = b.types[id];
        if (!top || t.count > top.count) top = t;
      }
      b.dominantType = top;
      // 城市分布（按条数降序）
      b.cityList = Object.keys(b.cities)
        .map(name => ({ name, count: b.cities[name] }))
        .sort((x, y) => y.count - x.count);
    }

    return { byCountry, unlocated, total: items.length, located: items.length - unlocated.length };
  }

  // ---------- 矩阵渲染 ----------
  function renderMatrix(container, agg, handlers) {
    handlers = handlers || {};
    const groups = new Map(); // region -> buckets[]
    for (const b of agg.byCountry.values()) {
      const code = b.region || 'other';
      if (!groups.has(code)) groups.set(code, []);
      groups.get(code).push(b);
    }
    const order = ['as', 'eu', 'na', 'sa', 'af', 'oc', 'other'];
    const frag = document.createDocumentFragment();

    if (!agg.byCountry.size) {
      const empty = document.createElement('div');
      empty.className = 'placeholder';
      empty.textContent = agg.total
        ? '当前范围内的新闻暂未识别出事发地，可在下方「未定位」中手动指定。'
        : '暂无新闻。先到「新闻」页刷新后再回来。';
      frag.appendChild(empty);
    }

    for (const code of order) {
      const list = groups.get(code);
      if (!list || !list.length) continue;
      list.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh'));
      const section = document.createElement('section');
      section.className = 'geo-region';
      const head = document.createElement('div');
      head.className = 'geo-region-head';
      head.innerHTML = '<span class="geo-region-name">' + regionName(code) + '</span>' +
        '<span class="geo-region-count">' + list.length + ' 国 · ' + list.reduce((s, b) => s + b.count, 0) + ' 条</span>';
      section.appendChild(head);
      const grid = document.createElement('div');
      grid.className = 'geo-grid';
      for (const b of list) {
        const cell = document.createElement('button');
        cell.className = 'geo-cell lv' + b.level + (b.hasHigh ? ' high' : '');
        if (b.displayColor) {
          cell.style.background = b.displayColor;
          cell.style.borderColor = b.displayColor;
        }
        cell.dataset.iso2 = b.iso2;
        cell.title = b.name + '：' + b.count + ' 条' + (b.dominantType ? '（' + b.dominantType.name + '）' : '');
        cell.innerHTML = '<span class="geo-cell-name">' + b.name + '</span>' +
          '<span class="geo-cell-count">' + b.count +
          (b.dominantType ? ' · ' + b.dominantType.name : '') + '</span>';
        cell.addEventListener('click', () => { if (handlers.onSelect) handlers.onSelect(b); });
        grid.appendChild(cell);
      }
      section.appendChild(grid);
      frag.appendChild(section);
    }

    container.innerHTML = '';
    container.appendChild(frag);
  }

  /** 把用户输入（国家名/ISO）解析为 iso2 */
  function resolveCountry(text) {
    const t = String(text || '').trim();
    if (!t) return '';
    const up = t.toUpperCase();
    if (countryMeta[up]) return up;
    const hit = matchText(t);
    return hit ? hit.iso2 : '';
  }

  global.Geo = {
    detect, aggregate, renderMatrix, resolveCountry, classifyEvent,
    levelOf, regionOf, countryName, regionName, listCountries,
    stripHtml, EVENT_TYPES
  };
})(typeof window !== 'undefined' ? window : globalThis);
