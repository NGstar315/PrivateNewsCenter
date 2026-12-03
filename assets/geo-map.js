/*
 * geo-map.js —— 世界轮廓 Canvas 渲染器（P1）
 * ------------------------------------------------------------------
 * 数据：Natural Earth 50m（经 scripts/build_geo_world.js 简化）
 * 投影：等距圆柱（equirectangular）
 * 交互：拖拽平移、滚轮缩放、hover 高亮、点击选中
 * 零外部依赖；不绘制任何在线底图。
 */
(function (global) {
  'use strict';

  const COLORS = {
    bg: '#0b1220',
    land: 'rgba(255,255,255,0.055)',
    border: 'rgba(255,255,255,0.12)',
    hover: '#ff69b4',
    selected: '#ff9f0a'
  };

  function levelColor(level) {
    if (level >= 3) return 'rgba(255,105,180,0.80)';
    if (level === 2) return 'rgba(255,105,180,0.52)';
    if (level === 1) return 'rgba(255,105,180,0.26)';
    return COLORS.land;
  }

  function createWorldMap(container, opts) {
    opts = opts || {};
    const canvas = document.createElement('canvas');
    canvas.className = 'geo-canvas';
    container.innerHTML = '';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let WORLD_W = 1000;
    let WORLD_H = 523;

    let features = [];
    let paths = [];
    let counts = {};
    let view = { scale: 1, tx: 0, ty: 0 };
    let hoverIso = '';
    let selectedIso = '';
    let dragging = false;
    let last = null;
    let raf = 0;
    let cssW = 0;
    let cssH = 0;

    function project(lng, lat) {
      return [((lng + 180) / 360) * WORLD_W, ((90 - lat) / 180) * WORLD_H];
    }

    function buildPaths() {
      // 数据已在构建期用 d3-geo 生成 path（含 antimeridian 裁剪），这里直接构造 Path2D
      paths = features.map(function (f) {
        try { return new Path2D(f.d || ''); } catch (_) { return new Path2D(); }
      });
    }

    function baseScale() {
      // contain：完整显示整幅地图（不裁切极区与边缘），多余空间由同色背景填充
      return Math.min(cssW / WORLD_W, cssH / WORLD_H);
    }

    // 平移边界：保证地图始终覆盖视口，不会拖到地图之外
    function clampView() {
      const s = baseScale() * view.scale;
      const maxTx = Math.max(0, (WORLD_W * s - cssW) / 2);
      const maxTy = Math.max(0, (WORLD_H * s - cssH) / 2);
      view.tx = Math.min(maxTx, Math.max(-maxTx, view.tx));
      view.ty = Math.min(maxTy, Math.max(-maxTy, view.ty));
    }

    function origin() {
      const s = baseScale() * view.scale;
      return [
        (cssW - WORLD_W * s) / 2 + view.tx,
        (cssH - WORLD_H * s) / 2 + view.ty
      ];
    }

    function draw() {
      raf = 0;
      if (!features.length) return;
      const s = baseScale() * view.scale;
      const o = origin();

      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, cssW, cssH);

      ctx.save();
      ctx.translate(o[0], o[1]);
      ctx.scale(s, s);

      for (let i = 0; i < features.length; i++) {
        const iso2 = features[i].iso2;
        const c = iso2 ? counts[iso2] : null;
        const p = paths[i];
        ctx.fillStyle = c ? (c.color || levelColor(c.level)) : COLORS.land;
        ctx.fill(p);
        const isSel = iso2 && iso2 === selectedIso;
        ctx.strokeStyle = isSel ? COLORS.selected : COLORS.border;
        ctx.lineWidth = (isSel ? 1.7 : 0.5) / s;
        ctx.stroke(p);
        if (iso2 && iso2 === hoverIso) {
          ctx.strokeStyle = COLORS.hover;
          ctx.lineWidth = 1.4 / s;
          ctx.stroke(p);
        }
      }
      ctx.restore();
    }

    function scheduleDraw() {
      if (raf) return;
      raf = requestAnimationFrame(draw);
    }

    function toWorld(px, py) {
      const s = baseScale() * view.scale;
      const o = origin();
      return [(px - o[0]) / s, (py - o[1]) / s];
    }

    function hitTest(px, py) {
      if (!paths.length) return '';
      const w = toWorld(px, py);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      let hit = '';
      for (let i = 0; i < paths.length; i++) {
        if (ctx.isPointInPath(paths[i], w[0], w[1])) {
          hit = features[i].iso2 || '';
          break;
        }
      }
      ctx.restore();
      return hit;
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      cssW = container.clientWidth || 900;
      cssH = container.clientHeight || 0;
      if (cssH < 200) cssH = Math.max(260, Math.round(cssW * 0.5));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      clampView();
      scheduleDraw();
    }

    // ---------- 交互 ----------
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';

    canvas.addEventListener('pointerdown', function (e) {
      dragging = true;
      last = [e.clientX, e.clientY];
      canvas.style.cursor = 'grabbing';
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    });

    canvas.addEventListener('pointermove', function (e) {
      if (dragging && last) {
        view.tx += e.clientX - last[0];
        view.ty += e.clientY - last[1];
        last = [e.clientX, e.clientY];
        clampView();
        scheduleDraw();
        return;
      }
      const r = canvas.getBoundingClientRect();
      const iso2 = hitTest(e.clientX - r.left, e.clientY - r.top);
      if (iso2 !== hoverIso) {
        hoverIso = iso2;
        canvas.style.cursor = iso2 ? 'pointer' : 'grab';
        scheduleDraw();
      }
    });

    function endDrag() {
      dragging = false;
      last = null;
      canvas.style.cursor = 'grab';
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', function () {
      if (hoverIso) { hoverIso = ''; scheduleDraw(); }
    });

    canvas.addEventListener('click', function (e) {
      const r = canvas.getBoundingClientRect();
      const iso2 = hitTest(e.clientX - r.left, e.clientY - r.top);
      if (iso2 && opts.onSelect) opts.onSelect(iso2);
    });

    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const w = toWorld(px, py);
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      const next = Math.min(10, Math.max(0.55, view.scale * factor));
      if (next === view.scale) return;
      view.scale = next;
      const s = baseScale() * view.scale;
      const ox = (cssW - WORLD_W * s) / 2;
      const oy = (cssH - WORLD_H * s) / 2;
      view.tx = px - (ox + w[0] * s);
      view.ty = py - (oy + w[1] * s);
      clampView();
      scheduleDraw();
    }, { passive: false });

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    return {
      setData: function (fc) {
        features = (fc && fc.features) || [];
        if (fc && fc.width) WORLD_W = fc.width;
        if (fc && fc.height) WORLD_H = fc.height;
        buildPaths();
        scheduleDraw();
      },
      setCounts: function (map) {
        counts = map || {};
        scheduleDraw();
      },
      setSelected: function (iso2) {
        selectedIso = iso2 || '';
        scheduleDraw();
      },
      resetView: function () {
        view = { scale: 1, tx: 0, ty: 0 };
        scheduleDraw();
      },
      destroy: function () {
        ro.disconnect();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
  }

  global.createWorldMap = createWorldMap;
})(typeof window !== 'undefined' ? window : globalThis);
