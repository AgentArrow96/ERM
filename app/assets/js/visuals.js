// Visual helpers
const ML_VIS = {};
const V = {
    FONT: "Kalam, 'Segoe Print', 'Comic Sans MS', cursive",
    C: {
        sky: '#0284c7', skyS: '#e0f2fe', lime: '#65a30d', limeS: '#ecfccb', indigo: '#4f46e5', indigoS: '#e0e7ff',
        rose: '#e11d48', roseS: '#ffe4e6', amber: '#d97706', amberS: '#fef3c7', green: '#059669', greenS: '#d1fae5',
        violet: '#7c3aed', violetS: '#ede9fe', slate: '#475569', slateS: '#f1f5f9', ink: '#1e293b', red: '#dc2626'
    },
    rng(seed) {
        let a = seed >>> 0;
        return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    },
    gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
    h(tag, attrs, ...kids) {
        const e = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs || {})) {
            if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
            else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
            else if (k === 'html') e.innerHTML = v;
            else e.setAttribute(k, v);
        }
        for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
        return e;
    },
    s(tag, attrs, ...kids) {
        const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [k, v] of Object.entries(attrs || {})) {
            if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
        }
        for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
        return e;
    },
    svg(w, h, cls) { return V.s('svg', { viewBox: `0 0 ${w} ${h}`, class: 'vis-svg ' + (cls || '') }); },
    // Hand-drawn line
    rough(x1, y1, x2, y2, r, amt = 1) {
        r = r || Math.random;
        const L = Math.hypot(x2 - x1, y2 - y1) || 1, off = Math.min(amt * 1.6, Math.max(0.5, L * 0.012 * amt));
        const j = () => (r() * 2 - 1) * off, dx = x2 - x1, dy = y2 - y1, px = -dy / L, py = dx / L;
        let d = '';
        for (let k = 0; k < 2; k++) {
            const bow = j() * 1.2;
            d += `M${x1 + j()} ${y1 + j()} C${x1 + dx * .35 + px * bow + j()} ${y1 + dy * .35 + py * bow + j()} ${x1 + dx * .7 + px * bow + j()} ${y1 + dy * .7 + py * bow + j()} ${x2 + j()} ${y2 + j()} `;
        }
        return d;
    },
    rline(g, x1, y1, x2, y2, color, width = 1.8, r, extra = {}) {
        const p = V.s('path', Object.assign({ d: extra['stroke-dasharray'] ? `M${x1} ${y1} L${x2} ${y2}` : V.rough(x1, y1, x2, y2, r), fill: 'none', stroke: color || V.C.ink, 'stroke-width': width, 'stroke-linecap': 'round' }, extra));
        g.append(p); return p;
    },
    rrect(g, x, y, w, h, color, fill, r, width = 1.6) {
        if (fill) g.append(V.s('rect', { x: x + 1, y: y + 1, width: Math.max(0, w - 2), height: Math.max(0, h - 2), rx: 4, fill }));
        V.rline(g, x, y, x + w, y, color, width, r); V.rline(g, x + w, y, x + w, y + h, color, width, r);
        V.rline(g, x + w, y + h, x, y + h, color, width, r); V.rline(g, x, y + h, x, y, color, width, r);
    },
    text(g, x, y, str, o = {}) {
        const t = V.s('text', { x, y, 'font-family': V.FONT, 'font-size': o.size || 15, fill: o.color || V.C.ink, 'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'middle', 'font-weight': o.weight || 400 });
        t.textContent = str; g.append(t); return t;
    },
    arrow(g, x1, y1, x2, y2, color, width = 1.8, r) {
        V.rline(g, x1, y1, x2, y2, color, width, r);
        const a = Math.atan2(y2 - y1, x2 - x1);
        for (const s of [-1, 1]) { const b = a + Math.PI - s * 0.45; V.rline(g, x2, y2, x2 + 10 * Math.cos(b), y2 + 10 * Math.sin(b), color, width, r, {}); }
    },
    slider(label, min, max, step, value, onInput, fmt) {
        const out = V.h('output', {}, fmt ? fmt(value) : value);
        const inp = V.h('input', { type: 'range', min, max, step, value });
        inp.addEventListener('input', () => { const v = Number(inp.value); out.textContent = fmt ? fmt(v) : v; onInput(v); });
        const w = V.h('label', { class: 'vis-slider' }, V.h('span', {}, label), inp, out);
        w.input = inp; return w;
    },
    seg(options, value, onChange) {
        const w = V.h('div', { class: 'vis-seg', role: 'group' });
        const btns = options.map(([v, label]) => {
            const b = V.h('button', { type: 'button', class: v === value ? 'on' : '' }, label);
            b.addEventListener('click', () => { btns.forEach(x => x.classList.remove('on')); b.classList.add('on'); onChange(v); });
            return b;
        });
        w.append(...btns); return w;
    },
    btn(label, onClick, cls) { return V.h('button', { type: 'button', class: 'vis-btn ' + (cls || ''), onclick: onClick }, label); },
    fmt(n, d = 2) { return Number.isFinite(n) ? Number(n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d }) : '-'; },
    clear(e) { while (e.firstChild) e.removeChild(e.firstChild); },
    median(a) { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; },
    mean(a) { return a.reduce((x, y) => x + y, 0) / a.length; },
    std(a) { const m = V.mean(a); return Math.sqrt(V.mean(a.map(x => (x - m) ** 2))); },

    // 3D helpers
    _three: null,
    three() {
        if (window.THREE) return Promise.resolve(window.THREE);
        if (!V._three) V._three = new Promise((res, rej) => {
            const sc = document.createElement('script');
            sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
            sc.onload = () => res(window.THREE); sc.onerror = rej; document.head.append(sc);
        });
        return V._three;
    },
    async scene3d(host, opt = {}) {
        let THREE;
        try { THREE = await V.three(); } catch (e) { host.append(V.h('p', { class: 'vis-note' }, '3D view needs an internet connection to load three.js.')); return null; }
        const canvas = V.h('canvas', { class: 'vis-canvas3d', 'aria-label': opt.label || '3D view' });
        host.append(canvas);
        let renderer;
        try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { canvas.remove(); host.append(V.h('p', { class: 'vis-note' }, 'WebGL is not available in this browser.')); return null; }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, 1.6, 0.1, 100);
        scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const dl = new THREE.DirectionalLight(0xffffff, 0.55); dl.position.set(3, 5, 4); scene.add(dl);
        const target = new THREE.Vector3(...(opt.target || [0, 0, 0]));
        let theta = opt.theta ?? 0.8, phi = opt.phi ?? 1.05, radius = opt.radius ?? 6, needs = true, visible = false, auto = opt.autoRotate ?? true;
        const frameFns = [];
        const place = () => { camera.position.set(target.x + radius * Math.sin(phi) * Math.cos(theta), target.y + radius * Math.cos(phi), target.z + radius * Math.sin(phi) * Math.sin(theta)); camera.lookAt(target); };
        const resize = () => { const w = host.clientWidth || 600, h = Math.round(w / (opt.aspect || 1.7)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); needs = true; };
        let drag = null;
        canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; auto = false; canvas.setPointerCapture(e.pointerId); });
        canvas.addEventListener('pointermove', e => { if (!drag) return; theta += (e.clientX - drag[0]) * 0.01; phi = Math.min(2.9, Math.max(0.2, phi - (e.clientY - drag[1]) * 0.01)); drag = [e.clientX, e.clientY]; needs = true; });
        canvas.addEventListener('pointerup', () => { drag = null; });
        const zoom = d => { radius = Math.min(18, Math.max(2.5, radius * d)); needs = true; };
        const bar = V.h('div', { class: 'vis-row vis-3dbar' }, V.btn('+ zoom', () => zoom(0.85)), V.btn('- zoom', () => zoom(1.18)), V.btn('⟳ auto-rotate', () => { auto = !auto; needs = true; }), V.h('span', { class: 'vis-note' }, 'Drag to rotate'));
        host.append(bar);
        new IntersectionObserver(es => es.forEach(x => { visible = x.isIntersecting; if (visible) { resize(); loop(); } })).observe(canvas);
        window.addEventListener('resize', resize);
        let last = 0;
        function loop(t = 0) {
            if (!visible) return;
            const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
            if (auto) { theta += dt * 0.25; needs = true; }
            frameFns.forEach(f => { if (f(dt)) needs = true; });
            if (needs) { place(); renderer.render(scene, camera); needs = false; }
            requestAnimationFrame(loop);
        }
        resize();
        return { THREE, scene, camera, renderer, dirty: () => { needs = true; }, onFrame: f => frameFns.push(f) };
    },
    label3d(THREE, text, color = '#1e293b', size = 0.35) {
        const c = document.createElement('canvas'), ctx = c.getContext('2d'), fs = 64;
        ctx.font = `700 ${fs}px Kalam, 'Segoe Print', cursive`;
        const w = Math.ceil(ctx.measureText(text).width) + 24; c.width = w; c.height = fs + 24;
        ctx.font = `700 ${fs}px Kalam, 'Segoe Print', cursive`; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(text, 12, c.height / 2 + 4);
        const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
        sp.scale.set(size * w / c.height, size, 1); sp.renderOrder = 10; return sp;
    },
    line3d(THREE, pts, color, dashed) {
        const g = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(...p)));
        const m = dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.12, gapSize: 0.08 }) : new THREE.LineBasicMaterial({ color });
        const l = new THREE.Line(g, m); if (dashed) l.computeLineDistances(); return l;
    },
    axes3d(THREE, scene, names, size = 2) {
        const col = 0x94a3b8;
        for (let i = 0; i < 3; i++) {
            const a = [0, 0, 0], b = [0, 0, 0]; a[i] = -size; b[i] = size;
            scene.add(V.line3d(THREE, [a, b], col));
            if (names[i]) { const s = V.label3d(THREE, names[i], '#475569', 0.28); s.position.set(b[0] * 1.15, b[1] * 1.15, b[2] * 1.15); scene.add(s); }
        }
    }
};

function initVisuals(root) {
    (root || document).querySelectorAll('.vis-widget:not([data-observed])').forEach(fig => {
        fig.setAttribute('data-observed', '1');
        const io = new IntersectionObserver(es => es.forEach(x => {
            if (!x.isIntersecting || fig.dataset.ready) return;
            io.disconnect();
            const fn = ML_VIS[fig.dataset.vis], host = fig.querySelector('.vis-root');
            if (!fn) { host.textContent = 'Missing visual: ' + fig.dataset.vis; return; }
            try { const r = fn(host); Promise.resolve(r).then(() => { fig.dataset.ready = '1'; renderMath(host); }); }
            catch (e) { console.error('visual ' + fig.dataset.vis, e); host.textContent = 'This visual failed to load.'; }
        }), { rootMargin: '200px' });
        io.observe(fig);
    });
}
// Topic 1 visuals
ML_VIS.t1_risk_matrix = function (root) {
    const PRESETS = {
        paper: ['Paper cuts in an office', 300, 5],
        shop: ['Shoplifting in a retail chain', 400, 150],
        machine: ['Machine breakdown', 4, 200000],
        fire: ['Warehouse fire', 0.02, 20e6],
        cyber: ['Cyberattack that shuts a bank down', 0.05, 80e6],
        a: ['Risk A: 1% chance of RM100m', 0.01, 100e6],
        b: ['Risk B: certain RM1m loss', 1, 1e6],
    };
    let key = 'fire', f = PRESETS.fire[1], sv = PRESETS.fire[2];
    const W = 560, H = 330, L = 70, T = 16, PW = 470, PH = 270;
    const fmin = -2, fmax = 3, smin = 0, smax = 8.5;  // log10 ranges
    const svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const fs = V.slider('Frequency (losses per year)', fmin, fmax, 0.05, Math.log10(f), v => { f = 10 ** v; key = null; draw(); }, v => fmtF(10 ** v));
    const ss = V.slider('Severity (RM per loss)', smin, smax, 0.05, Math.log10(sv), v => { sv = 10 ** v; key = null; draw(); }, v => rm(10 ** v));
    const seg = V.seg(Object.entries(PRESETS).map(([k, p]) => [k, p[0].split(':')[0]]), key, k => {
        key = k; f = PRESETS[k][1]; sv = PRESETS[k][2];
        fs.input.value = Math.log10(f); fs.input.dispatchEvent(new Event('input'));
        ss.input.value = Math.log10(sv); ss.input.dispatchEvent(new Event('input'));
        key = k; draw();
    });
    root.append(seg, V.h('div', { class: 'vis-row' }, fs, ss), svg, read);
    function rm(v) { return v >= 1e6 ? 'RM' + V.fmt(v / 1e6, 1) + 'm' : v >= 1e3 ? 'RM' + V.fmt(v / 1e3, 0) + 'k' : 'RM' + V.fmt(v, 0); }
    function fmtF(v) { return v >= 1 ? V.fmt(v, 0) + ' / yr' : 'once in ' + V.fmt(1 / v, 0) + ' yrs'; }
    const X = lf => L + (lf - fmin) / (fmax - fmin) * PW, Y = ls => T + PH - (ls - smin) / (smax - smin) * PH;
    function draw() {
        V.clear(svg); const r = V.rng(5);
        const fx = X(0), sy = Y(6);
        const quads = [
            [L, sy, fx - L, T + PH - sy, V.C.greenS, 'Minor', 'retain, monitor'],
            [fx, sy, L + PW - fx, T + PH - sy, V.C.skyS, 'Repeated nuisance', 'PREVENT (cut frequency)'],
            [L, T, fx - L, sy - T, V.C.amberS, 'Catastrophic', 'REDUCE severity + transfer'],
            [fx, T, L + PW - fx, sy - T, V.C.roseS, 'Structural problem', 'AVOID / redesign'],
        ];
        quads.forEach(([x, y, w, h, c, t, t2]) => {
            svg.append(V.s('rect', { x, y, width: w, height: h, fill: c }));
            V.text(svg, x + w / 2, y + h - 34, t, { size: 13, weight: 700, color: '#334155' });
            V.text(svg, x + w / 2, y + h - 16, t2, { size: 12, color: '#475569' });
        });
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.6, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.6, r);
        V.text(svg, L + PW / 2, H - 8, 'frequency (log scale) →', { size: 13, color: '#64748b' });
        const yl = V.text(svg, 16, T + PH / 2, 'severity (log) →', { size: 13, color: '#64748b' }); yl.setAttribute('transform', `rotate(-90 16 ${T + PH / 2})`);
        [['once/100y', -2], ['1/yr', 0], ['1000/yr', 3]].forEach(([t, v]) => V.text(svg, X(v), T + PH + 14, t, { size: 11, color: '#64748b' }));
        [['RM1', 0], ['RM1m', 6], ['RM100m', 8]].forEach(([t, v]) => V.text(svg, L - 6, Y(v), t, { size: 11, color: '#64748b', anchor: 'end' }));
        if (key === 'a' || key === 'b') {
            [['A', 0.01, 100e6], ['B', 1, 1e6]].forEach(([n, ff, s2]) => { const cx = X(Math.log10(ff)), cy = Y(Math.log10(s2)); svg.append(V.s('circle', { cx, cy, r: 6, fill: '#94a3b8' })); V.text(svg, cx + 12, cy - 10, n, { size: 13, weight: 700, color: '#475569' }); });
            V.rline(svg, X(-2), Y(8), X(0), Y(6), '#94a3b8', 1.4, r, { 'stroke-dasharray': '5 5' });
            V.text(svg, X(-1) + 40, Y(7) - 6, 'same expected loss', { size: 12, color: '#64748b' });
        }
        const cx = X(Math.log10(f)), cy = Y(Math.log10(sv));
        svg.append(V.s('circle', { cx, cy, r: 9, fill: V.C.sky, stroke: '#fff', 'stroke-width': 2 }));
        const el = f * sv, hiF = f >= 1, hiS = sv >= 1e6;
        const advice = hiF && hiS ? 'Frequent and severe: the exposure itself is the problem. Consider <b>avoidance</b> or redesigning the activity.'
            : hiF ? 'Frequent but small: attack the <b>frequency</b> with <b>loss prevention</b> (training, access controls, tagging).'
                : hiS ? 'Rare but severe: <b>loss reduction</b> (sprinklers, backups, continuity plans) and transfer/insurance; averages understate this risk.'
                    : 'Rare and small: usually retained and monitored.';
        read.innerHTML = `${key ? '<b>' + PRESETS[key][0] + '.</b> ' : ''}Expected annual loss ≈ frequency x average severity = ${fmtF(f)} x ${rm(sv)} = <b>${rm(el)}</b>. ${advice}` +
            (key === 'a' || key === 'b' ? ' Risks A and B have the <b>same</b> expected loss (RM1m), but A could bankrupt a small firm. Look at the distribution, not just the average.' : '');
    }
    draw();
};

ML_VIS.t1_diversification = function (root) {
    let n = 1, rho = 0.05;
    const SYS = 15, SPEC = 35, W = 560, H = 290, L = 56, T = 18, PW = 480, PH = 220, NMAX = 60;
    const svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' },
        V.slider('Number of assets', 1, NMAX, 1, n, v => { n = v; draw(); }),
        V.seg([[0.05, 'Unrelated firms'], [0.5, 'Same industry']], rho, v => { rho = v; draw(); })), svg, read);
    const spec = k => SPEC * Math.sqrt(1 / k + (1 - 1 / k) * rho), total = k => Math.sqrt(SYS ** 2 + spec(k) ** 2);
    const X = k => L + (k - 1) / (NMAX - 1) * PW, Y = v => T + PH - v / 40 * PH;
    function draw() {
        V.clear(svg); const r = V.rng(9);
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.5, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.5, r);
        let d = '', a = `M${X(1)} ${Y(SYS)}`;
        for (let k = 1; k <= NMAX; k++) { d += (k === 1 ? 'M' : 'L') + X(k) + ' ' + Y(total(k)); a += ` L${X(k)} ${Y(total(k))}`; }
        a += ` L${X(NMAX)} ${Y(SYS)} Z`;
        svg.append(V.s('path', { d: a, fill: V.C.skyS, opacity: 0.8 }));
        svg.append(V.s('path', { d, fill: 'none', stroke: V.C.sky, 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
        V.rline(svg, L, Y(SYS), L + PW, Y(SYS), V.C.amber, 2, r, { 'stroke-dasharray': '8 6' });
        V.text(svg, L + PW - 4, Y(SYS) + 16, 'systematic risk floor', { size: 13, color: V.C.amber, anchor: 'end', weight: 700 });
        V.text(svg, X(8), Y(total(8)) - 26, 'total portfolio risk', { size: 13, color: V.C.sky, anchor: 'start', weight: 700 });
        V.text(svg, L + PW / 2, H - 8, 'number of assets →', { size: 13, color: '#64748b' });
        [0, 10, 20, 30, 40].forEach(v => V.text(svg, L - 8, Y(v), v + '%', { size: 11, color: '#64748b', anchor: 'end' }));
        const cx = X(n), cy = Y(total(n));
        V.rline(svg, cx, cy, cx, Y(SYS), V.C.rose, 2, r);
        svg.append(V.s('circle', { cx, cy, r: 8, fill: V.C.sky, stroke: '#fff', 'stroke-width': 2 }));
        const tot = total(n), un = spec(n), removed = (1 - (tot - SYS) / (total(1) - SYS)) * 100;
        read.innerHTML = `With <b>${n}</b> asset${n > 1 ? 's' : ''}, total risk ≈ <b>${V.fmt(tot, 1)}%</b> (systematic ${SYS}% + firm-specific ${V.fmt(un, 1)}%, combined as variances). ` +
            (rho > 0.2 ? `Because the firms react alike, firm-specific risk stalls at about ${V.fmt(spec(NMAX), 1)}%: <b>quantity alone is not diversification</b>.` :
                n === 1 ? 'One company: every lawsuit, strike or CEO exit hits you fully.' : `About ${V.fmt(removed, 0)}% of the diversifiable part is gone. What remains near the floor is economy-wide risk no portfolio can remove.`);
    }
    draw();
};

ML_VIS.t1_beta = function (root) {
    let beta = 1.5, mkt = -6;
    const W = 560, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const bs = V.slider('Beta (β)', 0, 2.5, 0.1, beta, v => { beta = v; draw(); }, v => V.fmt(v, 1));
    const ms = V.slider('Market move', -10, 10, 1, mkt, v => { mkt = v; draw(); }, v => (v > 0 ? '+' : '') + v + '%');
    root.append(V.seg([[0.5, 'Utility β 0.5'], [1, 'Index β 1.0'], [1.5, 'Tech β 1.5']], beta, v => { beta = v; bs.input.value = v; bs.input.dispatchEvent(new Event('input')); }),
        V.h('div', { class: 'vis-row' }, bs, ms), svg, read);
    function draw() {
        V.clear(svg); const r = V.rng(3), mid = 130, sc = 4.2;
        V.rline(svg, 30, mid, W - 20, mid, '#94a3b8', 1.3, r);
        const bar = (x, v, c, cs, lab) => {
            const h = Math.abs(v) * sc, y = v >= 0 ? mid - h : mid;
            V.rrect(svg, x, y, 120, Math.max(h, 2), c, cs, r);
            V.text(svg, x + 60, v >= 0 ? y - 14 : y + h + 16, (v > 0 ? '+' : '') + V.fmt(v, 1) + '%', { size: 15, weight: 700, color: c });
            V.text(svg, x + 60, H - 10, lab, { size: 14 });
        };
        bar(110, mkt, V.C.slate, V.C.slateS, 'market');
        bar(330, beta * mkt, beta > 1 ? V.C.rose : beta < 1 ? V.C.green : V.C.sky, beta > 1 ? V.C.roseS : beta < 1 ? V.C.greenS : V.C.skyS, 'asset (β x market)');
        V.text(svg, 285, mid - 8, 'x ' + V.fmt(beta, 1), { size: 16, weight: 700, color: '#475569' });
        read.innerHTML = `Expected response ≈ β x market move = ${V.fmt(beta, 1)} x ${mkt}% = <b>${V.fmt(beta * mkt, 1)}%</b>. ` +
            (beta > 1 ? 'β > 1: <b>more</b> systematic risk than average; the asset amplifies market swings.' : beta < 1 ? 'β < 1: <b>less</b> systematic risk than average.' : 'β = 1: average market sensitivity.') +
            ' Investors are compensated for this systematic risk, not for firm-specific risk they could diversify away. Formally β = Cov(R<sub>i</sub>, R<sub>m</sub>) / Var(R<sub>m</sub>).';
    }
    draw();
};
// Topic 1 visuals (part 2): concept-explanation widgets
ML_VIS.t1_objective_lens = function (root) {
    const FIRMS = [['AirAsia (fuel is a big cost)', -0.6, V.C.rose], ['PETRONAS (sells crude)', 0.8, V.C.green], ['Software house (little fuel)', -0.02, V.C.slate]];
    let oil = 30;
    const W = 560, H = 230, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.slider('Oil price change', -30, 30, 5, oil, v => { oil = v; draw(); }, v => (v > 0 ? '+' : '') + v + '%'), svg, read);
    function draw() {
        V.clear(svg); const r = V.rng(21), mid = 330, sc = 5;
        V.rline(svg, mid, 16, mid, H - 24, '#94a3b8', 1.3, r);
        V.text(svg, mid, H - 8, "effect on this year's profit objective", { size: 12, color: '#64748b' });
        FIRMS.forEach(([name, k, c], i) => {
            const eff = k * oil, y = 30 + i * 62, w = Math.abs(eff) * sc;
            V.text(svg, 8, y + 18, name, { size: 13, anchor: 'start' });
            if (w > 1) V.rrect(svg, eff < 0 ? mid - w : mid, y, w, 34, c, c + '22', r);
            V.text(svg, eff < 0 ? mid - w - 8 : mid + w + 8, y + 18, (eff > 0 ? '+' : '') + V.fmt(eff, 1) + '%', { size: 14, weight: 700, color: c, anchor: eff < 0 ? 'end' : 'start' });
        });
        read.innerHTML = oil === 0 ? 'No change in oil price: no deviation from any objective.' :
            `The <b>same event</b> (oil ${oil > 0 ? 'up' : 'down'} ${Math.abs(oil)}%) is a threat to one firm, an opportunity to another and almost irrelevant to the third. ` +
            "Risk is not the event itself: it is the <b>effect of uncertainty on each firm's objectives</b>. Name the objective before you name the risk.";
    }
    draw();
};

ML_VIS.t1_tail_sim = function (root) {
    const YEARS = 30, pHit = 1 - Math.pow(0.99, YEARS);
    const hits = sd => { const r = V.rng(sd * 7919); for (let y = 0; y < YEARS; y++) if (r() < 0.01) return true; return false; };
    let seed = 1, cap = 20;
    while (!hits(seed)) seed++;
    const W = 560, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const capS = V.slider('Capital the firm can lose and survive', 5, 150, 5, cap, v => { cap = v; draw(); }, v => 'RM' + v + 'm');
    root.append(V.h('div', { class: 'vis-row' }, V.btn('Simulate another 30 years', () => { seed++; draw(); }, 'primary'), capS), svg, read);
    function draw() {
        const r = V.rng(seed * 7919), a = [], b = [];
        let ca = 0, cb = 0, worstA = 0;
        for (let y = 0; y < YEARS; y++) {
            const la = r() < 0.01 ? 100 : 0; worstA = Math.max(worstA, la);
            ca += la; cb += 1; a.push(ca); b.push(cb);
        }
        V.clear(svg); const rr = V.rng(3), L = 50, T = 14, PW = 490, PH = 190, top = Math.max(110, ca + 10, cap + 10);
        const X = i => L + i / (YEARS - 1) * PW, Y = v => T + PH - v / top * PH;
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.4, rr); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.4, rr);
        const path = (arr, c) => svg.append(V.s('path', { d: arr.map((v, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(v)).join(' '), fill: 'none', stroke: c, 'stroke-width': 3 }));
        path(b, V.C.sky); path(a, V.C.rose);
        V.rline(svg, L, Y(cap), L + PW, Y(cap), V.C.amber, 1.6, rr, { 'stroke-dasharray': '7 5' });
        V.text(svg, L + 6, Y(cap) - 8, 'capital RM' + cap + 'm', { size: 12, color: V.C.amber, anchor: 'start' });
        V.text(svg, X(YEARS - 1) - 4, Y(b[YEARS - 1]) + 14, 'Risk B: RM1m every year', { size: 12, color: V.C.sky, anchor: 'end' });
        V.text(svg, X(2), Y(a[2]) - 12, 'Risk A: 1% chance a year of RM100m', { size: 12, color: V.C.rose, anchor: 'start' });
        V.text(svg, L + PW / 2, H - 6, 'years →   (cumulative losses, RMm)', { size: 12, color: '#64748b' });
        read.innerHTML = `Both risks have an expected loss of <b>RM1m a year</b>. In this run Risk B lost RM${cb}m steadily; Risk A lost RM${ca}m${worstA ? ' in one catastrophic year' : ' (no disaster this time; try another run)'}. ` +
            `Across many 30-year periods, Risk A produces at least one RM100m year about <b>${V.fmt(pHit * 100, 0)}%</b> of the time` +
            (cap < 100 ? `, and with RM${cap}m of capital that single year would <b>break the firm</b>. Risk B never threatens survival.` : '; with capital above RM100m the firm survives either way.') +
            ' Same average, very different tail: look at the distribution, not just the mean.';
    }
    draw();
};

ML_VIS.t1_identify_lens = function (root) {
    const EXP = ['Blocked emergency exit', 'Flammable storage', 'Single critical supplier', 'High short-term debt', 'Repeated forklift accidents', 'Unclear payment approvals'];
    const METHODS = {
        checklist: ['Questionnaires / checklists', [0, 1, 5], 'Systematic prompts catch common hazards and missing procedures.'],
        inspect: ['Physical inspection', [0, 1], 'Walking the site reveals physical hazards no document shows.'],
        flow: ['Flowcharts', [2, 5], 'Mapping the process exposes dependencies and weak steps.'],
        fin: ['Financial statements', [3], 'The balance sheet reveals financial and liquidity exposure.'],
        hist: ['Historical loss data', [4], 'Past losses reveal recurring control weaknesses.'],
        all: ['All five together', [0, 1, 2, 3, 4, 5], 'Combined, the methods see the firm from every direction.'],
    };
    let m = 'inspect';
    const grid = V.h('div', { class: 'vis-row' }), read = V.h('p', { class: 'vis-readout' });
    root.append(V.seg(Object.entries(METHODS).map(([k, v]) => [k, v[0]]), m, v => { m = v; draw(); }), grid, read);
    function draw() {
        const found = METHODS[m][1];
        V.clear(grid);
        EXP.forEach((e, i) => {
            const on = found.includes(i);
            grid.append(V.h('span', { class: 'vis-chip', style: { borderColor: on ? V.C.green : '#cbd5e1', background: on ? V.C.greenS : '#f8fafc', color: on ? '#065f46' : '#94a3b8', fontWeight: on ? 700 : 400, fontSize: '13px', padding: '6px 12px' } }, (on ? 'found: ' : 'missed: ') + e));
        });
        read.innerHTML = `<b>${METHODS[m][0]}</b> finds ${found.length} of ${EXP.length} exposures. ${METHODS[m][2]} ` +
            (m === 'all' ? 'That is why the slides list several identification methods.' : 'A balance sheet will not show a blocked exit, and an inspection will not show a looming debt repayment: <b>use several methods</b>.');
    }
    draw();
};

ML_VIS.t1_cascade = function (root) {
    const CASES = {
        cyber: ['Cyberattack on a bank', [['Hackers take IT systems down', 'root: operational'], ['Customers cannot transact', 'business / revenue'], ['Customers complain publicly', 'reputational'], ['Cash inflow falls', 'liquidity'], ['Profit and continuity objectives missed', 'effect on objective']]],
        kfc: ['KFC Malaysia outlet closures', [['Boycott shifts customer sentiment', 'root: business (demand)'], ['Brand perception worsens', 'reputational (also a driver)'], ['Revenue per outlet falls', 'business consequence'], ['Outlets close temporarily', 'operational consequence'], ['Revenue objective missed', 'effect on objective']]],
        ev: ['EV-battery maker, one supplier', [['Sole mineral supplier shuts down', 'root: resource / supplier'], ['Production stops for two months', 'operational consequence'], ['Orders cannot be fulfilled', 'business / customer'], ['Customers complain online', 'reputational'], ['Revenue collapses; debt hard to repay', 'funding liquidity']]],
    };
    let key = 'cyber', step = 1;
    const stage = V.h('div', { class: 'vis-pipeline' }), read = V.h('p', { class: 'vis-readout' });
    const next = V.btn('Next step', () => { const n = CASES[key][1].length; step = step >= n ? 1 : step + 1; draw(); }, 'primary');
    root.append(V.seg(Object.entries(CASES).map(([k, c]) => [k, c[0]]), key, v => { key = v; step = 1; draw(); }), V.h('div', { class: 'vis-row' }, next), stage, read);
    const tone = t => /^root/.test(t) ? V.C.rose : /objective/.test(t) ? V.C.amber : /liquidity/.test(t) ? V.C.violet : V.C.sky;
    function draw() {
        const steps = CASES[key][1];
        V.clear(stage);
        steps.slice(0, step).forEach(([t, cat], i) => stage.append(V.h('div', { class: 'vis-prow vis-chainrow' }, V.h('b', {}, (i + 1) + '. ' + t),
            V.h('span', { class: 'vis-chip', style: { borderColor: tone(cat), background: tone(cat) + '18' } }, cat))));
        next.textContent = step >= steps.length ? '↺ Start again' : 'Next step';
        read.innerHTML = step >= steps.length ? 'One event, a <b>risk cascade</b>. A strong answer names the <b>root</b> first, then the consequences it triggers, instead of picking one word from a list.' :
            'Keep stepping: which risk category is this link?';
    }
    draw();
};

ML_VIS.t1_market_moves = function (root) {
    let view = 'dir', vol = 1;
    const W = 560, H = 240, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' }, V.seg([['dir', 'Directional view'], ['vol', 'Volatility view']], view, v => { view = v; draw(); }),
        V.slider('Volatility', 0.3, 3, 0.1, vol, v => { vol = v; draw(); }, v => V.fmt(v, 1) + 'x')), svg, read);
    function draw() {
        const r = V.rng(11), N = 60, p = [4.40];
        for (let i = 1; i < N; i++) p.push(p[i - 1] + 0.004 + V.gauss(r) * 0.02 * vol);
        const lo = Math.min(...p), hi = Math.max(...p), L = 50, T = 18, PW = 480, PH = 176;
        const X = i => L + i / (N - 1) * PW, Y = v => T + PH - (v - lo + 0.02) / (hi - lo + 0.04) * PH;
        V.clear(svg); const rr = V.rng(2);
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.3, rr); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.3, rr);
        if (view === 'vol') svg.append(V.s('rect', { x: L, y: Y(hi), width: PW, height: Y(lo) - Y(hi), fill: V.C.amberS, opacity: 0.7 }));
        svg.append(V.s('path', { d: p.map((v, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(v)).join(' '), fill: 'none', stroke: V.C.sky, 'stroke-width': 2.5 }));
        if (view === 'dir') {
            V.arrow(svg, X(0), Y(p[0]), X(N - 1), Y(p[N - 1]), V.C.rose, 2, rr);
            V.text(svg, X(N - 1) - 4, Y(p[N - 1]) + (p[N - 1] > p[0] ? 16 : -14), 'end ' + V.fmt(p[N - 1], 2), { size: 13, color: V.C.rose, anchor: 'end', weight: 700 });
        } else {
            V.text(svg, L + PW - 4, Y(hi) - 6, 'range ' + V.fmt(lo, 2) + ' to ' + V.fmt(hi, 2), { size: 13, color: V.C.amber, anchor: 'end', weight: 700 });
        }
        V.text(svg, L - 6, Y(p[0]), V.fmt(p[0], 2), { size: 11, color: '#64748b', anchor: 'end' });
        V.text(svg, L + PW / 2, H - 6, 'USD/MYR over 60 days', { size: 12, color: '#64748b' });
        const ch = (p[N - 1] / p[0] - 1) * 100;
        read.innerHTML = view === 'dir' ? `<b>Directional risk</b> cares <b>where</b> the rate ends: USD/MYR moved ${ch > 0 ? 'up' : 'down'} ${V.fmt(Math.abs(ch), 1)}%, so a Malaysian importer paying in USD ${ch > 0 ? 'pays more' : 'pays less'} per dollar.` :
            `<b>Non-directional (volatility) risk</b> cares <b>how much</b> it swings: the rate ranged over ${V.fmt((hi - lo) / p[0] * 100, 1)}% of its starting value. Raise the volatility slider: the swings grow even when the end point barely changes (this matters for options and hedging).`;
    }
    draw();
};

ML_VIS.t1_classify_quiz = function (root) {
    const DIMS = ['Gain possible?', 'Can a portfolio remove it?', 'Enterprise category (origin)', 'Sensible control'];
    const EV = {
        fire: ['Factory fire', ['Pure: loss or no loss', 'Diversifiable (firm-specific)', 'Operational, with liquidity and reputational consequences', 'Prevention (safety rules) + reduction (sprinklers)']],
        shares: ['Buying shares in one company', ['Speculative: gain, none or loss', 'Firm-specific part yes; market part no (systematic, β)', 'Market risk', 'Diversify the portfolio; limit position size']],
        ceo: ['CEO resigns unexpectedly', ['Speculative: the successor may be better or worse', 'Diversifiable (firm-specific)', 'Business / resource (key person)', 'Succession planning (reduction)']],
        rates: ['Bank Negara raises rates sharply', ['Speculative: some firms gain, many lose', 'Non-diversifiable (systematic)', 'Market risk (interest rate)', 'Hedge or fix borrowing rates (reduction)']],
        model: ['Flawed credit-scoring model', ['Pure: losses only', 'Diversifiable (firm-specific)', 'Operational (model risk) at the root; credit losses follow', 'Model validation and review (prevention)']],
        unpaid: ['Major customer cannot pay its invoice', ['Pure: loss or no loss', 'Diversifiable (firm-specific)', 'Credit risk', 'Credit checks (prevention); collateral or limits (reduction)']],
        boycott: ['Consumer boycott of the brand', ['Pure for the firm: demand only falls', 'Diversifiable (firm-specific)', 'Business (demand) with a reputational component', 'Stakeholder engagement; diversify markets']],
    };
    let key = 'fire', shown = false;
    const box = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    const btn = V.btn('Reveal the labels', () => { shown = !shown; draw(); }, 'primary');
    root.append(V.seg(Object.entries(EV).map(([k, e]) => [k, e[0]]), key, v => { key = v; shown = false; draw(); }), V.h('div', { class: 'vis-row' }, btn), box, read);
    function draw() {
        const rows = DIMS.map((d, i) => `<tr><th>${d}</th><td class="${shown ? 'hl' : ''}">${shown ? EV[key][1][i] : '<i>think first, then reveal</i>'}</td></tr>`).join('');
        box.innerHTML = `<table class="vis-table" style="width:100%"><tr><th colspan="2">${EV[key][0]}</th></tr>${rows}</table>`;
        btn.textContent = shown ? 'Hide labels' : 'Reveal the labels';
        read.innerHTML = 'Each row asks a <b>different question</b>, so one event carries several labels at once. Answer each row in your head before revealing.';
    }
    draw();
};
// Topic 2 visuals
ML_VIS.t2_silo_vs_erm = function (root) {
    const DEPTS = ['Finance: FX', 'Procurement: supplier', 'Strategy: expansion', 'Treasury: debt'];
    const P = 0.1, LOSS = 30, CAP = 60, N = 20000, Z = -1.2816;  // Phi^-1(0.1)
    let rho = 0;
    const r0 = V.rng(17), draws = [];
    for (let t = 0; t < N; t++) draws.push([V.gauss(r0), V.gauss(r0), V.gauss(r0), V.gauss(r0), V.gauss(r0)]);
    const silo = V.h('div', { class: 'vis-row' }, DEPTS.map(d => V.h('span', { class: 'vis-chip', style: { borderColor: V.C.green, background: V.C.greenS } }, d + ' · 10% · LOW')));
    const svg = V.svg(560, 250), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('p', { class: 'vis-note' }, 'Silo view: each department reports its own risk, each well inside its limit.'), silo,
        V.slider('Shared dependency (e.g. all rely on China-US trade)', 0, 0.9, 0.05, rho, v => { rho = v; draw(); }, v => V.fmt(v * 100, 0) + '%'), svg, read);
    function draw() {
        const counts = [0, 0, 0, 0, 0], a = Math.sqrt(rho), b = Math.sqrt(1 - rho);
        draws.forEach(d => { let k = 0; for (let i = 0; i < 4; i++) if (a * d[4] + b * d[i] < Z) k++; counts[k]++; });
        V.clear(svg); const r = V.rng(4), maxP = Math.max(...counts) / N;
        V.text(svg, 10, 18, 'Enterprise view: how many of the four losses happen in the same year?', { size: 14, anchor: 'start', weight: 700 });
        counts.forEach((c, k) => {
            const p = c / N, h = p / Math.max(maxP, 0.01) * 160, x = 40 + k * 105, y = 210 - h;
            const bad = k * LOSS > CAP;
            V.rrect(svg, x, y, 70, Math.max(h, 2), bad ? V.C.rose : V.C.sky, bad ? V.C.roseS : V.C.skyS, r);
            V.text(svg, x + 35, y - 12, V.fmt(p * 100, 1) + '%', { size: 13, weight: 700, color: bad ? V.C.rose : V.C.ink });
            V.text(svg, x + 35, 228, k + ' hit' + (k === 1 ? '' : 's'), { size: 13 });
            V.text(svg, x + 35, 244, 'RM' + k * LOSS + 'm', { size: 11, color: '#64748b' });
        });
        const pBad = (counts[3] + counts[4]) / N;
        read.innerHTML = `Each department still sees a 10% chance of a RM${LOSS}m loss. The firm can absorb RM${CAP}m, so three or more hits at once is a crisis. ` +
            `Chance of that: <b>${V.fmt(pBad * 100, 2)}%</b>` + (rho < 0.05 ? ' when the risks are independent: the silo view is roughly right.' :
                ` with a ${V.fmt(rho * 100, 0)}% shared dependency, about <b>${V.fmt(pBad / 0.0037, 0)}x</b> the independent case. No silo report changed; only the interaction did. That is why ERM aggregates.`);
    }
    draw();
};
// Topic 2 visuals (part 2): concept-explanation widgets
ML_VIS.t2_liability_sim = function (root) {
    const ASSETS = 100;  // RM'000 of business assets
    const FORMS = {
        sole: ['Sole proprietorship', 'unlimited'], part: ['General partnership (2 partners)', 'joint'],
        llp: ['LLP', 'limited'], sdn: ['Sdn. Bhd.', 'limited'],
    };
    let form = 'sole', debt = 500;
    const W = 560, H = 210, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.seg(Object.entries(FORMS).map(([k, f]) => [k, f[0]]), form, v => { form = v; draw(); }),
        V.slider('Business debts', 50, 1000, 50, debt, v => { debt = v; draw(); }, v => 'RM' + v + 'k'), svg, read);
    function draw() {
        const kind = FORMS[form][1], fromAssets = Math.min(debt, ASSETS), rest = debt - fromAssets;
        const personal = kind === 'limited' ? 0 : rest, unpaid = kind === 'limited' ? rest : 0;
        V.clear(svg); const r = V.rng(5), L = 20, PW = 520, sc = PW / 1000;
        const seg = (x, w, c, cs, t) => { if (w <= 0) return x; V.rrect(svg, x, 60, w * sc, 60, c, cs, r); if (w * sc > 40) V.text(svg, x + w * sc / 2, 90, w * sc < 110 ? t.split(' ').pop() : t, { size: 13, weight: 700, color: c }); return x + w * sc; };
        V.text(svg, L, 30, `Who pays RM${debt}k of debts? (business assets RM${ASSETS}k)`, { size: 15, anchor: 'start', weight: 700 });
        let x = seg(L, fromAssets, V.C.slate, V.C.slateS, 'business assets');
        x = seg(x, personal, V.C.rose, V.C.roseS, kind === 'joint' ? "partners' personal assets" : "owner's house, savings");
        seg(x, unpaid, V.C.amber, V.C.amberS, 'creditors bear the loss');
        V.text(svg, L, 150, kind === 'limited' ? 'Liability stops at the investment: the company is a separate legal entity.' :
            kind === 'joint' ? 'Jointly and severally liable: either partner can be pursued for the whole debt.' : 'Unlimited liability: business risk becomes personal risk.', { size: 13, anchor: 'start', color: '#334155' });
        V.text(svg, L, 178, 'The business risk itself (lost sales, failed project) is the same in every form.', { size: 13, anchor: 'start', color: '#64748b' });
        read.innerHTML = `<b>${FORMS[form][0]}</b>: ` + (kind === 'limited' ? `owners lose what they invested; the remaining RM${rest}k is the creditors' problem, not the owners' personal one.` :
            kind === 'joint' ? `RM${rest}k must come from the partners personally, and Ali can be pursued for all of it even if Bala signed the bad contract.` :
                `the owner must find RM${rest}k personally. Simplicity reduces admin but concentrates risk on one person.`) +
            ' Legal form changes <b>who bears the loss</b>, not how risky the business is.';
    }
    draw();
};

ML_VIS.t2_objective_tradeoff = function (root) {
    let cut = 0.1, maint = 0, obj = 'sales';
    const W = 560, H = 240, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' }, V.slider('Price cut', 0, 0.3, 0.05, cut, v => { cut = v; draw(); }, v => Math.round(v * 100) + '%'),
        V.slider('Maintenance cut', 0, 0.6, 0.1, maint, v => { maint = v; draw(); }, v => Math.round(v * 100) + '%')),
        V.seg([['sales', 'Objective: maximise sales'], ['profit', 'Objective: maximise profit'], ['wealth', 'Objective: long-term wealth']], obj, v => { obj = v; draw(); }), svg, read);
    const calc = (c, m) => {
        const P = 100 * (1 - c), Q = 1000 * (1 + 2 * c), rev = P * Q, profit = rev - 60 * Q - 10000 * (1 - m) - 10000;
        const loss = (0.05 + 0.4 * m) * 200000, wealth = 5 * (profit - loss);
        return { rev, profit, loss, wealth };
    };
    function draw() {
        const base = calc(0, 0), now = calc(cut, maint);
        const items = [['Sales revenue', 'rev', V.C.sky], ['Profit this year', 'profit', V.C.amber], ['Expected breakdown loss / yr', 'loss', V.C.rose], ['5-year value (profit - losses)', 'wealth', V.C.green]];
        V.clear(svg); const r = V.rng(8);
        items.forEach(([lab, k, c], i) => {
            const y = 20 + i * 52, b = base[k], v = now[k], pct = b ? (v - b) / Math.abs(b) * 100 : 0, w = Math.min(Math.abs(pct), 95) * 1.6;
            V.text(svg, 10, y + 18, lab, { size: 13, anchor: 'start' });
            V.rline(svg, 380, y, 380, y + 36, '#94a3b8', 1.2, r);
            if (w > 1) V.rrect(svg, pct < 0 ? 380 - w : 380, y + 4, w, 28, c, c + '22', r);
            V.text(svg, pct < 0 ? 380 - w - 6 : 380 + w + 6, y + 18, (pct > 0 ? '+' : '') + V.fmt(pct, 0) + '%', { size: 13, weight: 700, color: c, anchor: pct < 0 ? 'end' : 'start' });
        });
        V.text(svg, 380, H - 6, 'change versus no price cut and full maintenance', { size: 11, color: '#64748b' });
        const good = { sales: now.rev >= base.rev, profit: now.profit >= base.profit, wealth: now.wealth >= base.wealth }[obj];
        read.innerHTML = `Against the objective <b>${{ sales: 'maximise sales', profit: 'maximise profit', wealth: 'long-term shareholder wealth' }[obj]}</b>, this decision ${good ? '<b>looks good</b>' : '<b>looks bad</b>'}. ` +
            'The same decision can be right for one objective and wrong for another: sales are not profit, and this year\'s profit is not long-term wealth. That is why risk management cannot be separated from strategy.';
    }
    draw();
};

ML_VIS.t2_risk_appetite = function (root) {
    const S = [['A', 4, 5], ['D', 8, 12], ['B', 15, 20], ['C', 25, 45]];  // name, expected return %, risk (volatility %)
    let appetite = 25, capacity = 25;
    const W = 560, H = 270, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' }, V.slider('Risk appetite (max volatility)', 5, 50, 1, appetite, v => { appetite = v; draw(); }, v => v + '%'),
        V.slider('Risk capacity (max bad-year loss)', 5, 60, 1, capacity, v => { capacity = v; draw(); }, v => v + '%')), svg, read);
    function draw() {
        const L = 50, T = 14, PW = 480, PH = 210, X = v => L + v / 50 * PW, Y = v => T + PH - v / 30 * PH;
        V.clear(svg); const r = V.rng(6);
        svg.append(V.s('rect', { x: L, y: T, width: X(appetite) - L, height: PH, fill: V.C.limeS, opacity: 0.7 }));
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.4, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.4, r);
        V.text(svg, L + PW / 2, H - 6, 'risk (volatility %) →', { size: 12, color: '#64748b' });
        const yl = V.text(svg, 14, T + PH / 2, 'expected return % →', { size: 12, color: '#64748b' }); yl.setAttribute('transform', `rotate(-90 14 ${T + PH / 2})`);
        const ok = [];
        S.forEach(([n, ret, risk]) => {
            const worst = ret - 2 * risk, fits = risk <= appetite && -worst <= capacity;
            if (fits) ok.push([n, ret]);
            svg.append(V.s('circle', { cx: X(risk), cy: Y(ret), r: 11, fill: fits ? V.C.green : '#cbd5e1', stroke: '#fff', 'stroke-width': 2 }));
            V.text(svg, X(risk), Y(ret) - 20, `${n}: ${ret}%`, { size: 13, weight: 700, color: fits ? V.C.green : '#94a3b8' });
        });
        const best = ok.sort((a, b) => b[1] - a[1])[0];
        read.innerHTML = `Strategies within appetite <b>and</b> capacity (bad year ≈ return - 2 x volatility): ${ok.length ? ok.map(o => o[0]).join(', ') : 'none'}. ` +
            (best ? `ERM would favour <b>${best[0]}</b>, the highest expected return that still fits, not automatically the safest (A).` : 'Nothing fits: rethink the strategy or strengthen the balance sheet.') +
            ' Risk management optimises decisions under uncertainty; it does not simply minimise risk.';
    }
    draw();
};

ML_VIS.t2_level_sorter = function (root) {
    const ITEMS = {
        china: ['Decide to enter the China market', 'Strategic', 'A change of direction: is it the right thing to do?'],
        ev: ['Launch an EV-first model line', 'Strategic', 'Whether the chosen direction succeeds.'],
        supplier: ['Choose a cheaper battery supplier', 'Tactical', 'How the strategy is executed (suppliers).'],
        hedge: ['Fuel hedging and aircraft financing', 'Tactical', 'Financing and market risk sit at the tactical level on the slide.'],
        machine: ['A production machine breaks down', 'Operational', 'Day-to-day execution failed.'],
        payment: ['Clerk enters the wrong payment amount', 'Operational', 'Human error in daily processes.'],
        privacy: ['New data-privacy law tightens consent rules', 'Compliance', 'Are we allowed to do what we are doing?'],
        licence: ['Landing rights / operating licence lapses', 'Compliance', 'A legal requirement for operating.'],
    };
    const TONE = { Strategic: V.C.lime, Tactical: V.C.sky, Operational: V.C.amber, Compliance: V.C.rose };
    let key = 'china', shown = false;
    const out = V.h('div', { class: 'vis-pipeline' }), read = V.h('p', { class: 'vis-readout' });
    const btn = V.btn('Reveal the level', () => { shown = !shown; draw(); }, 'primary');
    root.append(V.seg(Object.entries(ITEMS).map(([k, it]) => [k, it[0]]), key, v => { key = v; shown = false; draw(); }), V.h('div', { class: 'vis-row' }, btn), out, read);
    function draw() {
        const [t, lvl, why] = ITEMS[key];
        V.clear(out);
        out.append(V.h('div', { class: 'vis-prow vis-chainrow' }, V.h('b', {}, t),
            V.h('span', { class: 'vis-chip', style: shown ? { borderColor: TONE[lvl], background: TONE[lvl] + '22', fontWeight: 700 } : {} }, shown ? lvl : '?')));
        btn.textContent = shown ? 'Hide' : 'Reveal the level';
        read.innerHTML = shown ? `<b>${lvl}</b>: ${why}` : 'Strategic = right thing? Tactical = how to execute? Operational = day to day? Compliance = allowed? Decide, then reveal.';
    }
    draw();
};

ML_VIS.t2_acquisition_cascade = function (root) {
    const LINKS = [['Environmental complaints', 'Regulator shuts the key supplier', 0.3, 'env'], ['Regulator shuts the key supplier', 'Production stops', 0.8, 'sup'],
        ['Production stops', 'Revenue falls', 0.9, 'it'], ['Revenue falls', 'Debt payments come under pressure', 0.7, 'lev'], ['Debt payments come under pressure', 'Liquidity crisis; acquisition strategy fails', 0.6, 'liq']];
    const TREAT = { env: ['Environmental due diligence', 0.4], sup: ['Diversify suppliers', 0.25], it: ['IT integration and continuity plan', 0.7], lev: ['Lower leverage', 0.5], liq: ['Liquidity reserve', 0.35] };
    const on = {};
    const box = V.h('div', { class: 'vis-pipeline' }), read = V.h('p', { class: 'vis-readout' });
    const checks = V.h('div', { class: 'vis-row' }, Object.entries(TREAT).map(([k, [t]]) => {
        const b = V.h('button', { type: 'button', class: 'vis-btn' }, '+ ' + t);
        b.addEventListener('click', () => { on[k] = !on[k]; b.classList.toggle('primary', !!on[k]); b.textContent = (on[k] ? '● ' : '+ ') + t; draw(); });
        return b;
    }));
    root.append(V.h('p', { class: 'vis-note' }, 'ABC Berhad buys an Indonesian manufacturer with heavy debt. Add treatments and watch each link weaken.'), checks, box, read);
    function draw() {
        V.clear(box); let p = 1, p0 = 1;
        LINKS.forEach(([a, b, prob, k]) => {
            const q = prob * (on[k] ? TREAT[k][1] : 1); p *= q; p0 *= prob;
            box.append(V.h('div', { class: 'vis-prow vis-chainrow' }, V.h('b', {}, a + ' → ' + b),
                V.h('span', { class: 'vis-chip', style: { borderColor: on[k] ? V.C.green : V.C.rose, background: (on[k] ? V.C.green : V.C.rose) + '18' } }, 'link ' + Math.round(q * 100) + '%')));
        });
        read.innerHTML = `Chance the whole chain runs to a failed acquisition: <b>${V.fmt(p * 100, 1)}%</b> (untreated ${V.fmt(p0 * 100, 1)}%). ` +
            'Silo teams would each see one link. ERM looks at the <b>whole chain</b>, treats the weakest links and then compares the <b>residual risk</b> with the expected strategic value (+20% market share) before deciding.';
    }
    draw();
};

ML_VIS.t2_stage_quiz = function (root) {
    const SC = {
        a: ['The firm only buys property insurance and claims after each fire.', 'Insurance-based / traditional RM', 'Pure risks, reactive, insurer pays. Uninsurable risks ignored.'],
        b: ['Treasury hedges FX, IT handles cyber, operations handles safety; nobody combines them.', 'Traditional (silo) RM / conventional CRM', 'Specialists manage their own risks; correlations go unseen.'],
        c: ['Before entering Indonesia, the risk team weighs strategic, FX, regulatory and supply risks with management.', 'Integrated RM (1980s-90s)', 'Risk becomes part of the strategic decision itself.'],
        d: ['The board reviews all material risks together against long-term firm value and risk appetite.', 'Enterprise RM (2000s)', 'Holistic, enterprise-wide, value-based.'],
        e: ['Climate, governance and compliance risks are built into the same risk framework as financial risks.', 'Holistic RM (recent)', 'ERM widened to sustainability, governance and compliance.'],
    };
    let key = 'a', shown = false;
    const box = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    const btn = V.btn('Reveal the stage', () => { shown = !shown; draw(); }, 'primary');
    root.append(V.seg(Object.keys(SC).map((k, i) => [k, 'Firm ' + (i + 1)]), key, v => { key = v; shown = false; draw(); }), V.h('div', { class: 'vis-row' }, btn), box, read);
    function draw() {
        const [desc, stage, why] = SC[key];
        box.innerHTML = `<table class="vis-table" style="width:100%"><tr><th>What the firm does</th><td>${desc}</td></tr><tr><th>Stage</th><td class="${shown ? 'hl' : ''}">${shown ? stage : '<i>decide first</i>'}</td></tr><tr><th>Why</th><td>${shown ? why : ''}</td></tr></table>`;
        btn.textContent = shown ? 'Hide' : 'Reveal the stage';
        read.innerHTML = 'Insurance → traditional silos → integrated → ERM → holistic. Each stage appeared because the previous one stopped being enough.';
    }
    draw();
};
// Topic 3 visuals
ML_VIS.t3_coso_cube3d = async function (root) {
    const OBJ = [['Strategic', 'high-level goals aligned with the mission'], ['Operations', 'effective and efficient use of resources'],
        ['Reporting', 'reliable reporting'], ['Compliance', 'compliance with laws and regulations']];
    const COMP = [['Internal environment', 'What culture, ethics and risk appetite does this unit really have?'],
        ['Objective setting', 'Is the objective stated clearly enough to identify what threatens it?'],
        ['Event identification', 'What could happen, good or bad, that affects the objective?'],
        ['Risk assessment', 'How likely is it, and how big would the impact be?'],
        ['Risk response', 'Avoid, reduce, transfer or accept?'],
        ['Control activities', 'Which controls make sure the response actually operates?'],
        ['Information & communication', 'Does the risk information reach the people who decide?'],
        ['Monitoring', 'Is it reviewed continuously as risks and controls change?']];
    const LVL = ['Entity-level', 'Division', 'Business unit', 'Subsidiary'];
    const EX = {
        Strategic: 'e.g. will the RM3bn foreign acquisition create the value promised?',
        Operations: 'e.g. can the plant keep running if the single supplier fails?',
        Reporting: 'e.g. is revenue reported from real, delivered sales?',
        Compliance: 'e.g. does the target hold the licences and meet the environmental rules?'
    };
    let o = 0, c = 3, l = 0;
    const read = V.h('p', { class: 'vis-readout' });
    const host = V.h('div', {});
    root.append(V.h('div', { class: 'vis-row' }, V.seg(OBJ.map((x, i) => [i, x[0]]), o, v => { o = v; paint(); })),
        V.h('div', { class: 'vis-row' }, V.seg(LVL.map((x, i) => [i, x]), l, v => { l = v; paint(); })),
        V.h('div', { class: 'vis-row' }, V.seg(COMP.map((x, i) => [i, x[0]]), c, v => { c = v; paint(); })), host, read);
    const ctx = await V.scene3d(host, { label: 'COSO cube', radius: 11.5, theta: 0.65, phi: 1.15, aspect: 1.5, target: [-0.7, 0, 0] });
    const cells = [];
    if (ctx) {
        const { THREE, scene } = ctx, S = 0.92, geo = new THREE.BoxGeometry(S, S * 0.5, S);
        const colors = [0xfacc15, 0xfb923c, 0xef4444, 0x84cc16, 0xd946ef, 0x3b82f6, 0x6366f1, 0x334155];
        for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) for (let k = 0; k < 4; k++) {
            const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: colors[j], transparent: true, opacity: 0.12 }));
            m.position.set((i - 1.5) * 1.0, (3.5 - j) * 0.55, (k - 1.5) * 1.0);
            scene.add(m); cells.push([i, j, k, m]);
        }
        OBJ.forEach((x, i) => { const s = V.label3d(THREE, x[0], '#4f46e5', 0.28); s.position.set((i - 1.5), 2.6, -2.3); scene.add(s); });
        LVL.forEach((x, k) => { const s = V.label3d(THREE, x, '#0f766e', 0.26); s.position.set(2.9, 2.3, (k - 1.5)); scene.add(s); });
        COMP.forEach((x, j) => { const s = V.label3d(THREE, x[0], '#334155', 0.22); s.position.set(-3.6, (3.5 - j) * 0.55, 2.2); scene.add(s); });
    }
    function paint() {
        cells.forEach(([i, j, k, m]) => {
            const hit = i === o && j === c && k === l, near = (i === o) + (j === c) + (k === l) >= 2;
            m.material.opacity = hit ? 0.95 : near ? 0.32 : 0.07;
            m.scale.setScalar(hit ? 1.08 : 1);
        });
        if (ctx) ctx.dirty();
        read.innerHTML = `<b>${OBJ[o][0]}</b> objective (${OBJ[o][1]}) x <b>${COMP[c][0]}</b> x <b>${LVL[l]}</b>: ${COMP[c][1]} ${EX[OBJ[o][0]]} ` +
            'Every cell is a question the enterprise must be able to answer; the cube forces ERM across objectives and levels, not just inside one risk department.';
    }
    paint();
};
// Topic 3 visuals (part 2): concept-explanation widgets
ML_VIS.t3_oversight_sim = function (root) {
    const EL = { acc: ['Accountability', 0.35], tra: ['Transparency (full risk report reaches the board)', 0.45], reg: ['Regulatory framework', 0.2],
        eth: ['Ethics (conflicts declared)', 0.3], adm: ['Administrative structure (independent risk committee)', 0.4] };
    const on = {}; let charisma = 0.3;
    const W = 560, H = 120, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const btns = V.h('div', { class: 'vis-row' }, Object.entries(EL).map(([k, [t]]) => {
        const b = V.h('button', { type: 'button', class: 'vis-btn' }, '+ ' + t);
        b.addEventListener('click', () => { on[k] = !on[k]; b.classList.toggle('primary', !!on[k]); b.textContent = (on[k] ? '● ' : '+ ') + t; draw(); });
        return b;
    }));
    root.append(V.h('p', { class: 'vis-note' }, 'A CEO pushes a RM3bn acquisition: directors have ties to the seller, due diligence is rushed. Switch on governance elements.'), btns,
        V.slider('CEO persuasiveness', 0, 0.9, 0.1, charisma, v => { charisma = v; draw(); }, v => Math.round(v * 100) + '%'), svg, read);
    function draw() {
        let p = 0.9;
        Object.entries(EL).forEach(([k, [, c]]) => { if (on[k]) p *= 1 - c * (1 - charisma * 0.6); });
        V.clear(svg); const r = V.rng(4), w = p * 500;
        V.text(svg, 10, 20, 'Chance the flawed deal sails through unchallenged', { size: 14, anchor: 'start', weight: 700 });
        V.rrect(svg, 10, 40, 520, 44, '#cbd5e1', '#f8fafc', r);
        V.rrect(svg, 10, 40, Math.max(w, 2), 44, p > 0.5 ? V.C.rose : p > 0.2 ? V.C.amber : V.C.green, (p > 0.5 ? V.C.rose : p > 0.2 ? V.C.amber : V.C.green) + '33', r);
        V.text(svg, 20 + w, 62, Math.round(p * 100) + '%', { size: 16, weight: 700, anchor: 'start' });
        const n = Object.values(on).filter(Boolean).length;
        read.innerHTML = (n === 0 ? 'No governance: management decides and judges itself. ' : `${n} element${n > 1 ? 's' : ''} active. `) +
            '<b>Counter-intuitive:</b> raising the CEO\'s persuasiveness makes the deal <i>more</i> dangerous, not less. A brilliant, convincing leader needs <b>more</b> independent challenge, because good management is not the same as good governance.';
    }
    draw();
};

ML_VIS.t3_incentive_culture = function (root) {
    let vol = 80, poster = false;
    const W = 560, H = 200, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const pb = V.btn('Add a giant "Safety First" poster', () => { poster = !poster; pb.textContent = poster ? 'Remove the poster' : 'Add a giant "Safety First" poster'; draw(); });
    root.append(V.slider('Bonus weight on production volume (rest on safety)', 0, 100, 10, vol, v => { vol = v; draw(); }, v => v + '%'), V.h('div', { class: 'vis-row' }, pb), svg, read);
    function draw() {
        const skip = Math.round(5 + 0.6 * vol), r = V.rng(9);
        V.clear(svg);
        V.text(svg, 10, 20, 'Share of required safety stops that workers skip', { size: 14, anchor: 'start', weight: 700 });
        V.rrect(svg, 10, 40, 520, 40, '#cbd5e1', '#f8fafc', r);
        V.rrect(svg, 10, 40, 520 * skip / 100, 40, skip > 40 ? V.C.rose : skip > 20 ? V.C.amber : V.C.green, (skip > 40 ? V.C.rose : V.C.green) + '33', r);
        V.text(svg, 20 + 520 * skip / 100, 60, skip + '%', { size: 16, weight: 700, anchor: 'start' });
        V.text(svg, 10, 116, 'Stated culture (poster): "safety is our highest priority"', { size: 13, anchor: 'start', color: '#475569' });
        V.text(svg, 10, 142, 'Real culture (what pay rewards): ' + (vol >= 60 ? 'output first' : vol >= 30 ? 'mixed signals' : 'safety first'), { size: 13, anchor: 'start', weight: 700, color: vol >= 60 ? V.C.rose : V.C.green });
        if (poster) V.text(svg, 10, 176, 'Poster added... skipped stops unchanged.', { size: 14, anchor: 'start', color: V.C.amber, weight: 700 });
        read.innerHTML = '<b>Counter-intuitive:</b> the poster changes nothing; the bonus formula changes everything. Risk governance is "embedded" only when incentives, accountability and behaviour point the same way as the policy.';
    }
    draw();
};

ML_VIS.t3_info_filter = function (root) {
    let layers = 4, disc = 0.25, direct = false;
    const TRUE = 90, W = 560, H = 240, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const db = V.btn('Add a direct risk-reporting line to the board', () => { direct = !direct; db.classList.toggle('primary', direct); draw(); });
    root.append(V.h('div', { class: 'vis-row' }, V.slider('Reporting layers', 1, 6, 1, layers, v => { layers = v; draw(); }),
        V.slider('Bad news softened per layer', 0, 0.5, 0.05, disc, v => { disc = v; draw(); }, v => Math.round(v * 100) + '%')), V.h('div', { class: 'vis-row' }, db), svg, read);
    const col = v => v >= 70 ? V.C.rose : v >= 40 ? V.C.amber : V.C.green;
    function draw() {
        const vals = [TRUE];
        for (let i = 0; i < layers; i++) vals.push(vals[i] * (1 - disc));
        const board = direct ? TRUE : vals[vals.length - 1];
        V.clear(svg); const r = V.rng(3), n = vals.length + 1, bw = Math.min(70, 480 / n - 10);
        const names = ['Plant manager'].concat(Array.from({ length: layers }, (_, i) => 'Layer ' + (i + 1)), ['BOARD SEES']);
        vals.concat([board]).forEach((v, i) => {
            const x = 20 + i * (bw + 10), h = v * 1.7;
            V.rrect(svg, x, 190 - h, bw, h, col(v), col(v) + '33', r);
            V.text(svg, x + bw / 2, 180 - h, Math.round(v), { size: 13, weight: 700, color: col(v) });
            V.text(svg, x + bw / 2, 206, names[i].length > 9 ? names[i].split(' ')[0] : names[i], { size: 11, color: '#475569' });
        });
        V.text(svg, 20, 230, 'risk score: red ≥ 70, amber ≥ 40, green below', { size: 11, anchor: 'start', color: '#64748b' });
        read.innerHTML = `Reality on the shop floor: <b>${TRUE} (red)</b>. The board sees <b>${Math.round(board)}</b> (${board >= 70 ? 'red' : board >= 40 ? 'amber' : 'green'}). ` +
            (direct ? 'A direct risk line bypasses the softening layers: information travels up intact.' :
                '<b>Counter-intuitive:</b> nobody lied outright; each layer just softened the news a little, and the dashboard turned green. Decision quality can never exceed information quality: that is the transparency element.');
    }
    draw();
};

ML_VIS.t3_swiss_cheese = function (root) {
    const L = [['dual', 'Two signatures above RM1m', 0.6], ['recon', 'Independent reconciliation', 0.5], ['audit', 'Internal audit', 0.4], ['board', 'Board audit committee', 0.3]];
    const on = { dual: true, recon: true, audit: true, board: false }; let collude = false;
    const W = 560, H = 210, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const row = V.h('div', { class: 'vis-row' }, L.map(([k, t]) => {
        const b = V.h('button', { type: 'button', class: 'vis-btn' + (on[k] ? ' primary' : '') }, t);
        b.addEventListener('click', () => { on[k] = !on[k]; b.classList.toggle('primary', on[k]); draw(); });
        return b;
    }));
    const cb = V.btn('CEO and CFO collude', () => { collude = !collude; cb.classList.toggle('primary', collude); draw(); });
    root.append(row, V.h('div', { class: 'vis-row' }, cb), svg, read);
    function catchRate(k, c) { if (!collude) return c; return k === 'dual' ? 0 : k === 'recon' ? 0.15 : c; }
    function draw() {
        V.clear(svg); const r = V.rng(12); let p = 1;
        const act = L.filter(([k]) => on[k]);
        act.forEach(([k, t, c], i) => {
            const x = 70 + i * 120, cr = catchRate(k, c); p *= 1 - cr;
            svg.append(V.s('rect', { x, y: 20, width: 34, height: 150, rx: 6, fill: '#fde68a', stroke: '#d97706', 'stroke-width': 1.5 }));
            const holes = collude ? [95] : [30 + ((i * 53) % 120), 30 + ((i * 53 + 60) % 120)];
            holes.forEach(hy => svg.append(V.s('ellipse', { cx: x + 17, cy: hy, rx: 9, ry: 8 + (1 - cr) * 10, fill: '#fff', stroke: '#d97706' })));
            V.text(svg, x + 17, 188, t.split(' ').slice(0, 2).join(' '), { size: 11, color: '#475569' });
        });
        if (collude || !act.length) V.arrow(svg, 20, 95, 540, 95, V.C.rose, 2.5, r);
        else V.arrow(svg, 20, 95, 60, 95, V.C.rose, 2.5, r);
        V.text(svg, 20, 80, 'fraud', { size: 12, color: V.C.rose, anchor: 'start', weight: 700 });
        read.innerHTML = `Chance a RM5m fraudulent payment gets through every layer: <b>${Math.round(p * 100)}%</b>. ` +
            (collude ? '<b>Collusion lines up the holes:</b> the two people the dual signature assumes are independent are the fraudsters. Controls reduce risk, never to zero; governance (independent oversight, audit, culture) must sit above them.' :
                'Each control is a slice with holes. Layers together catch most problems, but no single control is magical.');
    }
    draw();
};

ML_VIS.t3_regulator_finder = function (root) {
    const ORG = {
        bank: ['Commercial bank', ['Bank Negara Malaysia: governance and risk-governance guidelines', 'SSM: Companies Act 2016', 'If listed: SC (MCCG) and Bursa requirements too']],
        plc: ['Bursa-listed manufacturer', ['Securities Commission: Malaysian Code on Corporate Governance', 'Bursa Malaysia: governance, risk-management and internal-control statement', 'SSM: Companies Act 2016']],
        glc: ['Government-linked company', ['Putrajaya Committee on GLC High Performance: the Green Book', 'If listed: SC (MCCG) and Bursa', 'SSM: Companies Act 2016']],
        sdn: ['Private Sdn. Bhd. (unlisted)', ['SSM: Companies Act 2016', 'No listing rules; MCCG is good practice, not a listing obligation']],
        llp: ['Professional LLP', ['SSM: Limited Liability Partnerships Act 2012']],
        us: ['Subsidiary listed in the US', ['SOX (US law): reliable disclosure, internal controls, penalties', 'Plus Malaysian company law for the Malaysian entity']],
    };
    let key = 'plc';
    const box = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    root.append(V.seg(Object.entries(ORG).map(([k, o]) => [k, o[0]]), key, v => { key = v; draw(); }), box, read);
    function draw() {
        box.innerHTML = `<table class="vis-table" style="width:100%"><tr><th>${ORG[key][0]}: who sets the rules?</th></tr>${ORG[key][1].map(x => `<tr><td>${x}</td></tr>`).join('')}<tr><td><i>Voluntary frameworks any firm may adopt: COSO ERM, ISO 31000</i></td></tr></table>`;
        read.innerHTML = 'Match the organisation to the body. Standards (COSO, ISO) are chosen; regulations and listing requirements are imposed.';
    }
    draw();
};

ML_VIS.t3_framework_picker = function (root) {
    const NEED = {
        a: ['A US-listed firm must prove its financial reports are reliable after Enron.', 'SOX (law)'],
        b: ['Link 4 objectives, 8 ERM components and 4 organisational levels in one structure.', 'COSO ERM (framework)'],
        c: ['Adaptable principles + framework + process; integrate RM into decisions; not certifiable.', 'ISO 31000 (standard / guidance)'],
        d: ['A catalogue of techniques to assess risk, such as scenario analysis.', 'ISO/IEC 31010'],
        e: ['Everyone must use the same risk vocabulary.', 'ISO Guide 73'],
        f: ['A process that begins by establishing the context.', 'AS/NZS 4360'],
        g: ['Malaysian listed companies: identify principal risks and implement systems.', 'MCCG (Securities Commission)'],
        h: ['Improve board effectiveness at government-linked companies.', 'The Green Book (PCG)'],
    };
    let key = 'a', shown = false;
    const box = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    const btn = V.btn('Reveal', () => { shown = !shown; draw(); }, 'primary');
    root.append(V.seg(Object.keys(NEED).map((k, i) => [k, 'Need ' + (i + 1)]), key, v => { key = v; shown = false; draw(); }), V.h('div', { class: 'vis-row' }, btn), box, read);
    function draw() {
        box.innerHTML = `<table class="vis-table" style="width:100%"><tr><th>The need</th><td>${NEED[key][0]}</td></tr><tr><th>Use</th><td class="${shown ? 'hl' : ''}">${shown ? NEED[key][1] : '<i>decide first</i>'}</td></tr></table>`;
        btn.textContent = shown ? 'Hide' : 'Reveal';
        read.innerHTML = 'First decide the <b>nature</b>: law (must), framework or standard (how good practice can be structured), or code (best practice with listing force).';
    }
    draw();
};
// Topic 4 visuals
ML_VIS.t4_materiality = function (root) {
    const ISSUES = [
        ['E', 'Energy use'], ['E', 'GHG emissions'], ['E', 'Water'], ['E', 'Waste and pollution'], ['E', 'Land use and biodiversity'],
        ['S', 'Labour standards'], ['S', 'Health and safety'], ['S', 'Supply-chain practices'], ['S', 'Data privacy'], ['S', 'Community relations'],
        ['G', 'Board oversight'], ['G', 'Bribery and corruption'], ['G', 'Executive pay'], ['G', 'Reporting controls']];
    // 0 = low, 1 = relevant, 2 = highly material
    const IND = {
        'Semiconductor': [[2, 1, 2, 2, 0, 1, 2, 1, 0, 1, 1, 1, 1, 1], 'Water availability can halt fabs: E (drought) → production stops → revenue and delivery commitments missed.'],
        'Bank': [[0, 1, 0, 0, 0, 0, 0, 0, 2, 0, 2, 2, 1, 2], 'Governance, data privacy and the ESG exposure of borrowers dominate: G failure → fraud or data breach → regulator, reputation, funding cost.'],
        'Plantation': [[1, 1, 1, 1, 2, 2, 2, 2, 0, 2, 1, 1, 0, 1], 'Land use, biodiversity and labour dominate: forced-labour allegation → import restrictions → products blocked → lost revenue.'],
        'Software consultancy': [[1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 1, 1, 1, 1], 'Privacy and human capital matter most; emissions barely move value. Copying an oil company\'s ESG plan would miss the real risks.'],
        'Oil and gas': [[2, 2, 1, 2, 2, 1, 2, 1, 0, 2, 2, 2, 1, 2], 'GHG and the energy transition are strategic: regulation and investor exclusion can strand assets (index exclusion → capital-market access).'],
        'Manufacturer': [[2, 2, 1, 2, 0, 2, 2, 2, 0, 1, 2, 1, 1, 1], 'Energy, emissions, worker safety and suppliers: unsafe conditions → accident → shutdown → lost revenue → valuation.'],
    };
    let ind = 'Plantation';
    const box = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    root.append(V.seg(Object.keys(IND).map(k => [k, k]), ind, v => { ind = v; draw(); }), box, read);
    const shade = ['#f1f5f9', '#fde68a', '#fb7185'], word = ['low', 'relevant', 'MATERIAL'];
    function draw() {
        const lv = IND[ind][0];
        let rows = '';
        ['E', 'S', 'G'].forEach(p => {
            const cells = ISSUES.map((x, i) => [x, i]).filter(([x]) => x[0] === p)
                .map(([x, i]) => `<td style="background:${shade[lv[i]]};font-weight:${lv[i] === 2 ? 800 : 400}">${x[1]}<br><small>${word[lv[i]]}</small></td>`).join('');
            rows += `<tr><th>${p}</th>${cells}</tr>`;
        });
        box.innerHTML = `<table class="vis-table vis-heat">${rows}</table>`;
        const top = ISSUES.filter((x, i) => lv[i] === 2).map(x => x[1].toLowerCase());
        read.innerHTML = `<b>${ind}</b>: highly material issues are ${top.join(', ')}. ${IND[ind][1]} Materiality turns an endless ESG checklist into the few issues that can move this firm's objectives and value.`;
    }
    draw();
};

ML_VIS.t4_esg_chain = function (root) {
    const CASES = {
        labour: ['Forced-labour allegation in the supply chain (S)', [['Supplier accused of forced labour', 'S issue'], ['Import restrictions (withhold release orders)', 'compliance'], ['Products blocked at the border', 'operational'], ['Lost revenue', 'business'], ['Customers and investors question the firm', 'reputational'], ['Lower valuation, costlier capital', 'enterprise value']]],
        drought: ['Drought near the factory (E)', [['Drought', 'E condition'], ['Water shortage', 'operational'], ['Production declines', 'operational'], ['Revenue declines', 'business'], ['Cash flow deteriorates', 'financial'], ['Liquidity pressure', 'liquidity']]],
        green: ['Unverified "carbon neutral" claim (E + G)', [['Marketing claims carbon neutrality', 'E claim'], ['Nobody verified the data', 'G failure'], ['Consumers and NGOs expose the gap', 'reputational'], ['Regulator investigates misleading claims', 'compliance / legal'], ['Fines and lost sales', 'financial'], ['Trust and ESG-index eligibility fall', 'enterprise value']]],
        board: ['Bonuses tied only to short-term profit (G)', [['Pay rewards short-term EBITDA only', 'G issue'], ['Safety and environmental incidents rise', 'operational / E / S'], ['Shareholders vote against remuneration', 'governance'], ['Director accountability questioned', 'reputational'], ['Investors demand a higher return', 'financial'], ['Long-term value eroded', 'enterprise value']]],
    };
    let key = 'labour', step = 1;
    const stage = V.h('div', { class: 'vis-pipeline' }), read = V.h('p', { class: 'vis-readout' });
    const next = V.btn('Next step', () => { const n = CASES[key][1].length; step = step >= n ? 1 : step + 1; draw(); }, 'primary');
    root.append(V.seg(Object.entries(CASES).map(([k, c]) => [k, c[0].split(' (')[0]]), key, v => { key = v; step = 1; draw(); }), V.h('div', { class: 'vis-row' }, next), stage, read);
    const tone = t => /E|S |S$|G issue|G failure|claim/.test(t) ? V.C.violet : /value/.test(t) ? V.C.rose : /financial|liquidity/.test(t) ? V.C.amber : V.C.sky;
    function draw() {
        const steps = CASES[key][1];
        V.clear(stage);
        steps.slice(0, step).forEach(([t, cat], i) => {
            stage.append(V.h('div', { class: 'vis-prow vis-chainrow' }, V.h('b', {}, (i + 1) + '. ' + t),
                V.h('span', { class: 'vis-chip', style: { borderColor: tone(cat), background: tone(cat) + '18' } }, cat)));
        });
        next.textContent = step >= steps.length ? '↺ Start again' : 'Next step';
        read.innerHTML = step >= steps.length ? `<b>${CASES[key][0]}</b> ended as an enterprise-value problem. Answer with the chain, not one label: ESG driver → enterprise risks → value impact.`
            : 'Ask at each step: which enterprise risk has the ESG issue turned into now?';
    }
    draw();
};
// Topic 4 visuals (part 2): concept-explanation widgets
ML_VIS.t4_time_horizon_sim = function (root) {
    let h = 0.6;
    const YEARS = 20, PRICE = 5, W = 560, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.slider('Share of the forest cut each year', 0.05, 1, 0.05, h, v => { h = v; draw(); }, v => Math.round(v * 100) + '%'), svg, read);
    const run = rate => {
        let S = 100, tot = 0; const yr = [];
        for (let y = 0; y < YEARS; y++) { const cut = rate * S; tot += cut * PRICE; yr.push(cut * PRICE); S = S - cut; S += 0.3 * S * (1 - S / 100); }
        return { yr, tot, S };
    };
    function draw() {
        const a = run(h), best = run(0.15), L = 50, T = 14, PW = 490, PH = 190, top = Math.max(...a.yr, 60);
        V.clear(svg); const r = V.rng(5), bw = PW / YEARS - 4;
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.3, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.3, r);
        a.yr.forEach((v, i) => { const hh = v / top * PH; svg.append(V.s('rect', { x: L + 2 + i * (bw + 4), y: T + PH - hh, width: bw, height: Math.max(hh, 0.5), fill: V.C.amber, opacity: 0.75 })); });
        const bl = best.yr.map((v, i) => (i ? 'L' : 'M') + (L + 2 + i * (bw + 4) + bw / 2) + ' ' + (T + PH - v / top * PH)).join(' ');
        svg.append(V.s('path', { d: bl, fill: 'none', stroke: V.C.green, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }));
        V.text(svg, L + PW, T + 10, 'bars: your cutting rate · dashed: sustainable 15%', { size: 12, anchor: 'end', color: '#64748b' });
        V.text(svg, L + PW / 2, H - 6, 'years →   (profit per year, RMm)', { size: 12, color: '#64748b' });
        read.innerHTML = `Year-1 profit: <b>RM${V.fmt(a.yr[0], 0)}m</b>. 20-year total: <b>RM${V.fmt(a.tot, 0)}m</b>; forest left: ${V.fmt(a.S, 0)}%. ` +
            `A sustainable 15% cut earns RM${V.fmt(best.yr[0], 0)}m in year 1 but <b>RM${V.fmt(best.tot, 0)}m</b> over 20 years. ` +
            (a.tot < best.tot ? '<b>Counter-intuitive:</b> cutting more today leaves you with less in total: the activity destroys the capacity it depends on.' : 'You are near the sustainable rate: present needs met without destroying future capacity.');
    }
    draw();
};

ML_VIS.t4_externality_slider = function (root) {
    let p = 60, internal = false;
    const W = 560, H = 210, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const tb = V.btn('Regulator makes the firm pay (fines / carbon price)', () => { internal = !internal; tb.classList.toggle('primary', internal); draw(); });
    root.append(V.slider('Pollution allowed (cheaper waste disposal)', 0, 100, 10, p, v => { p = v; draw(); }, v => v + '%'), V.h('div', { class: 'vis-row' }, tb), svg, read);
    function draw() {
        const ext = 0.006 * p * p, profit = 80 + 0.4 * p - (internal ? ext : 0), society = 80 + 0.4 * p - ext;
        const items = [['Reported company profit', profit, V.C.amber], ['Cost pushed onto society', ext, V.C.rose], ['Net benefit to society', society, V.C.green]];
        V.clear(svg); const r = V.rng(7);
        items.forEach(([lab, v, c], i) => {
            const y = 20 + i * 58, w = Math.max(v, 0) * 2.6;
            V.text(svg, 10, y + 18, lab, { size: 13, anchor: 'start' });
            V.rrect(svg, 200, y, Math.max(w, 2), 36, c, c + '22', r);
            V.text(svg, 206 + w, y + 18, 'RM' + V.fmt(v, 0) + 'm', { size: 14, weight: 700, color: c, anchor: 'start' });
        });
        read.innerHTML = internal ? '<b>The hidden cost is now on the firm\'s books.</b> What looked like extra profit was an environmental liability waiting to become a financial one: regulatory, legal and reputational risk.' :
            `More pollution lifts reported profit to RM${V.fmt(profit, 0)}m, but society bears RM${V.fmt(ext, 0)}m of hidden cost. <b>Counter-intuitive:</b> the most "profitable" setting can be the one destroying the most value. Switch on regulation to see the cost come home.`;
    }
    draw();
};

ML_VIS.t4_greenwash_detector = function (root) {
    const EV = [['base', 'Measured emissions baseline', 25], ['verify', 'Third-party verification', 25], ['scope', 'Suppliers / full scope included', 20], ['owner', 'Board-approved, named owner', 15], ['method', 'Published methodology', 15]];
    const on = {}; let claim = 90;
    const W = 560, H = 150, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const btns = V.h('div', { class: 'vis-row' }, EV.map(([k, t, w]) => {
        const b = V.h('button', { type: 'button', class: 'vis-btn' }, '+ ' + t);
        b.addEventListener('click', () => { on[k] = !on[k]; b.classList.toggle('primary', !!on[k]); b.textContent = (on[k] ? '● ' : '+ ') + t; draw(); });
        return b;
    }));
    root.append(V.slider('Strength of the public claim', 0, 100, 5, claim, v => { claim = v; draw(); }, v => v < 30 ? '"we are trying"' : v < 70 ? '"greener than before"' : '"100% carbon neutral"'), btns, svg, read);
    function draw() {
        const ev = EV.reduce((a, [k, , w]) => a + (on[k] ? w : 0), 0), gap = claim - ev;
        V.clear(svg); const r = V.rng(2);
        [['Claim', claim, V.C.amber], ['Evidence', ev, V.C.green]].forEach(([l, v, c], i) => {
            const y = 14 + i * 52;
            V.text(svg, 10, y + 18, l, { size: 14, anchor: 'start', weight: 700 });
            V.rrect(svg, 100, y, Math.max(v * 4.2, 2), 36, c, c + '22', r);
            V.text(svg, 106 + v * 4.2, y + 18, v, { size: 14, weight: 700, anchor: 'start', color: c });
        });
        const verdict = gap <= 10 ? ['credible', V.C.green] : gap <= 40 ? ['exaggerated', V.C.amber] : ['GREENWASHING RISK', V.C.rose];
        V.text(svg, 10, 134, 'Gap = ' + Math.max(gap, 0) + ' → ' + verdict[0], { size: 15, anchor: 'start', weight: 700, color: verdict[1] });
        read.innerHTML = 'Greenwashing = claim greater than evidence. Each piece of evidence is a <b>governance</b> act (measure, verify, own, disclose method). ' +
            '<b>Counter-intuitive:</b> a modest, honest claim with little evidence is safer than a bold claim with some evidence; the gap is what regulators (like ASIC with Tlou Energy) punish.';
    }
    draw();
};

ML_VIS.t4_score_vs_reality = function (root) {
    let polish = 70;
    const W = 560, H = 240, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.slider('Budget spent on polishing the score (vs real change)', 0, 100, 10, polish, v => { polish = v; draw(); }, v => v + '%'), svg, read);
    function draw() {
        const p = polish / 100, N = 6, score = [40], real = [40];
        for (let y = 1; y < N; y++) { score.push(Math.min(95, score[y - 1] + 6 + 10 * p)); real.push(Math.min(95, real[y - 1] + 9 * (1 - p))); }
        const L = 50, T = 14, PW = 470, PH = 180, X = i => L + i / (N - 1) * PW, Y = v => T + PH - v / 100 * PH;
        V.clear(svg); const r = V.rng(4);
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.3, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.3, r);
        [[score, V.C.amber, 'ESG score'], [real, V.C.green, 'real performance']].forEach(([arr, c, lab]) => {
            svg.append(V.s('path', { d: arr.map((v, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(v)).join(' '), fill: 'none', stroke: c, 'stroke-width': 3 }));
            V.text(svg, X(N - 1) - 4, Y(arr[N - 1]) - 10, lab, { size: 12, color: c, anchor: 'end', weight: 700 });
        });
        V.text(svg, L + PW / 2, H - 6, 'years →', { size: 12, color: '#64748b' });
        const gap = score[N - 1] - real[N - 1], risk = Math.min(95, Math.max(2, gap * 1.6));
        read.innerHTML = `After 5 years the score is <b>${Math.round(score[N - 1])}</b> but real performance is <b>${Math.round(real[N - 1])}</b>: a credibility gap of ${Math.round(gap)}. Rough chance the gap is exposed as greenwashing: <b>${Math.round(risk)}%</b>. ` +
            '<b>Counter-intuitive:</b> the fastest way to a high score is the slowest way to real value. Index inclusion (FTSE4Good) should be an outcome, not the objective.';
    }
    draw();
};

ML_VIS.t4_net_zero_calc = function (root) {
    let e0 = 100, cut = 10, off = 90;
    const W = 560, H = 300, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' }, V.slider('Real emission cuts vs baseline', 0, 80, 5, cut, v => { cut = v; draw(); }, v => v + '%'),
        V.slider('Offsets / removals bought', 0, 100, 5, off, v => { off = v; draw(); }, v => v + 'k t')), svg, read);
    function draw() {
        const gross = e0 * (1 - cut / 100), net = gross - off, target = e0 * 0.6;
        V.clear(svg); const r = V.rng(6), base = 150, sc = 1.1;
        V.rline(svg, 20, base, 540, base, '#64748b', 1.4, r);
        const bar = (x, v, c, lab) => { const hh = Math.abs(v) * sc; V.rrect(svg, x, v >= 0 ? base - hh : base, 90, Math.max(hh, 2), c, c + '22', r); V.text(svg, x + 45, v >= 0 ? base - hh - 12 : base + hh + 14, V.fmt(v, 0) + 'k', { size: 13, weight: 700, color: c }); V.text(svg, x + 45, 288, lab, { size: 12, color: '#475569' }); };
        bar(30, e0, V.C.slate, 'baseline E0');
        bar(150, gross, V.C.amber, 'gross now');
        bar(270, -off, V.C.green, 'removals');
        bar(390, net, net <= 0 ? V.C.green : V.C.rose, 'net');
        V.rline(svg, 140, base - target * sc, 250, base - target * sc, V.C.violet, 1.6, r, { 'stroke-dasharray': '6 4' });
        V.text(svg, 250, base - target * sc - 8, '40% cut target', { size: 11, color: V.C.violet, anchor: 'end' });
        const nz = net <= 0, met = gross <= target;
        read.innerHTML = `Net emissions: <b>${V.fmt(net, 0)}k t</b> → ${nz ? '<b>"net zero" can be claimed</b>' : 'not net zero'}. Real-cut target (E0 x 0.6 = ${V.fmt(target, 0)}k): ${met ? 'met' : '<b>missed</b>'}. ` +
            (nz && !met ? '<b>Counter-intuitive:</b> the firm is "net zero" while still emitting almost as much as before; it bought its way there. That gap between the claim and the operating reality is where greenwashing risk lives.' :
                'Net zero balances emissions with removals; it does not require zero gross emissions, but credible plans cut gross emissions first and offset the remainder.');
    }
    draw();
};

ML_VIS.t4_kri_lead = function (root) {
    const NM = [2, 3, 2, 4, 5, 7, 9, 12, 15, 18, 22, 26];  // monthly near-miss reports; serious accident in month 11
    let thr = 10;
    const W = 560, H = 230, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.slider('KRI alert threshold (near-misses per month)', 3, 25, 1, thr, v => { thr = v; draw(); }), svg, read);
    function draw() {
        const L = 40, T = 14, PW = 490, PH = 170, bw = PW / NM.length - 6, ACC = 10;
        V.clear(svg); const r = V.rng(8);
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.3, r);
        const alert = NM.findIndex(v => v >= thr), falseAlarms = NM.slice(0, 4).filter(v => v >= thr).length;
        NM.forEach((v, i) => {
            const x = L + 3 + i * (bw + 6), hh = v / 28 * PH, c = i === alert ? V.C.amber : i === ACC ? V.C.rose : V.C.sky;
            svg.append(V.s('rect', { x, y: T + PH - hh, width: bw, height: hh, fill: c, opacity: 0.8 }));
            V.text(svg, x + bw / 2, T + PH + 14, 'M' + (i + 1), { size: 11, color: '#64748b' });
        });
        const ty = T + PH - thr / 28 * PH;
        V.rline(svg, L, ty, L + PW, ty, V.C.amber, 1.6, r, { 'stroke-dasharray': '6 4' });
        V.text(svg, L + 4, ty - 6, 'alert threshold', { size: 11, color: V.C.amber, anchor: 'start' });
        const ax = L + 3 + ACC * (bw + 6) + bw / 2;
        V.text(svg, ax, T + 10, 'serious accident', { size: 12, color: V.C.rose, weight: 700 });
        const lead = alert < 0 ? -1 : ACC - alert;
        read.innerHTML = alert < 0 || lead <= 0 ? '<b>Too late:</b> the KRI never fired before the accident: that is reactive management (scandal → headlines → reaction).' :
            `The KRI fires in month ${alert + 1}: <b>${lead} months of warning</b> before the accident.` + (falseAlarms ? ` But set this low it also fires ${falseAlarms} time(s) in the quiet early months: a false-alarm cost.` : '') +
            ' ESG risk management earns its value through <b>earlier detection</b>; choosing the threshold is a trade-off between warning time and false alarms.';
    }
    draw();
};

ML_VIS.t4_concept_sorter = function (root) {
    const IT = {
        a: ['Meeting present needs without compromising future generations', 'Sustainability (the concept)'],
        b: ['17 goals and 169 targets agreed by the UN in 2015', 'SDGs (global goals)'],
        c: ['IOI maps its own strategy to the SDGs relevant to its operations', 'Corporate sustainability (business translation)'],
        d: ['Board oversight, labour standards and emissions as factors in judging a firm', 'ESG (organisational lens)'],
        e: ['120,000 tonnes of CO₂e emitted last year', 'ESG metric (measurement)'],
        f: ['Inclusion in the FTSE4Good Bursa Malaysia index', 'ESG rating / index (external outcome)'],
        g: ['A material E/S/G condition that could damage the value of the firm', 'ESG risk'],
        h: ['Advertising "carbon neutral" with no verified emissions data', 'Greenwashing'],
    };
    let key = 'a', shown = false;
    const box = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    const btn = V.btn('Reveal', () => { shown = !shown; draw(); }, 'primary');
    root.append(V.seg(Object.keys(IT).map((k, i) => [k, 'Statement ' + (i + 1)]), key, v => { key = v; shown = false; draw(); }), V.h('div', { class: 'vis-row' }, btn), box, read);
    function draw() {
        box.innerHTML = `<table class="vis-table" style="width:100%"><tr><th>Statement</th><td>${IT[key][0]}</td></tr><tr><th>Concept</th><td class="${shown ? 'hl' : ''}">${shown ? IT[key][1] : '<i>decide first</i>'}</td></tr></table>`;
        btn.textContent = shown ? 'Hide' : 'Reveal';
        read.innerHTML = 'Goal, global targets, business translation, organisational lens, measurement, external outcome, risk, misleading claim: eight different things that all sound like "sustainability".';
    }
    draw();
};
// Topic 5 visuals
ML_VIS.t5_volatility_choice = function (root) {
    // Plan A: RM9m or RM11m; Plan B: RM4m or RM18m (annual operating profit, from the notes)
    const PLANS = [['A', 9, 11, V.C.sky], ['B', 4, 18, V.C.violet]];
    let p = 50, need = 6;
    const W = 620, H = 230, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' },
        V.slider('Chance of the good year', 10, 90, 5, p, v => { p = v; draw(); }, v => v + '%'),
        V.slider('Profit needed to meet obligations', 0, 12, 0.5, need, v => { need = v; draw(); }, v => 'RM' + v + 'm')), svg, read);
    function draw() {
        V.clear(svg); const r = V.rng(51);
        const L = 60, R = 590, X = v => L + v / 20 * (R - L);
        V.rline(svg, L, 190, R, 190, V.C.ink, 1.4, r);
        for (let v = 0; v <= 20; v += 4) { V.rline(svg, X(v), 186, X(v), 194, V.C.ink, 1.2, r); V.text(svg, X(v), 208, 'RM' + v + 'm', { size: 11, color: '#64748b' }); }
        svg.append(V.s('rect', { x: L, y: 20, width: Math.max(0, X(need) - L), height: 160, fill: '#fee2e2', opacity: 0.6 }));
        V.rline(svg, X(need), 16, X(need), 186, V.C.red, 2, r, { 'stroke-dasharray': '6 5' });
        V.text(svg, X(need) + 6, 26, 'must earn at least RM' + need + 'm', { size: 12, color: V.C.red, anchor: 'start', weight: 700 });
        const res = [];
        PLANS.forEach(([n, lo, hi, col], i) => {
            const y = 75 + i * 65, ev = (p / 100) * hi + (1 - p / 100) * lo, breach = lo < need;
            V.rline(svg, X(lo), y, X(hi), y, col, 3, r);
            [lo, hi].forEach(v => svg.append(V.s('circle', { cx: X(v), cy: y, r: 8, fill: v === lo && breach ? V.C.red : col, stroke: '#fff', 'stroke-width': 2 })));
            svg.append(V.s('rect', { x: X(ev) - 3, y: y - 16, width: 6, height: 32, fill: V.C.ink }));
            V.text(svg, L - 8, y, 'Plan ' + n, { size: 14, weight: 700, anchor: 'end', color: col });
            V.text(svg, X(ev), y - 26, 'average RM' + V.fmt(ev, 1) + 'm', { size: 12, weight: 700 });
            res.push({ n, ev, breach, lo });
        });
        const [A, B] = res;
        let msg = `Averages: A <b>RM${V.fmt(A.ev, 1)}m</b>, B <b>RM${V.fmt(B.ev, 1)}m</b>. `;
        if (A.breach && B.breach) msg += 'Even the narrow plan\'s bad year falls short: neither plan fits. Rethink the strategy, the financing or the obligations.';
        else if (B.breach) msg += `B has the ${B.ev > A.ev ? 'higher' : 'lower'} average, but its bad year (RM4m) cannot cover the RM${need}m Meridian must earn. <b>A is the defensible choice</b> unless capacity to absorb the downside is raised first.`;
        else msg += B.ev > A.ev ? 'Both bad years are survivable, so B\'s wider range buys a higher average: <b>B may be worth pursuing</b> if its return justifies the variation.' : 'Both are survivable, and B does not even pay for its extra variation here: A looks better.';
        read.innerHTML = msg + ' <span class="vis-note">The notes give no probabilities; the slider is a teaching assumption. Volatility is judged against objectives and capacity, not minimised for its own sake.</span>';
    }
    draw();
};

ML_VIS.t5_eva_lab = function (root) {
    // Base case from the notes: NOPAT RM12m, invested capital RM100m, WACC 10%.
    const EV = {
        disrupt: ['Supplier disruption hits', 'NOPAT'],
        buffer: ['Hold a RM5m safety-stock buffer', 'capital'],
        plant: ['Energy-efficient plant (illustrative)', 'NOPAT + capital'],
    };
    const on = { disrupt: false, buffer: false, plant: false };
    let wacc = 10;
    const W = 620, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const btns = Object.entries(EV).map(([k, [lab]]) => {
        const b = V.btn(lab, () => { on[k] = !on[k]; b.classList.toggle('primary', on[k]); draw(); });
        return b;
    });
    root.append(V.h('div', { class: 'vis-row' }, ...btns),
        V.h('div', { class: 'vis-row' }, V.slider('WACC (needs financing evidence)', 8, 12, 0.5, wacc, v => { wacc = v; draw(); }, v => v + '%')), svg, read);
    function draw() {
        let nopat = 12, cap = 100;
        const moved = [];
        if (on.disrupt) { const loss = on.buffer ? 1 : 3; nopat -= loss; moved.push(`disruption cuts NOPAT by RM${loss}m${on.buffer ? ' (the buffer keeps production going, so the loss is smaller)' : ''}`); }
        if (on.buffer) { cap += 5; moved.push('buffer adds RM5m of invested capital (charge +RM' + V.fmt(5 * wacc / 100, 2) + 'm)'); }
        if (on.plant) { nopat += 1.5; cap += 15; moved.push('plant saves RM1.5m of energy cost but ties up RM15m more capital'); }
        if (wacc !== 10) moved.push(`WACC ${wacc > 10 ? 'rises' : 'falls'} to ${wacc}%: only defensible with evidence about the financing mix and costs`);
        const charge = cap * wacc / 100, eva = nopat - charge;
        V.clear(svg); const r = V.rng(52);
        const base = 200, k = 12, bars = [['NOPAT', nopat, V.C.sky, V.C.skyS], ['capital charge', charge, V.C.amber, V.C.amberS]];
        V.rline(svg, 40, base, 380, base, V.C.ink, 1.4, r);
        bars.forEach(([lab, v, col, fill], i) => {
            const x = 70 + i * 150, h = v * k;
            V.rrect(svg, x, base - h, 90, h, col, fill, r);
            V.text(svg, x + 45, base - h - 14, 'RM' + V.fmt(v, 2) + 'm', { size: 14, weight: 700, color: col });
            V.text(svg, x + 45, base + 16, lab, { size: 12, color: '#64748b' });
        });
        V.text(svg, 265, 236, `(capital RM${cap}m x WACC ${wacc}%)`, { size: 12, color: '#64748b' });
        const col = eva >= 0 ? V.C.green : V.C.red;
        V.text(svg, 500, 80, 'EVA', { size: 18, weight: 700, color: col });
        V.text(svg, 500, 118, (eva < 0 ? '-' : '') + 'RM' + V.fmt(Math.abs(eva), 2) + 'm', { size: 28, weight: 700, color: col });
        V.text(svg, 500, 156, eva >= 0 ? 'NOPAT covers the capital charge' : 'positive NOPAT, but it no longer', { size: 12, color: '#475569' });
        V.text(svg, 500, 174, eva >= 0 ? '' : 'covers the capital charge', { size: 12, color: '#475569' });
        read.innerHTML = `EVA = RM${V.fmt(nopat, 2)}m - RM${cap}m x ${wacc}% = <b>${eva < 0 ? '-' : ''}RM${V.fmt(Math.abs(eva), 2)}m</b>. ` +
            (moved.length ? 'What moved: ' + moved.join('; ') + '. ' : 'Base case from the notes. Switch events on to see which input each one moves. ') +
            (on.buffer && on.disrupt ? 'The buffer\'s benefit is already inside the revised NOPAT: do not add it again as a separate gain. ' : '') +
            '<span class="vis-note">The RM1m disruption loss with a buffer and the plant figures are teaching assumptions; EVA is an economic charge, not a cash payment.</span>';
    }
    draw();
};

ML_VIS.t5_control_worth = function (root) {
    // From the notes (19B): control costs RM0.4m a year after tax and avoids a RM1m loss when the disruption occurs.
    let every = 10, loss = 1, buffer = 2;
    const W = 620, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' },
        V.slider('Disruption once every', 1, 20, 1, every, v => { every = v; draw(); }, v => v + ' yr'),
        V.slider('Loss avoided per event', 0.5, 6, 0.5, loss, v => { loss = v; draw(); }, v => 'RM' + v + 'm'),
        V.slider('Largest loss cash can absorb', 0.5, 6, 0.5, buffer, v => { buffer = v; draw(); }, v => 'RM' + v + 'm')), svg, read);
    function draw() {
        V.clear(svg); const r = V.rng(53);
        const L = 50, T = 18, PW = 540, PH = 180, YRS = 20, maxV = Math.max(0.4 * YRS, loss * Math.floor(YRS / every), 1);
        const X = t => L + t / YRS * PW, Y = v => T + PH - v / maxV * PH;
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.4, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.4, r);
        V.text(svg, L + PW / 2, H - 6, 'years →', { size: 12, color: '#64748b' });
        [0, 5, 10, 15, 20].forEach(t => V.text(svg, X(t), T + PH + 18, String(t), { size: 11, color: '#64748b' }));
        V.text(svg, L - 6, T + 6, 'RM' + V.fmt(maxV, 1) + 'm', { size: 11, color: '#64748b', anchor: 'end' });
        V.rline(svg, X(0), Y(0), X(YRS), Y(0.4 * YRS), V.C.amber, 2.4, r);
        V.text(svg, X(YRS) - 4, Y(0.4 * YRS) - 12, 'cumulative cost', { size: 12, color: V.C.amber, anchor: 'end', weight: 700 });
        let d = `M${X(0)} ${Y(0)}`, cum = 0;
        for (let t = 1; t <= YRS; t++) { const prev = cum; if (t % every === 0) cum += loss; d += ` L${X(t)} ${Y(prev)} L${X(t)} ${Y(cum)}`; }
        svg.append(V.s('path', { d, fill: 'none', stroke: V.C.green, 'stroke-width': 2.6 }));
        V.text(svg, X(YRS) - 14, Y(cum) - 12, 'cumulative loss avoided', { size: 12, color: V.C.green, anchor: 'end', weight: 700 });
        for (let t = every; t <= YRS; t += every) svg.append(V.s('circle', { cx: X(t), cy: T + PH + 1, r: 5, fill: loss > buffer ? V.C.red : V.C.green }));
        const expBenefit = loss / every, worth = expBenefit >= 0.4;
        let msg = `Expected avoided loss = RM${loss}m ÷ ${every} years = <b>RM${V.fmt(expBenefit, 2)}m a year</b> against a RM0.4m cost: on expected value alone the control ${worth ? '<b>pays for itself</b>' : '<b>does not pay</b>'}. `;
        msg += `The scenario "RM${loss}m &gt; RM0.4m, so buy it" answers a different question: it ignores how often the event happens. `;
        if (loss > buffer && worth) msg += `One event (RM${loss}m) would also exceed the RM${buffer}m Meridian can absorb (red dots), so <b>both arguments point the same way</b>.`;
        else if (loss > buffer) msg += `<b>But one event (RM${loss}m) would exceed the RM${buffer}m Meridian can absorb</b> (red dots): a severe event can threaten liquidity even when the expected benefit looks small, so the control may still be justified.`;
        else msg += 'Each event is survivable from cash, so the expected-value comparison carries more weight here.';
        read.innerHTML = msg + ' <span class="vis-note">Teaching assumptions: independent years, a fixed loss size, and a control that always works.</span>';
    }
    draw();
};

ML_VIS.t5_kri_dashboard = function (root) {
    // Fictional supplier-concentration KRI (19D): share of critical input traced to one factory, by month.
    const TRUE = [62, 64, 66, 69, 72, 75, 78, 78, 79, 80, 80, 81];
    let trig = 70, split = false, second = false;
    const W = 620, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const bSplit = V.btn('Split orders between two distributors', () => { split = !split; bSplit.classList.toggle('primary', split); draw(); });
    const bSecond = V.btn('Qualify a genuine second source', () => { second = !second; bSecond.classList.toggle('primary', second); draw(); });
    root.append(V.h('div', { class: 'vis-row' }, V.slider('KRI trigger', 50, 90, 1, trig, v => { trig = v; draw(); }, v => v + '%'), bSplit, bSecond), svg, read);
    function draw() {
        const real = TRUE.map((v, i) => second && i >= 7 ? Math.round(v - (i - 6) * 6) : v).map(v => Math.max(v, 45));
        const shown = real.map((v, i) => split && i >= 7 ? Math.round(v / 2) : v);
        V.clear(svg); const r = V.rng(54);
        const L = 50, T = 14, PW = 540, PH = 190, X = i => L + i / 11 * PW, Y = v => T + PH - (v - 20) / 80 * PH;
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.4, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.4, r);
        ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].forEach((m, i) => V.text(svg, X(i), T + PH + 14, m, { size: 11, color: '#64748b' }));
        [20, 50, 80, 100].forEach(v => V.text(svg, L - 6, Y(v), v + '%', { size: 11, color: '#64748b', anchor: 'end' }));
        svg.append(V.s('rect', { x: L, y: T, width: PW, height: Math.max(0, Y(trig) - T), fill: '#fee2e2', opacity: 0.55 }));
        V.rline(svg, L, Y(trig), L + PW, Y(trig), V.C.red, 1.8, r, { 'stroke-dasharray': '6 5' });
        V.text(svg, L + 6, Y(trig) - 9, 'trigger ' + trig + '%', { size: 12, color: V.C.red, anchor: 'start', weight: 700 });
        if (split) {
            svg.append(V.s('path', { d: real.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' '), fill: 'none', stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
            V.text(svg, X(11) - 4, Y(real[11]) - 12, 'real: one factory', { size: 12, color: '#64748b', anchor: 'end' });
        }
        svg.append(V.s('path', { d: shown.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' '), fill: 'none', stroke: V.C.indigo, 'stroke-width': 2.6 }));
        shown.forEach((v, i) => svg.append(V.s('circle', { cx: X(i), cy: Y(v), r: 5, fill: v >= trig ? V.C.red : V.C.green, stroke: '#fff', 'stroke-width': 1.5 })));
        const first = shown.findIndex(v => v >= trig), months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        let msg = first < 0 ? 'The dashboard never turns red at this trigger. ' : `First breach: <b>${months[first]}</b> (${shown[first]}%). The procurement owner checks the data and common ownership, operations checks how fast an alternative could supply, finance checks cash, and an executive decides: fund a second qualification, slow the expansion, or approve a time-limited acceptance. `;
        if (split && !second) msg += '<b>Since August the dashboard shows about 40%, but both distributors buy from the same factory: the real dependency is still about 80%.</b> The number fell; the risk did not. Ask WHY an indicator moved. ';
        else if (second) msg += 'A genuinely independent second source lowers the real dependency, so the indicator and the risk fall together. ';
        read.innerHTML = msg + '<span class="vis-note">The 70% trigger and the monthly figures are fictional; a threshold must be designed for the business, not copied as an industry standard.</span>';
    }
    draw();
};
// Topic 6 visuals
ML_VIS.t6_silo_connect = function (root) {
    const DEPTS = [
        ['Procurement', 'One overseas supplier, normally reliable; a severe flood could close it for about 4 weeks.', 'Supplier usually delivers on time: low concern.'],
        ['Operations', 'One week of usable stock of the critical component; no tested alternative.', 'A short delay is covered by stock: manageable.'],
        ['Sales', 'Several customers expect urgent deliveries this quarter.', 'Customers have been patient before: manageable.'],
        ['Finance', 'Limited short-term cash buffer; receipts arrive when goods are delivered.', 'Collections are steady: cash is fine.'],
    ];
    const LINKS = [
        ['Procurement shares with Operations', 'a 4-week outage against 1 week of stock leaves about 3 weeks with no component', 'supplier shutdown → missing component'],
        ['Operations shares with Sales', 'the line stops after week 1, so urgent orders miss their dates', 'delayed production → missed deliveries'],
        ['Sales shares with Finance', 'late deliveries mean late invoices and late receipts while costs continue', 'delayed receipts → liquidity and reputation pressure'],
    ];
    const on = [false, false, false];
    const cards = V.h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '8px 0' } });
    const read = V.h('p', { class: 'vis-readout' });
    const btns = LINKS.map((l, i) => {
        const b = V.btn('+ ' + l[0], () => { on[i] = !on[i]; draw(); });
        return b;
    });
    root.append(V.h('p', { class: 'vis-note' }, 'Orion Components (fictional). Each department rates the same flood scenario from its own data. Connect them one link at a time.'),
        V.h('div', { class: 'vis-row' }, btns, V.btn('Reset', () => { on.fill(false); draw(); })), cards, read);
    function draw() {
        V.clear(cards);
        DEPTS.forEach(([name, sees, verdict], i) => {
            const linked = (i > 0 && on[i - 1]) || (i < 3 && on[i]);
            cards.append(V.h('div', { style: { flex: '1 1 170px', border: '2px solid ' + (linked ? V.C.violet : '#cbd5e1'), borderRadius: '10px', padding: '8px 10px', background: linked ? V.C.violetS : '#fff', fontSize: '13px', lineHeight: '1.5' } },
                V.h('b', { style: { fontFamily: V.FONT, fontSize: '16px', color: V.C.violet } }, name),
                V.h('div', {}, sees),
                V.h('div', { style: { marginTop: '4px', color: '#047857' } }, 'Local view: ' + verdict)));
        });
        btns.forEach((b, i) => { b.classList.toggle('primary', on[i]); b.textContent = (on[i] ? '● ' : '+ ') + LINKS[i][0]; });
        const n = on.filter(Boolean).length;
        if (!n) {
            read.innerHTML = '<b>Silo view:</b> four local ratings, all acceptable, and each one is <b>correct about its own slice</b>. Nobody has asked what one flood does to all four at once.';
            return;
        }
        const chain = ['flood'].concat(LINKS.filter((l, i) => on[i]).map(l => l[2]));
        const facts = LINKS.filter((l, i) => on[i]).map(l => l[1]);
        read.innerHTML = `<b>Enterprise view (${n} of 3 links shared):</b> ${chain.join(' → ')}.<br>${facts.map(f => '● ' + f).join('<br>')}` +
            (n === 3 ? '<br><b>Combined: the same event threatens both the delivery objective and the cash buffer, so it is an enterprise decision.</b> Notice that no department changed its own rating. The exposure was in the connections, and local owners are still the ones who know the stock, the supplier and the customers.'
                : '<br>Part of the chain is still hidden. Integration is about the links that remain unshared.');
    }
    draw();
};

ML_VIS.t6_gap_calc = function (root) {
    let stock = 1, outage = 4, alt = 'none', shared = false;
    const BURN = 2, BUFFER = 5; // RM m of delayed receipts per stopped week; agreed cash buffer (illustrative)
    const svgBox = V.h('div'), read = V.h('div', { class: 'vis-readout' });
    root.append(
        V.h('p', { class: 'vis-note' }, 'Illustrative Orion figures: each week the line is stopped delays about RM2m of receipts; the agreed cash buffer is RM5m.'),
        V.slider('Usable stock (weeks)', 0, 6, 1, stock, v => { stock = v; draw(); }),
        V.slider('Supplier outage (weeks)', 1, 8, 1, outage, v => { outage = v; draw(); }),
        V.h('div', { class: 'vis-row' }, V.h('span', { class: 'vis-note' }, 'Second source:'),
            V.seg([['none', 'None'], ['after', 'Qualify after the flood (6 wks)'], ['advance', 'Qualified in advance (ships in 1 wk)']], alt, v => { alt = v; draw(); })),
        V.h('div', { class: 'vis-row' }, V.h('span', { class: 'vis-note' }, 'Second source uses the same flooded upstream factory?'),
            V.seg([['no', 'No'], ['yes', 'Yes']], 'no', v => { shared = v === 'yes'; draw(); })),
        svgBox, read);
    function draw() {
        const altReady = shared || alt === 'none' ? Infinity : (alt === 'advance' ? 1 : 6);
        const resume = Math.min(outage, altReady);
        const gap = Math.max(0, resume - stock), cash = gap * BURN;
        const narrow = (root.clientWidth || 600) < 520;
        const W = narrow ? 380 : 560, H = 190, x0 = narrow ? 112 : 120, sc = (W - x0 - 20) / 8, r = V.rng(7);
        const g = V.svg(W, H);
        for (let w = 0; w <= 8; w++) { V.rline(g, x0 + w * sc, 162, x0 + w * sc, 168, '#94a3b8', 1, r); V.text(g, x0 + w * sc, 180, String(w), { size: 12, color: '#64748b' }); }
        V.text(g, x0 - 10, 180, 'week', { size: 12, anchor: 'end', color: '#64748b' });
        const bar = (y, a, b, color, fill, label) => {
            V.text(g, x0 - 10, y + 13, label, { size: 14, anchor: 'end' });
            if (b > a) V.rrect(g, x0 + a * sc, y, (b - a) * sc, 26, color, fill, r);
        };
        bar(14, 0, stock, V.C.green, V.C.greenS, 'stock lasts');
        bar(54, 0, outage, V.C.rose, V.C.roseS, 'supplier out');
        if (altReady < Infinity) bar(94, altReady, 8, V.C.sky, V.C.skyS, 'second source');
        else V.text(g, x0 - 10, 107, 'second source', { size: 14, anchor: 'end', color: '#94a3b8' });
        if (altReady === Infinity) V.text(g, x0 + 6, 107, shared && alt !== 'none' ? 'useless: same upstream factory' : 'none available', { size: 13, anchor: 'start', color: '#94a3b8' });
        bar(130, stock, Math.max(stock, resume), V.C.red, '#fecaca', 'line stopped');
        svgBox.replaceChildren(g);
        const breach = cash > BUFFER;
        read.innerHTML =
            `<b>Analyse:</b> supply resumes in week ${resume}; stock runs out after week ${stock}, so ` +
            (gap ? `the line stops for <b>${gap} week${gap === 1 ? '' : 's'}</b>, delaying about RM${cash}m of receipts.` : 'the line <b>does not stop</b> in this scenario.') +
            ' That describes what could happen; it does not yet say whether it is acceptable.<br>' +
            `<b>Evaluate:</b> compare with the criterion (RM${BUFFER}m buffer): ${breach ? '<b>breached, so escalate</b> for a decision under the governance rules.' : 'within the buffer, so the exposure may be acceptable, subject to review.'} A breach says a decision is needed; it does not say which treatment is best.<br>` +
            `<b>Treat:</b> ${alt === 'none' ? 'no second source yet. Options: qualify one in advance, hold more stock, arrange contingency financing or stage commitments; each costs money.' : shared ? 'the second source shares the flooded upstream factory, so it does <b>not</b> address the common cause. A contract on paper is not a working control.' : alt === 'after' ? 'qualifying only after the flood takes 6 weeks, longer than most outages, so it barely helps. Timing is part of the treatment.' : 'advance qualification cuts the gap, but it costs money and capacity must be tested; monitoring must keep checking it is still available.'}`;
    }
    draw();
};

function t6Quiz(root, items, options, intro) {
    let key = Object.keys(items)[0], picked = null;
    const stem = V.h('p', { class: 'vis-readout' }), opts = V.h('div', { class: 'vis-row' }), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('p', { class: 'vis-note' }, intro), V.seg(Object.entries(items).map(([k, it]) => [k, it[0]]), key, v => { key = v; picked = null; draw(); }), stem, opts, read);
    function draw() {
        const [, full, ans, why] = items[key];
        stem.innerHTML = '<b>' + full + '</b>';
        V.clear(opts);
        options.forEach(o => {
            const b = V.btn(o, () => { picked = o; draw(); });
            if (picked && o === ans) b.classList.add('primary');
            if (picked === o && o !== ans) b.style.borderColor = V.C.red;
            opts.append(b);
        });
        read.innerHTML = !picked ? 'Pick an answer.' : (picked === ans ? '<b>Correct: ' + ans + '.</b> ' : '<b>Not ' + picked + '; it is ' + ans + '.</b> ') + why;
    }
    draw();
}

ML_VIS.t6_process_sorter = function (root) {
    const STAGES = ['Establish context', 'Identify', 'Analyse', 'Evaluate', 'Treat', 'Communicate and consult', 'Monitor and review'];
    t6Quiz(root, {
        a: ['Set criteria', 'Management defines the 95% on-time delivery objective, the cash-buffer tolerance and the next-quarter horizon.', 'Establish context', 'Objectives, scope and criteria come before any risk is listed: the same outage matters differently to different objectives.'],
        b: ['List events', 'The team lists a flood, a supplier shutdown and a transport interruption as possible events.', 'Identify', 'Identification asks what might happen, how and why: sources, events and possible consequences.'],
        c: ['3-week gap', 'One week of stock against a four-week outage gives a possible three-week production gap.', 'Analyse', 'Analysis describes how the exposure could develop, with its likelihood, consequences and assumptions.'],
        d: ['Compare with buffer', 'Finance compares the estimated cash shortfall with the agreed buffer and finds it would be breached.', 'Evaluate', 'Evaluation compares the analysed result with criteria and decides whether action needs to be considered. A breach signals escalation, not the best treatment.'],
        e: ['Second supplier', 'Management decides to reduce supplier dependence by qualifying a second source.', 'Treat', 'This is the chosen response strategy (reduce). The specific tests and approvals that put it into practice are control activities.'],
        f: ['Ops briefs procurement', 'Operations explains the component\'s technical limits to procurement while risks are being identified.', 'Communicate and consult', 'Consultation runs alongside every step: it brings the right knowledge in at identification, not only in the final report.'],
        g: ['Capacity check', 'Each quarter, procurement checks whether the backup supplier\'s capacity is still available and tested.', 'Monitor and review', 'Monitoring checks over time whether the response still works and whether assumptions have changed. A board report alone is not proof that a control was tested.'],
    }, STAGES, 'Each activity belongs to one part of the process diagram. The verbs are close; the questions they answer are not.');
};

ML_VIS.t6_term_sorter = function (root) {
    const CATS = ['COSO objective', 'COSO component', 'COSO level', 'Later 5-part COSO', 'ISO 31000:2009 principle'];
    t6Quiz(root, {
        rep: ['Reporting', '"Reporting"', 'COSO objective', 'One of the four objective categories on the top face of the older cube: strategic, operations, reporting, compliance. It is what is pursued.'],
        bu: ['Business unit', '"Business unit"', 'COSO level', 'Levels say where ERM applies: entity level, division, business unit, subsidiary. A level is not a component.'],
        ev: ['Event identification', '"Event identification"', 'COSO component', 'One of the eight components of the older cube. It is a function of the ERM system, not a place or an aim.'],
        ie: ['Internal environment', '"Internal environment"', 'COSO component', 'The first of the eight components: culture, governance and attitudes that shape decisions.'],
        gc: ['Governance and culture', '"Governance and culture"', 'Later 5-part COSO', 'A label from the later five-component presentation on slide 12. Do not add it to the older eight as a ninth component, and do not claim an exact one-to-one mapping.'],
        perf: ['Performance', '"Performance"', 'Later 5-part COSO', 'Another later-model heading. If the question names the eight-component cube, this term is not on it.'],
        tai: ['Tailored', '"Tailored"', 'ISO 31000:2009 principle', 'A guiding quality: the assessment should fit the organisation\'s own context. A principle is not a process stage.'],
        sub: ['Subsidiary', '"Subsidiary"', 'COSO level', 'The fourth level on the side face of the older cube.'],
        dyn: ['Dynamic and iterative', '"Dynamic, iterative and responsive to change"', 'ISO 31000:2009 principle', 'One of the eleven 2009 principles: revisit the assessment when conditions change.'],
        mon: ['Monitoring', '"Monitoring"', 'COSO component', 'The eighth component of the older cube. ISO also monitors and reviews in its process, which is why you must name the model you are using.'],
        cmp: ['Compliance', '"Compliance"', 'COSO objective', 'An objective category (adherence to laws and requirements). Not a component, and not a level.'],
    }, CATS, 'Questions are often answered by knowing which axis or model a term belongs to. Pick one, then check.');
};
// Topic 7 visuals
ML_VIS.t7_scope_window = function (root) {
    const SCOPES = [
        ['day', 'Day shift only (9am-5pm)'], ['early', '+ early deliveries (6am)'],
        ['maint', '+ weekend maintenance'], ['all', 'Whole 24/7 operation']];
    const ORDER = ['day', 'early', 'maint', 'all'];
    const PEOPLE = [['fin', 'Finance'], ['eng', 'Engineers'], ['ops', 'Operators'], ['vis', 'Visitors and contractors']];
    // [label, needs scope, who can see it, time marker: [weekday?, hour]]
    const RISKS = [
        ['Repair costs and compensation after an injury', 'day', ['fin'], [1, 12]],
        ['Production lost while a machine is stopped', 'day', ['fin', 'ops'], [1, 14]],
        ['Machine wear makes jams more frequent', 'day', ['eng'], [1, 10]],
        ['Visitors drift from the new public entrance towards the room', 'day', ['vis'], [1, 16]],
        ['Door propped open while trolleys move 6am deliveries', 'early', ['ops', 'vis'], [1, 6]],
        ['Trolleys do not fit the designed access point (why the door is propped)', 'early', ['ops'], [1, 6.6]],
        ['Guard removed during maintenance and not refitted', 'maint', ['eng', 'ops'], [0, 11]],
        ['Out-of-hours spot checks too rare for a life-safety area', 'all', ['ops', 'vis'], [1, 22]],
    ];
    let scope = 'day';
    const on = { fin: true, eng: false, ops: false, vis: false };
    const W = 620, H = 150, svg = V.svg(W, H), list = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    const who = V.h('div', { class: 'vis-row' }, V.h('span', {}, 'Consulted:'), PEOPLE.map(([k, t]) => {
        const b = V.h('button', { type: 'button', class: 'vis-btn' + (on[k] ? ' primary' : '') }, t);
        b.addEventListener('click', () => { on[k] = !on[k]; b.classList.toggle('primary', on[k]); draw(); });
        return b;
    }));
    root.append(V.h('div', { class: 'vis-row' }, V.h('span', {}, 'Boundary:'), V.seg(SCOPES, scope, v => { scope = v; draw(); })), who, svg, list, read);
    function inScope(need) { return ORDER.indexOf(need) <= ORDER.indexOf(scope); }
    function windows() {
        // [row (1 weekday, 0 weekend), from, to]
        const w = [[1, 9, 17]];
        if (inScope('early')) w[0] = [1, 6, 17];
        if (inScope('maint')) w.push([0, 8, 18]);
        if (scope === 'all') return [[1, 0, 24], [0, 0, 24]];
        return w;
    }
    function draw() {
        V.clear(svg); const r = V.rng(70);
        const x0 = 90, xs = (W - x0 - 20) / 24, rowY = { 1: 30, 0: 92 };
        [[1, 'Weekday'], [0, 'Weekend']].forEach(([k, t]) => {
            V.text(svg, x0 - 10, rowY[k] + 15, t, { size: 13, anchor: 'end', weight: 700 });
            V.rrect(svg, x0, rowY[k], 24 * xs, 30, '#94a3b8', '#f8fafc', r, 1.2);
        });
        windows().forEach(([k, a, b]) => svg.append(V.s('rect', { x: x0 + a * xs, y: rowY[k] + 2, width: (b - a) * xs, height: 26, rx: 4, fill: '#fed7aa', opacity: .9 })));
        [0, 6, 9, 12, 17, 24].forEach(h => V.text(svg, x0 + h * xs, 136, h + ':00', { size: 10, color: '#64748b' }));
        RISKS.forEach(([lab, need, seers, [k, hr]], i) => {
            const vis = inScope(need) && seers.some(p => on[p]);
            const cx = x0 + hr * xs + (i % 2 ? 7 : -7), cy = rowY[k] + 15;
            svg.append(V.s('circle', { cx, cy, r: 9, fill: vis ? '#ea580c' : '#fff', stroke: vis ? '#9a3412' : '#94a3b8', 'stroke-width': 1.5 }));
            V.text(svg, cx, cy + 1, String(i + 1), { size: 11, color: vis ? '#fff' : '#64748b', weight: 700 });
        });
        let rows = '', seen = 0;
        RISKS.forEach(([lab, need, seers], i) => {
            const sc = inScope(need), ppl = seers.some(p => on[p]);
            if (sc && ppl) seen++;
            const status = sc && ppl ? '<b>visible</b>' : !sc ? '<i>outside the boundary</i>' : '<i>in scope, but nobody consulted can see it</i>';
            rows += `<tr${sc && ppl ? '' : ' class="muted"'}><td>${i + 1}</td><td>${lab}</td><td>${status}</td></tr>`;
        });
        list.innerHTML = `<table class="vis-table"><tr><th>#</th><th>Machine-room risk</th><th>Status</th></tr>${rows}</table>`;
        const hidden = RISKS.length - seen;
        read.innerHTML = `<b>${seen} of ${RISKS.length}</b> risks visible. ` + (hidden === 0 ? 'Wide boundary plus the people who do the work: nothing in this list is hidden, though new ones may still exist.' :
            !on.ops ? 'Without the operators, the propped door and the trolley problem behind it stay invisible: practical knowledge is spread across people. ' + (scope === 'day' ? 'The 9-to-5 boundary also hides the 6am deliveries, when the door is open. "Outside our scope" does not mean "not a risk".' : '') :
                scope === 'day' ? 'The 9-to-5 boundary looks safe because it excludes the 6am deliveries, when the risk is greatest. "Outside our scope" does not mean "not a risk": record who assesses it elsewhere.' :
                    'Widen the boundary or the room further: each hidden risk is invisible for a different reason.');
    }
    draw();
};

ML_VIS.t7_residual_matrix = function (root) {
    const st = { lock: 'off', guard: 'off', ins: false, propped: false, fatal: false };
    const W = 600, H = 340, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    function three(label, key, opts) {
        return V.h('div', { class: 'vis-row' }, V.h('span', {}, label), V.seg(opts, st[key], v => { st[key] = v; draw(); }));
    }
    function toggle(label, key) {
        const b = V.h('button', { type: 'button', class: 'vis-btn' }, label);
        b.addEventListener('click', () => { st[key] = !st[key]; b.classList.toggle('primary', st[key]); draw(); });
        return b;
    }
    root.append(
        three('Electronic lock (proxy cards):', 'lock', [['off', 'not proposed'], ['plan', 'approved, not installed'], ['ok', 'installed and tested']]),
        three('Machine guarding (illustrative):', 'guard', [['off', 'none'], ['plan', 'ordered'], ['ok', 'fitted and inspected']]),
        V.h('div', { class: 'vis-row' }, toggle('Insurance for covered losses', 'ins'), toggle('Monitoring: door found propped open', 'propped'), toggle('Criteria: a fatality is credible', 'fatal')),
        svg, read);
    const x0 = 70, y0 = 20, c = 52;
    const cx = l => x0 + (l - 0.5) * c, cy = i => y0 + (5 - i + 0.5) * c;
    function band(sc) { return sc >= 10 ? '#fecaca' : sc >= 5 ? '#fef3c7' : '#dcfce7'; }
    function draw() {
        V.clear(svg); const r = V.rng(7);
        for (let i = 1; i <= 5; i++) for (let l = 1; l <= 5; l++) {
            svg.append(V.s('rect', { x: x0 + (l - 1) * c, y: y0 + (5 - i) * c, width: c - 2, height: c - 2, rx: 4, fill: band(i * l) }));
            V.text(svg, x0 + (l - 1) * c + c - 10, y0 + (5 - i) * c + 10, String(i * l), { size: 9, color: '#94a3b8' });
        }
        for (let k = 1; k <= 5; k++) { V.text(svg, cx(k), y0 + 5 * c + 14, String(k), { size: 12 }); V.text(svg, x0 - 14, cy(k), String(k), { size: 12 }); }
        V.text(svg, x0 + 2.5 * c, y0 + 5 * c + 34, 'LIKELIHOOD', { size: 12, weight: 700, color: '#475569' });
        const t = V.text(svg, 20, cy(3), 'IMPACT', { size: 12, weight: 700, color: '#475569' }); t.setAttribute('transform', `rotate(-90 20 ${cy(3)})`);
        // states (illustrative, from the notes' running case)
        const inh = [5, 4], cur = [4, 3];
        let res = [...cur], cond = [...cur];
        if (st.lock === 'ok' && !st.propped) res[1] = 2;
        if (st.lock !== 'off') cond[1] = 2;
        if (st.guard === 'ok') res[0] = 3;
        if (st.guard !== 'off') cond[0] = 3;
        const dot = ([i, l], fill, label, dash, dy) => {
            const g = V.s('circle', { cx: cx(l), cy: cy(i), r: 15, fill, stroke: '#1e293b', 'stroke-width': 1.5 });
            if (dash) { g.setAttribute('stroke-dasharray', '4 3'); g.setAttribute('fill', 'none'); g.setAttribute('stroke', '#ea580c'); }
            svg.append(g);
            V.text(svg, cx(l), cy(i) + (dy || 0), label, { size: 10, weight: 700, color: dash ? '#9a3412' : '#fff' });
        };
        V.arrow(svg, cx(inh[1]) - 12, cy(inh[0]) + 10, cx(cur[1]) + 12, cy(cur[0]) - 10, '#475569', 1.6, r);
        dot(inh, '#64748b', 'INH');
        const moved = res[0] !== cur[0] || res[1] !== cur[1];
        const condDiff = cond[0] !== res[0] || cond[1] !== res[1];
        if (moved) V.arrow(svg, cx(cur[1]) - 10, cy(cur[0]) + 10, cx(res[1]) + 12, cy(res[0]) - 8, '#059669', 1.8, r);
        dot(cur, moved ? '#94a3b8' : '#ea580c', 'NOW');
        if (moved) dot(res, '#059669', 'RES');
        if (condDiff) dot(cond, 'none', 'IF', true);
        // legend
        const lx = x0 + 5 * c + 24;
        [['#64748b', 'INH inherent: before the lock and spot checks'], ['#ea580c', 'NOW current: existing controls'], ['#059669', 'RES residual: verified controls only'], ['none', 'IF conditional: only if planned controls work']]
            .forEach(([f, t], k) => {
                const g = V.s('circle', { cx: lx + 8, cy: 40 + k * 30, r: 8, fill: f === 'none' ? '#fff' : f, stroke: f === 'none' ? '#ea580c' : '#1e293b' });
                if (f === 'none') g.setAttribute('stroke-dasharray', '3 2');
                svg.append(g); V.text(svg, lx + 22, 40 + k * 30, t, { size: 11, anchor: 'start' });
            });
        if (st.ins) V.text(svg, lx, 170, 'Insurance: no dot moves. It shares covered', { size: 11, anchor: 'start', color: '#4f46e5' }), V.text(svg, lx, 186, 'money after an injury; it cannot stop one.', { size: 11, anchor: 'start', color: '#4f46e5' });
        const score = res[0] * res[1];
        let msg = `<b>Stated baseline:</b> inherent 5 x 4 = 20; current with the mechanical lock and spot checks 4 x 3 = 12; residual now <b>${res[0]} x ${res[1]} = ${score}</b>`;
        if (condDiff) msg += `; if the planned controls work, ${cond[0]} x ${cond[1]} = ${cond[0] * cond[1]} <i>(conditional, not yet true)</i>`;
        msg += '. ';
        if (st.propped && st.lock === 'ok') msg += 'The lock passed its test, but monitoring shows the door is propped open: the likelihood assumption has failed, so likelihood stays at 3, not the 2 the lock was meant to deliver, until the delivery workflow is fixed and retested. ';
        msg += '<b>Evaluation:</b> ' + (st.fatal ? 'a credible fatality triggers escalation <b>regardless of the score</b>; "the score went down" is not "the risk is acceptable". ' :
            score >= 10 ? 'score of 10 or more: management review is required. ' : 'below the illustrative review threshold: retention is possible, with an owner, delegated authority and monitoring. ');
        msg += '<span class="vis-note">Numbers are the notes\' illustrative ordinal scores, not probabilities; guarding\'s effect is an added illustration.</span>';
        read.innerHTML = msg;
    }
    draw();
};

ML_VIS.t7_maturity_check = function (root) {
    const Q = [
        ['owners', 'Named risk owners can explain each priority decision'],
        ['criteria', 'Risk criteria and tolerance are agreed and actually used'],
        ['tested', 'Key controls are tested, not just listed'],
        ['emerging', 'Workers report bypasses; emerging risks are looked for'],
        ['follow', 'Overdue actions and failed tests are followed up and escalated'],
        ['decide', 'Risk information changes strategy and investment decisions'],
    ];
    const PRESET = {
        A: ['Organisation A: 400-line colour dashboard', { owners: 0, criteria: 0, tested: 0, emerging: 0, follow: 0, decide: 0 }, 400],
        B: ['Organisation B: 40-line register', { owners: 1, criteria: 0, tested: 0, emerging: 1, follow: 1, decide: 1 }, 40],
    };
    const ans = Object.assign({}, PRESET.A[1]); let entries = 400;
    const qbox = V.h('div', { class: 'vis-pipeline' }), svg = V.svg(600, 150), read = V.h('p', { class: 'vis-readout' });
    const btns = {};
    Q.forEach(([k, t]) => {
        const b = V.h('button', { type: 'button', class: 'vis-btn' }, 'no evidence');
        b.addEventListener('click', () => { ans[k] = ans[k] ? 0 : 1; draw(); });
        btns[k] = b;
        qbox.append(V.h('div', { class: 'vis-prow vis-chainrow' }, V.h('span', {}, t), b));
    });
    root.append(V.h('div', { class: 'vis-row' }, V.h('span', {}, 'Load:'), V.seg([['A', PRESET.A[0]], ['B', PRESET.B[0]]], 'A', v => { Object.assign(ans, PRESET[v][1]); entries = PRESET[v][2]; draw(); })), qbox, svg, read);
    function level() {
        const n = Object.values(ans).reduce((a, b) => a + b, 0);
        if (n === 6) return 3;
        if (!ans.owners || n <= 2) return 0;
        if (ans.criteria && ans.emerging && ans.follow && n >= 4) return 2;
        return 1;
    }
    function draw() {
        Q.forEach(([k]) => { btns[k].textContent = ans[k] ? 'evidence: yes' : 'no evidence'; btns[k].classList.toggle('primary', !!ans[k]); });
        V.clear(svg); const r = V.rng(9), lv = level();
        const L = [['Weak', 'incomplete control of major risks', '#fecaca'], ['Adequate', 'controls for some major risks; gaps in tolerance or testing', '#fef3c7'], ['Strong', 'clear tolerance; emerging risks; RM in decisions', '#bbf7d0'], ['Excellent', 'all exposures within tolerance; optimised', '#bfdbfe']];
        L.forEach(([t, d, f], i) => {
            const x = 10 + i * 147, y = 110 - i * 26, h = 30 + i * 26;
            V.rrect(svg, x, y, 140, h, i === lv ? '#ea580c' : '#94a3b8', i === lv ? f : '#f8fafc', r, i === lv ? 2.6 : 1.2);
            V.text(svg, x + 70, y + 14, t, { size: 14, weight: 700, color: i === lv ? '#9a3412' : '#64748b' });
        });
        V.text(svg, 595, 12, `register size: ${entries} entries (does not count)`, { size: 11, anchor: 'end', color: '#64748b' });
        const missing = Q.filter(([k]) => !ans[k]).map(([, t]) => t.toLowerCase());
        read.innerHTML = `Diagnosis: <b>${L[lv][0]}</b> (${L[lv][1]}). ` + (missing.length ? `Missing evidence: ${missing.slice(0, 3).join('; ')}${missing.length > 3 ? '; and more' : ''}. ` : 'Every question has evidence; keep proving it over time. ') +
            (entries >= 400 && lv === 0 ? 'Hundreds of red, amber and green lines do not raise the level: maturity concerns capabilities and execution, not document volume. Start with a few material exposures, owners, criteria and control tests.' :
                'A smaller register can still sit higher, because owners act on it and the loop closes.');
    }
    draw();
};
// Topic 8 visuals: risk measurement techniques and analytics
const T8VIS = {
    cyan: '#0891b2', cyanS: '#ecfeff',
    // one-question-at-a-time picker shared by the two "which method / which assessment" quizzes
    quiz(root, intro, options, items) {
        let i = 0, picked = null, score = 0, done = new Set();
        const q = V.h('p', { class: 'vis-readout' }), opts = V.h('div', { class: 'vis-row' }), fb = V.h('p', { class: 'vis-note' });
        const nav = V.h('div', { class: 'vis-row' });
        const prev = V.btn('Previous', () => { i = (i + items.length - 1) % items.length; picked = null; draw(); });
        const next = V.btn('Next situation', () => { i = (i + 1) % items.length; picked = null; draw(); }, 'primary');
        const count = V.h('span', { class: 'vis-note' });
        nav.append(prev, next, count);
        root.append(V.h('p', { class: 'vis-note' }, intro), q, opts, fb, nav);
        function draw() {
            const [text, answer, why] = items[i];
            q.innerHTML = `<b>Situation ${i + 1} of ${items.length}.</b> ${text}`;
            V.clear(opts);
            options.forEach(o => {
                const b = V.btn(o, () => {
                    if (picked) return;
                    picked = o;
                    if (o === answer && !done.has(i)) score++;
                    done.add(i);
                    draw();
                });
                if (picked) {
                    if (o === answer) Object.assign(b.style, { background: '#dcfce7', borderColor: '#16a34a', color: '#166534' });
                    else if (o === picked) Object.assign(b.style, { background: '#fee2e2', borderColor: '#dc2626', color: '#991b1b' });
                    else b.style.opacity = '.55';
                }
                opts.append(b);
            });
            fb.innerHTML = picked ? `${picked === answer ? '<b>Right.</b> ' : `<b>Not quite: ${answer}.</b> `}${why}` : 'Decide first, then click an option.';
            count.textContent = `${score} right of ${done.size} tried`;
        }
        draw();
    }
};

ML_VIS.t8_horizon = function (root) {
    let p = 0.01, n = 250;
    const W = 600, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' },
        V.slider('Chance per period', 0.001, 0.1, 0.001, p, v => { p = v; draw(); }, v => (v * 100).toFixed(1) + '%'),
        V.slider('Periods in the horizon', 1, 365, 1, n, v => { n = v; draw(); }, v => v)), svg, read);
    const X0 = 60, X1 = 570, Y0 = 210, Y1 = 30;
    function draw() {
        V.clear(svg); const r = V.rng(81);
        const sx = k => X0 + (X1 - X0) * k / 365, sy = v => Y0 - (Y0 - Y1) * v;
        V.rline(svg, X0, Y0, X1, Y0, '#94a3b8', 1.4, r); V.rline(svg, X0, Y0, X0, Y1, '#94a3b8', 1.4, r);
        [0, 0.5, 1].forEach(v => V.text(svg, X0 - 8, sy(v), Math.round(v * 100) + '%', { size: 11, anchor: 'end', color: '#64748b' }));
        V.text(svg, (X0 + X1) / 2, 236, 'number of periods (e.g. shifts in a year)', { size: 12, color: '#64748b' });
        // band between "fully dependent" (one shared condition) and "independent" (fresh chance each period)
        let up = '', lo = '';
        for (let k = 0; k <= 365; k += 5) { up += `${k ? 'L' : 'M'}${sx(k)} ${sy(1 - Math.pow(1 - p, k))} `; }
        for (let k = 365; k >= 0; k -= 5) { lo += `L${sx(k)} ${sy(k ? p : 0)} `; }
        svg.append(V.s('path', { d: up + lo + 'Z', fill: T8VIS.cyan, opacity: 0.12 }));
        svg.append(V.s('path', { d: up, fill: 'none', stroke: T8VIS.cyan, 'stroke-width': 2.4 }));
        V.rline(svg, sx(1), sy(p), X1, sy(p), V.C.amber, 2, r, { 'stroke-dasharray': '6 4' });
        const ind = 1 - Math.pow(1 - p, n);
        V.rline(svg, sx(n), Y0, sx(n), Y1, '#94a3b8', 1.2, r, { 'stroke-dasharray': '3 4' });
        svg.append(V.s('circle', { cx: sx(n), cy: sy(ind), r: 6, fill: T8VIS.cyan }));
        V.text(svg, Math.min(sx(n) + 10, 470), sy(ind) - 14, Math.round(ind * 100) + '% (independent)', { size: 13, weight: 700, anchor: 'start', color: T8VIS.cyan });
        V.text(svg, X1, sy(p) + 14, 'all periods share one cause: stays ' + (p * 100).toFixed(1) + '%', { size: 11, anchor: 'end', color: V.C.amber });
        read.innerHTML = `A <b>${(p * 100).toFixed(1)}% chance per period</b> is not ${(p * 100).toFixed(1)}% over ${n} periods. If each period is a fresh, independent chance under unchanged conditions, the chance of <b>at least one event</b> is 1 - (1 - p)<sup>n</sup> = <b>${(ind * 100).toFixed(0)}%</b>. If the events are driven by one shared condition, it could stay near ${(p * 100).toFixed(1)}%. The shaded band is the point: <b>converting a horizon needs a model and assumptions</b> (dependence, changing conditions), so state the period with every probability.`;
    }
    draw();
};

ML_VIS.t8_ordinal_trap = function (root) {
    const P = { steep: [0.01, 0.05, 0.2, 0.5, 0.9], even: [0.1, 0.2, 0.3, 0.4, 0.5] };
    const M = { steep: [0.05, 0.2, 0.5, 2, 10], even: [1, 2, 3, 4, 5] };
    const R = { A: { i: 4, l: 3, name: 'A: serious injury during maintenance' }, B: { i: 3, l: 4, name: 'B: late deliveries' } };
    let cal = 'steep';
    const W = 600, H = 260, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const ctl = k => V.h('div', { class: 'vis-row' }, V.h('b', {}, R[k].name),
        V.slider('impact', 1, 5, 1, R[k].i, v => { R[k].i = v; draw(); }), V.slider('likelihood', 1, 5, 1, R[k].l, v => { R[k].l = v; draw(); }));
    root.append(ctl('A'), ctl('B'),
        V.h('div', { class: 'vis-row' }, V.h('span', { class: 'vis-note' }, 'What the 1-5 labels might stand for (illustrative):'),
            V.seg([['steep', 'Uneven steps (typical real scales)'], ['even', 'Equal steps']], cal, v => { cal = v; draw(); })), svg, read);
    function draw() {
        V.clear(svg); const r = V.rng(82), x0 = 30, y0 = 30, c = 38;
        // 5x5 matrix
        for (let li = 1; li <= 5; li++) for (let im = 1; im <= 5; im++) {
            const s = li * im, col = s >= 15 ? '#fecaca' : s >= 8 ? '#fde68a' : '#d1fae5';
            svg.append(V.s('rect', { x: x0 + (im - 1) * c, y: y0 + (5 - li) * c, width: c - 2, height: c - 2, rx: 4, fill: col }));
        }
        V.text(svg, x0 + 2.5 * c, y0 + 5 * c + 14, 'impact 1 to 5', { size: 11, color: '#64748b' });
        V.text(svg, x0 - 12, y0 + 2.5 * c, 'likelihood', { size: 11, color: '#64748b' }).setAttribute('transform', `rotate(-90 ${x0 - 12} ${y0 + 2.5 * c})`);
        const dot = (k, col, dx) => {
            const { i, l } = R[k], cx = x0 + (i - 0.5) * c + dx, cy = y0 + (5.5 - l) * c;
            svg.append(V.s('circle', { cx, cy, r: 11, fill: col }));
            V.text(svg, cx, cy + 1, k, { size: 13, weight: 700, color: '#fff' });
        };
        dot('A', V.C.rose, -7); dot('B', T8VIS.cyan, 7);
        // bars: ordinal score vs expected loss under the chosen calibration
        const sc = k => R[k].i * R[k].l, el = k => P[cal][R[k].l - 1] * M[cal][R[k].i - 1];
        const bx = 260, maxS = 25, maxE = Math.max(el('A'), el('B'), 0.001);
        V.text(svg, bx, 30, 'Matrix score (impact x likelihood)', { size: 13, weight: 700, anchor: 'start' });
        V.text(svg, bx, 140, cal === 'steep' ? 'Expected annual loss if the labels mean these amounts' : 'Expected annual loss with equally spaced labels', { size: 13, weight: 700, anchor: 'start' });
        [['A', V.C.rose], ['B', T8VIS.cyan]].forEach(([k, col], j) => {
            const w1 = 220 * sc(k) / maxS, w2 = 220 * el(k) / maxE;
            V.rrect(svg, bx, 46 + j * 36, Math.max(w1, 3), 26, col, col + '33', r);
            V.text(svg, bx + w1 + 8, 59 + j * 36, `${k}: ${R[k].i} x ${R[k].l} = ${sc(k)}`, { size: 12, anchor: 'start', weight: 700 });
            V.rrect(svg, bx, 156 + j * 36, Math.max(w2, 3), 26, col, col + '33', r);
            V.text(svg, bx + w2 + 8, 169 + j * 36, `${k}: RM${V.fmt(el(k), 3)}m`, { size: 12, anchor: 'start', weight: 700 });
        });
        const sA = sc('A'), sB = sc('B'), eA = el('A'), eB = el('B');
        const flip = (sA - sB) * (eA - eB) < 0, tie = sA === sB && Math.abs(eA - eB) > 1e-9;
        if (flip || tie) V.text(svg, bx, 244, flip ? 'The ranking FLIPS between the score and the money.' : 'Same score, different expected loss.', { size: 14, weight: 700, anchor: 'start', color: V.C.red });
        const steps = cal === 'steep' ? 'likelihood 1-5 = 1%, 5%, 20%, 50%, 90% a year; impact 1-5 = RM0.05m, 0.2m, 0.5m, 2m, 10m' : 'likelihood 1-5 = 10% to 50%; impact 1-5 = RM1m to RM5m in equal steps';
        read.innerHTML = `Scores: A = <b>${sA}</b>, B = <b>${sB}</b>. Under one illustrative calibration (${steps}), expected annual loss is A = <b>RM${V.fmt(eA, 3)}m</b>, B = <b>RM${V.fmt(eB, 3)}m</b>. ` +
            (cal === 'steep' ? '<b>Counter-intuitive:</b> 1-5 labels only <i>order</i> categories. When the real steps are uneven, multiplying the labels can rank risks differently from their money impact, and an equal score can hide a much bigger harm. Try A at 5 x 1 (rare catastrophe) against B at 2 x 3.' :
                'Only when every step is equal does the product line up with the money. Ordinal scales give no such guarantee, so the score is a <b>priority aid</b> under the firm\'s rule, not a probability or a RM amount. And A\'s harm is an injury: severe-harm rules apply whatever the product.');
    }
    draw();
};

ML_VIS.t8_delphi_rounds = function (root) {
    const TRUE = 6, N = 8;
    let mode = 'delphi', dominant = false, shared = false, rounds = 1;
    const W = 600, H = 300, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const domB = V.btn('Senior manager speaks first: "2 weeks"', () => { dominant = !dominant; domB.classList.toggle('primary', dominant); draw(); });
    const shB = V.btn('Shared wrong assumption (backup supplier is independent)', () => { shared = !shared; shB.classList.toggle('primary', shared); draw(); });
    const nextB = V.btn('Run another Delphi round', () => { rounds = Math.min(4, rounds + 1); draw(); }, 'primary');
    const resetB = V.btn('Restart', () => { rounds = 1; draw(); });
    root.append(V.h('p', { class: 'vis-note' }, 'Question to 8 experts: if the overseas supplier fails, how many weeks will production be disrupted? (Illustrative; the panel does not know the true value.)'),
        V.seg([['delphi', 'Delphi (anonymous rounds)'], ['workshop', 'Open workshop']], mode, v => { mode = v; rounds = 1; draw(); }),
        V.h('div', { class: 'vis-row' }, domB, shB), V.h('div', { class: 'vis-row' }, nextB, resetB), svg, read);
    function base() {
        const r = V.rng(83), bias = shared ? -3 : 0;
        return Array.from({ length: N }, () => Math.max(0.5, Math.min(11.5, TRUE + bias + V.gauss(r) * 2.2)));
    }
    function draw() {
        nextB.style.display = resetB.style.display = mode === 'delphi' ? '' : 'none';
        const rows = [];
        let est = base();
        rows.push(['Private views', est]);
        if (mode === 'workshop') {
            const anchor = dominant ? 2 : V.mean(est);
            est = est.map(e => 0.65 * anchor + 0.35 * e);
            rows.push(['After discussion', est]);
        } else {
            for (let k = 1; k < rounds; k++) { const m = V.median(est); est = est.map(e => e + 0.45 * (m - e)); rows.push(['Round ' + (k + 1), est]); }
        }
        const Hh = 70 + rows.length * 56;
        svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
        V.clear(svg); const r = V.rng(84), X0 = 130, X1 = 585, sx = v => X0 + (X1 - X0) * v / 12;
        for (let w = 0; w <= 12; w += 2) V.text(svg, sx(w), Hh - 12, w + ' wk', { size: 11, color: '#64748b' });
        V.rline(svg, sx(TRUE), 22, sx(TRUE), Hh - 28, V.C.green, 1.6, r, { 'stroke-dasharray': '5 4' });
        V.text(svg, sx(TRUE) + 4, 12, 'true value (unknown to the panel)', { size: 11, anchor: 'start', color: V.C.green });
        rows.forEach(([lab, xs], i) => {
            const y = 46 + i * 56, med = V.median(xs), lo = Math.min(...xs), hi = Math.max(...xs);
            V.text(svg, 6, y - 8, lab, { size: 13, anchor: 'start', weight: 700 });
            V.text(svg, 6, y + 10, `median ${med.toFixed(1)}, spread ${(hi - lo).toFixed(1)}`, { size: 11, anchor: 'start', color: '#475569' });
            V.rline(svg, sx(lo), y, sx(hi), y, '#cbd5e1', 6, r);
            xs.forEach(x => svg.append(V.s('circle', { cx: sx(x), cy: y, r: 6, fill: T8VIS.cyan, opacity: 0.75 })));
            svg.append(V.s('rect', { x: sx(med) - 2, y: y - 14, width: 4, height: 28, fill: V.C.ink }));
        });
        const last = rows[rows.length - 1][1], med = V.median(last), err = Math.abs(med - TRUE);
        let msg;
        if (mode === 'workshop') msg = dominant ? '<b>Anchoring:</b> the first number from a senior voice pulls the room towards 2 weeks; quieter experts with different evidence move towards it instead of challenging it. A facilitator can ask for written views <i>before</i> discussion.'
            : 'The open discussion pools context fast and agrees actions, but views converge on the room\'s average quickly. Record disagreement rather than smoothing it away.';
        else msg = (dominant ? 'Anonymity means the senior voice has no special pull here: the "2 weeks" anchor does nothing. ' : '') + 'Each round returns the summary (median and spread) and experts revise: <b>the spread shrinks round by round</b>. ';
        if (shared) msg += ` <b>But every expert shares the same wrong assumption</b>, so the ${mode === 'delphi' ? 'panel' : 'room'} converges confidently on ${med.toFixed(1)} weeks while the true value is ${TRUE}. Consensus is not validation${mode === 'delphi' ? '; anonymity removes social pressure, not shared blind spots' : ': agreement cannot fix a blind spot everyone shares'}.`;
        else if (mode === 'delphi') msg += `Final median ${med.toFixed(1)} weeks (${err < 1 ? 'close to' : 'away from'} the true value). Report the range and the reasons, not just the agreed number.`;
        read.innerHTML = msg;
    }
    draw();
};

ML_VIS.t8_fishbone_probe = function (root) {
    const B = [
        ['man', 'Man / personnel', 'An operator uses an inconsistent setting', 'Training records fine; observation across three shifts shows the same setting on every shift.', 'weak'],
        ['mach', 'Machine', 'A worn bearing causes vibration', 'Vibration readings rose after last month\'s repair; the bearing shows wear. Five whys: defects ← alignment drifts ← fastening loosens with vibration ← inspection interval too long to catch it.', 'yes'],
        ['mat', 'Materials', 'An input batch is off-specification', 'Batch traceability: defects appear across every batch and supplier lot.', 'weak'],
        ['meth', 'Methods', 'The setup procedure omits a step', 'Actual setup observed against the written procedure: they match.', 'weak'],
        ['meas', 'Measurement', 'Gauge B is miscalibrated', 'Gauge B reads 0.3 mm off the reference. Re-measuring with a calibrated gauge clears about 40% of the recorded "defects".', 'yes'],
    ];
    const tested = {};
    const W = 620, H = 270, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' }), ev = V.h('div', { class: 'vis-pipeline' });
    const row = V.h('div', { class: 'vis-row' }, B.map(([k, name]) => {
        const b = V.btn('Test: ' + name, () => { tested[k] = true; b.classList.add('primary'); draw(); });
        return b;
    }));
    root.append(V.h('p', { class: 'vis-note' }, 'Line 2 produces repeated defective components (illustrative case). Each branch is a hypothesis. Test them one at a time.'), row, svg, ev, read);
    function draw() {
        V.clear(svg); const r = V.rng(85);
        V.rline(svg, 30, 135, 505, 135, V.C.ink, 3, r);
        svg.append(V.s('ellipse', { cx: 562, cy: 135, rx: 54, ry: 38, fill: '#fee2e2' }));
        V.text(svg, 562, 126, 'Defective', { size: 14, weight: 700 }); V.text(svg, 562, 145, 'components', { size: 14, weight: 700 });
        // [box centre x, top of box, side]: top boxes sit above the spine, bottom boxes below
        const pos = [[105, 14, 1], [275, 14, 1], [445, 14, 1], [190, 212, -1], [360, 212, -1]];
        B.forEach(([k, name, hyp, , res], i) => {
            const [x, top, s] = pos[i], st = !tested[k] ? ['#94a3b8', '#f8fafc'] : res === 'yes' ? ['#16a34a', '#dcfce7'] : ['#e11d48', '#ffe4e6'];
            V.rline(svg, x, s > 0 ? top + 46 : top - 2, x + 55, 135, st[0], 2.2, r);
            V.rrect(svg, x - 76, top, 152, 44, st[0], st[1], r);
            V.text(svg, x, top + 15, name, { size: 13, weight: 700, color: st[0] });
            V.text(svg, x, top + 33, !tested[k] ? 'untested' : res === 'yes' ? 'SUPPORTED' : 'weakened', { size: 11, color: st[0], weight: 700 });
        });
        V.clear(ev);
        B.forEach(([k, name, hyp, evidence, res]) => {
            if (!tested[k]) return;
            ev.append(V.h('div', { class: 'vis-prow' }, V.h('b', {}, name), V.h('span', { html: `<i>Hypothesis:</i> ${hyp}. <i>Evidence:</i> ${evidence}` })));
        });
        const n = Object.keys(tested).length, both = tested.mach && tested.meas;
        read.innerHTML = n === 0 ? 'Nothing tested yet: all five branches are <b>possible</b> causes, none is a finding. Drawing a branch is not evidence.' :
            both ? '<b>Two causes, and one is not a production problem at all.</b> About 40% of the recorded defects were measurement error; the rest trace to bearing vibration. Replacing the bearing alone would leave the defect rate looking too high; recalibrating alone would leave real defects. The fishbone kept both explanations visible until evidence separated them.' :
                n < 5 ? `${n} of 5 branches tested. A weakened branch narrows the search; a supported one is a contributing cause to confirm. Keep testing: problems often have more than one cause.` :
                    'All branches tested.';
    }
    draw();
};

ML_VIS.t8_scenario_robust = function (root) {
    const F = ['Stable supply,\nmoderate energy', 'Stable supply,\nhigh energy', '4-week outage,\nmoderate energy', '4-week outage,\nhigh energy'];
    const A = {
        sq: ['Status quo (one supplier)', [10, 6, -4, -8]],
        sup: ['Qualify a second supplier', [9, 5, 7, 3]],
        stock: ['Hold 4 weeks of stock', [8.5, 4.5, 6, 2]],
        eff: ['Energy-efficiency retrofit', [8, 8, -6, -6]],
        both: ['Second supplier + retrofit', [7, 7, 5, 5]],
    };
    let act = 'sq', samePort = false;
    const W = 600, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const portB = V.btn('Second supplier ships through the same port', () => { samePort = !samePort; portB.classList.toggle('primary', samePort); draw(); });
    root.append(V.seg(Object.entries(A).map(([k, [n]]) => [k, n]), act, v => { act = v; draw(); }), V.h('div', { class: 'vis-row' }, portB), svg, read);
    const vals = k => A[k][1].map((v, i) => (samePort && (k === 'sup' || k === 'both') && i >= 2) ? (k === 'sup' ? [-5, -9][i - 2] : [-6, -6][i - 2]) : v);
    function draw() {
        V.clear(svg); const r = V.rng(86), v = vals(act);
        V.text(svg, 300, 16, 'Profit in each future, RM million (illustrative): ' + A[act][0], { size: 13, weight: 700 });
        v.forEach((x, i) => {
            const cx = 20 + (i % 2) * 290, cy = 32 + Math.floor(i / 2) * 108, col = x >= 6 ? V.C.green : x >= 0 ? V.C.amber : V.C.rose;
            V.rrect(svg, cx, cy, 270, 96, col, col + '22', r);
            F[i].split('\n').forEach((l, j) => V.text(svg, cx + 12, cy + 22 + j * 18, l, { size: 12, anchor: 'start', color: '#475569' }));
            V.text(svg, cx + 250, cy + 60, (x > 0 ? '+' : '') + x, { size: 26, weight: 700, anchor: 'end', color: col });
        });
        const worst = Math.min(...v), avg = V.mean(v);
        const robust = Object.keys(A).reduce((b, k) => Math.min(...vals(k)) > Math.min(...vals(b)) ? k : b, 'sq');
        read.innerHTML = `<b>${A[act][0]}</b>: worst case ${worst > 0 ? '+' : ''}${worst}, simple average ${V.fmt(avg, 1)} across the four futures. ` +
            (act === 'sq' ? '<b>Counter-intuitive:</b> the status quo is the best choice in the "business as usual" future and the worst in two others. A forecast that only describes the first box would pick it. ' : '') +
            `Most robust here: <b>${A[robust][0]}</b> (best worst case). ` +
            (samePort ? 'With a shared port, the "second" supplier fails in the same outage: the scenario exposed a <b>common dependency</b> the supplier list hid. ' : '') +
            'No probabilities were needed to see which actions are fragile. Next: name early signals (supplier lead times, energy forward prices) that would justify switching course.';
    }
    draw();
};

ML_VIS.t8_var_tail = function (root) {
    const SD = 0.43; // RM million: normal model gives one-day 99% VaR of about RM1m
    let conf = 0.99, model = 'normal', sim = null;
    const W = 620, H = 270, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const simB = V.btn('Simulate 250 trading days', () => { sim = simulate(); draw(); }, 'primary');
    root.append(V.h('div', { class: 'vis-row' }, V.slider('Confidence level', 0.9, 0.999, 0.001, conf, v => { conf = v; sim = null; draw(); }, v => (v * 100).toFixed(1) + '%'),
        V.seg([['normal', 'Normal model'], ['fat', 'Fat-tailed model (same volatility)']], model, v => { model = v; sim = null; draw(); })), V.h('div', { class: 'vis-row' }, simB), svg, read);
    const tScale = SD / Math.sqrt(3);
    const pdf = (x, m = model) => m === 'normal' ? Math.exp(-0.5 * (x / SD) ** 2) / (SD * Math.sqrt(2 * Math.PI))
        : (2 / (Math.PI * Math.sqrt(3))) * Math.pow(1 + (x / tScale) ** 2 / 3, -2) / tScale;
    const step = 0.002, XS = []; for (let x = -12; x <= 12; x += step) XS.push(x);
    function stats(md = model) {
        let cum = 0, varX = null, tailM = 0, tailP = 0;
        for (const x of XS) { const m = pdf(x, md) * step; cum += m; if (varX === null && cum >= conf) varX = x; if (varX !== null && x > varX) { tailM += x * m; tailP += m; } }
        return { v: varX, es: tailP ? tailM / tailP : varX };
    }
    function simulate() {
        const r = V.rng(Math.floor(Math.random() * 1e9)), out = [];
        for (let d = 0; d < 250; d++) {
            const z = V.gauss(r);
            out.push(model === 'normal' ? z * SD : z / Math.sqrt((V.gauss(r) ** 2 + V.gauss(r) ** 2 + V.gauss(r) ** 2) / 3) * tScale);
        }
        return out;
    }
    function draw() {
        const { v, es } = stats();
        V.clear(svg); const r = V.rng(87), X0 = 30, X1 = 600, Y0 = 220, xmin = -2, xmax = 3.5, sx = x => X0 + (X1 - X0) * (x - xmin) / (xmax - xmin);
        const ymax = pdf(0) * 1.12, sy = y => Y0 - 170 * Math.min(y, ymax) / ymax;
        let d = '', tail = `M${sx(v)} ${Y0} `;
        for (let x = xmin; x <= xmax; x += 0.02) { d += `${d ? 'L' : 'M'}${sx(x)} ${sy(pdf(x))} `; if (x >= v) tail += `L${sx(x)} ${sy(pdf(x))} `; }
        tail += `L${sx(xmax)} ${Y0} Z`;
        svg.append(V.s('path', { d: tail, fill: V.C.rose, opacity: 0.35 }));
        if (model === 'fat') { let dn = ''; for (let x = xmin; x <= xmax; x += 0.02) dn += `${dn ? 'L' : 'M'}${sx(x)} ${sy(pdf(x, 'normal'))} `; svg.append(V.s('path', { d: dn, fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' })); }
        svg.append(V.s('path', { d, fill: 'none', stroke: T8VIS.cyan, 'stroke-width': 2.4 }));
        V.rline(svg, X0, Y0, X1, Y0, '#94a3b8', 1.4, r);
        for (let x = -2; x <= 3; x++) V.text(svg, sx(x), Y0 + 16, (x > 0 ? 'loss ' : x < 0 ? 'gain ' : '') + 'RM' + Math.abs(x) + 'm', { size: 11, color: '#64748b' });
        V.rline(svg, sx(v), Y0, sx(v), 36, V.C.red, 2, r);
        V.text(svg, sx(v) - 6, 30, `VaR RM${V.fmt(v, 2)}m`, { size: 13, weight: 700, color: V.C.red, anchor: 'end' });
        V.rline(svg, sx(Math.min(es, xmax)), Y0, sx(Math.min(es, xmax)), 70, '#7c3aed', 1.6, r, { 'stroke-dasharray': '5 4' });
        V.text(svg, sx(Math.min(es, xmax)) + 6, 66, `avg loss beyond: RM${V.fmt(es, 2)}m`, { size: 12, weight: 700, color: '#7c3aed', anchor: 'start' });
        V.text(svg, sx(xmin) + 4, 30, model === 'normal' ? 'one-day P&L, normal model' : 'one-day P&L, fat-tailed model', { size: 12, anchor: 'start', color: '#475569' });
        if (sim) {
            const breaches = sim.filter(x => x > v).length, worst = Math.max(...sim);
            sim.forEach((x, i) => { if (x > v) svg.append(V.s('circle', { cx: sx(Math.min(x, xmax)), cy: Y0 - 6 - (i % 5) * 7, r: 3.5, fill: V.C.red })); });
            V.text(svg, X1, 250, `250 simulated days: ${breaches} breaches (model expects about ${V.fmt(250 * (1 - conf), 1)}); worst day RM${V.fmt(worst, 2)}m`, { size: 12, anchor: 'end', weight: 700 });
        }
        const pct = V.fmt((1 - conf) * 100, 1), nv = stats('normal');
        read.innerHTML = `Under this ${model === 'normal' ? 'normal' : 'fat-tailed'} model, the one-day <b>${(conf * 100).toFixed(1)}% VaR is RM${V.fmt(v, 2)}m</b>: daily losses are expected to exceed it on about ${pct}% of comparable days. It is <b>not</b> a cap: the average loss on those days is RM${V.fmt(es, 2)}m, and single days can be worse. ` +
            (model === 'fat' ? `Normal model at the same confidence (dashed grey curve): VaR RM${V.fmt(nv.v, 2)}m, average loss beyond RM${V.fmt(nv.es, 2)}m. <b>Counter-intuitive:</b> with the same volatility, the fat-tailed model gives a <i>lower</i> VaR around 95% yet a larger loss beyond it, and above 99% the tail gap widens fast. A reassuring VaR can sit on top of a dangerous tail, which is why the number needs its model, data and stress tests.` :
                'Switch to the fat-tailed model: VaR barely changes, but the losses beyond it do. Breaches also do not arrive on a timetable ("one in every 20 days"); simulate a year and count.');
    }
    draw();
};

ML_VIS.t8_assess_picker = function (root) {
    T8VIS.quiz(root, 'Read the situation, then pick the type of risk assessment it calls for.',
        ['General', 'Generic', 'Site-specific', 'Task (TRA)', 'Last-minute (LMRA)', 'Dynamic', 'Sensible'], [
        ['A roofing contractor writes one assessment for all of its roofing jobs, to be used as a template.', 'Generic', 'A reusable starting point for similar work. It still has to be checked against each actual roof.'],
        ['Before welding inside a confined tank at a client\'s plant, the team checks ventilation, access and the nearby gas lines.', 'Site-specific', 'The actual location and its conditions: the most thorough type, usually done after the generic one.'],
        ['A worker runs through a four-question card just before starting work at height: understand the task, know how to do it well, know what could go wrong, know whom to inform.', 'Last-minute (LMRA)', 'A short final check by the worker. Any NO means stop and ask, not "carry on carefully".'],
        ['Midway through an excavation, groundwater starts flooding the trench and the supervisor must decide on the spot whether work continues.', 'Dynamic', 'Conditions changed during the work, so the written assessment may no longer apply.'],
        ['The risk committee reviews threats to the company\'s capital, earnings and operations across all its businesses.', 'General', 'A broad view of an organisation\'s risks, tied to its strategy and objectives.'],
        ['A care home lets a resident make tea using a spill-resistant cup rather than banning the kitchen.', 'Sensible', 'Practical, proportionate protection from real harm without needless restriction or paperwork.'],
        ['Before electrical maintenance on line 3, the team lists the hazards of each step and the isolation controls for that job.', 'Task (TRA)', 'Hazards and controls of a specific activity, documented and reviewed.'],
    ]);
};

ML_VIS.t8_method_picker = function (root) {
    T8VIS.quiz(root, 'Read what management is asking, then pick the technique that answers that question.',
        ['Fishbone', 'Workshop', 'Delphi', 'Scenario planning', 'Sensitivity', 'Risk matrix', 'VaR'], [
        ['Recurring defects on one line. Before spending money, management wants the possible causes laid out and grouped.', 'Fishbone', 'It organises cause hypotheses (5Ms). Evidence must then test each branch.'],
        ['A novel geopolitical supply risk. The relevant experts are in three countries and one senior director tends to dominate meetings.', 'Delphi', 'Anonymous individual rounds with controlled feedback limit dominance and work across locations; slower, and consensus is still not proof.'],
        ['Production, maintenance and quality need to share what they saw this week and agree actions by Friday.', 'Workshop', 'Fast exchange of context and agreed actions. Guard against the loudest voice and record disagreement.'],
        ['The board wants to know which sourcing strategy holds up if supply, energy prices and demand all change.', 'Scenario planning', 'Several coherent futures; look for robust actions and early signals. No single prediction needed.'],
        ['Finance asks how much the project\'s cost moves if electricity prices alone rise by 10%.', 'Sensitivity', 'One input changed, others held fixed: it isolates one assumption.'],
        ['Forty register entries must be ranked for attention under the company\'s defined likelihood and impact criteria.', 'Risk matrix', 'Prioritisation under defined categories. The score is ordinal, not a probability or RM amount.'],
        ['Treasury needs a one-day loss threshold at 99% confidence for its bond portfolio.', 'VaR', 'A modelled financial loss threshold for a horizon and confidence level; not the worst case.'],
    ]);
};
// Topic 9 visuals: business continuity management
const T9C = { mag: '#c026d3', magS: '#fae8ff' };

ML_VIS.t9_discipline_sorter = function (root) {
    const D = ['Emergency response', 'Crisis management', 'Business continuity plan', 'IT disaster recovery', 'Business impact analysis', 'Risk assessment', 'Prevention / risk treatment', 'BCM programme (improve)'];
    const IT = [
        ['Staff leave the flooded factory and are accounted for at the muster point.', 0, 'Immediate safety and containment come first: that is emergency / incident response, not continuity yet.'],
        ['Leaders meet every hour, decide priorities and agree what to tell customers.', 1, 'Consequential decisions and stakeholder communication during the event are crisis management.'],
        ['Urgent orders are moved to the contracted alternate site.', 2, 'Continuing a prioritised business activity by another route is the business continuity plan in action.'],
        ['The order database is restored from an off-site copy and its data age is checked.', 3, 'Restoring a defined IT system and its data is disaster recovery: the IT-focused subset of the BCP (lecture p. 12).'],
        ['Owners estimate how quickly late dispatch turns into missed contracts.', 4, 'How the consequence of lost capability grows over time is business impact analysis.'],
        ['Analysts ask how likely flooding, power failure and supplier failure are.', 5, 'Threats, likelihood and consequence are risk assessment. It complements BIA but answers a different question.'],
        ['The flood barrier is reinforced before the monsoon season.', 6, 'Acting before an incident to reduce its likelihood or impact is prevention (risk treatment). BCM asks what to do if it fails anyway.'],
        ['After the event, gaps get owners and deadlines, and the plan is retested.', 7, 'Recording gaps, correcting them and retesting is the improvement part of the wider BCM programme.'],
    ];
    let i = 0, picked = null, score = 0, tried = 0;
    const stem = V.h('p', { class: 'vis-readout' }), opts = V.h('div', { class: 'vis-row' }), read = V.h('p', { class: 'vis-note' });
    const nav = V.h('div', { class: 'vis-row' },
        V.btn('Previous', () => { i = (i + IT.length - 1) % IT.length; picked = null; draw(); }),
        V.btn('Next action', () => { i = (i + 1) % IT.length; picked = null; draw(); }, 'primary'));
    root.append(stem, opts, nav, read);
    function draw() {
        const [txt, ans, why] = IT[i];
        stem.innerHTML = `<b>Action ${i + 1} of ${IT.length}:</b> ${txt}` + (picked == null ? '' :
            `<br><br>${picked === ans ? '<b>Correct.</b> ' : `<b>Not quite:</b> it is <b>${D[ans]}</b>. `}${why}`);
        V.clear(opts);
        D.forEach((d, k) => {
            const b = V.btn(d, () => { if (picked == null) { tried++; if (k === ans) score++; } picked = k; draw(); });
            if (picked != null && k === ans) { b.style.borderColor = V.C.green; b.style.background = '#dcfce7'; b.style.fontWeight = '800'; }
            else if (picked === k) { b.style.borderColor = V.C.red; b.style.background = '#fee2e2'; }
            opts.append(b);
        });
        read.textContent = `Score: ${score} / ${tried}. All eight happen during the same flood; none is a synonym for the others.`;
    }
    draw();
};

ML_VIS.t9_impact_curve = function (root) {
    let hrs = 6, reg = false;
    const TOL = 60, MAXH = 72;
    const ACT = [
        { name: 'Staff accounting', c: V.C.rose, f: h => Math.min(100, 100 * Math.sqrt(Math.min(h, 1))) },
        { name: 'Urgent dispatch', c: T9C.mag, f: h => h < 2 ? 5 * h : h < 8 ? 10 + (h - 2) * 6 : Math.min(85, 70 + (h - 8) * 0.25) },
        { name: 'Quarterly report', c: V.C.sky, f: h => reg ? (h < 24 ? 3 + h * 0.8 : Math.min(99, 75 + (h - 24) * 0.5)) : (h < 48 ? 3 + h * 0.1 : Math.min(99, 7.8 + (h - 48) * 3.8)) },
    ];
    const W = 600, H = 290, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' },
        V.slider('Outage so far', 0, MAXH, 0.5, hrs, v => { hrs = v; draw(); }, v => v + ' h'),
        V.seg([['r', 'Routine report'], ['g', 'Report has a 24 h regulatory deadline']], 'r', v => { reg = v === 'g'; draw(); })), svg, read);
    const L = 54, T = 18, PW = 520, PH = 220;
    const X = h => L + PW * Math.sqrt(h / MAXH), Y = v => T + PH - v / 100 * PH;
    const cross = a => { for (let h = 0; h <= MAXH; h += 0.05) if (a.f(h) >= TOL) return h; return null; };
    function draw() {
        V.clear(svg); const r = V.rng(9);
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.3, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.3, r);
        [0, 1, 2, 4, 8, 12, 24, 48, 72].forEach(h => V.text(svg, X(h), T + PH + 14, h + 'h', { size: 11, color: '#64748b' }));
        V.text(svg, 16, T + 8, 'impact', { size: 11, color: '#64748b', anchor: 'start' });
        V.rline(svg, L, Y(TOL), L + PW, Y(TOL), V.C.red, 1.4, r, { 'stroke-dasharray': '6 4' });
        V.text(svg, L + PW - 2, Y(TOL) - 8, 'tolerance limit', { size: 11, color: V.C.red, anchor: 'end' });
        ACT.forEach((a, k) => {
            let d = '';
            for (let h = 0; h <= MAXH; h += 0.25) d += (h ? 'L' : 'M') + X(h).toFixed(1) + ' ' + Y(a.f(h)).toFixed(1) + ' ';
            svg.append(V.s('path', { d, fill: 'none', stroke: a.c, 'stroke-width': 3, opacity: 0.9 }));
            const c = cross(a);
            if (c != null) { svg.append(V.s('circle', { cx: X(c), cy: Y(TOL), r: 5, fill: a.c })); }
            V.text(svg, X(1.4), Y(91) + k * 17, a.name, { size: 12, color: a.c, anchor: 'start', weight: 700 });
        });
        V.rline(svg, X(hrs), T, X(hrs), T + PH, V.C.ink, 1.6, r, { 'stroke-dasharray': '3 3' });
        const rows = ACT.map(a => {
            const v = a.f(hrs), c = cross(a);
            return `<b style="color:${a.c}">${a.name}</b>: impact ${V.fmt(v, 0)}${v >= TOL ? ' (<b>beyond tolerance</b>)' : ''}; becomes intolerable at about ${c == null ? '-' : V.fmt(c, 1) + ' h'}`;
        });
        const order = ACT.map(a => [a.name, cross(a)]).sort((p, q) => p[1] - q[1]).map(p => p[0]).join(' → ');
        const late = ACT[2].f(MAXH) > ACT[1].f(MAXH);
        read.innerHTML = rows.join('<br>') + `<br><br>Recovery priority follows the crossing times: <b>${order}</b>. Each RTO must sit before its activity's crossing point.` +
            (late && !reg ? ' Counter-intuitive: by 72 h the report\'s impact is <b>larger</b> than dispatch\'s, yet dispatch comes first because its harm becomes intolerable much sooner. Priority is about <b>time</b>, not the eventual size.' : '') +
            (reg ? ' With a regulatory deadline the "routine" report jumps ahead: a BIA ranks obligations, not department names.' : '');
    }
    draw();
};

ML_VIS.t9_rto_rpo_timeline = function (root) {
    const RTO = 2, RPO = 1, FAIL = 12;
    let restore = 13.5, backup = 8, corrupt = false;
    const hhmm = t => { const h = Math.floor(t), m = Math.round((t - h) * 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
    const W = 620, H = 230, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' },
        V.slider('Database back at', 12.25, 18, 0.25, restore, v => { restore = v; draw(); }, hhmm),
        V.slider('Latest backup taken at', 6, 11.75, 0.25, backup, v => { backup = v; draw(); }, hhmm)),
        V.h('div', { class: 'vis-row' }, V.seg([['ok', 'Latest backup is usable'], ['bad', 'Latest backup is silently corrupt']], 'ok', v => { corrupt = v === 'bad'; draw(); })),
        svg, read);
    const L = 30, PW = 560, T0 = 5, T1 = 19, X = t => L + (t - T0) / (T1 - T0) * PW, AY = 150;
    function draw() {
        V.clear(svg); const r = V.rng(19);
        const point = corrupt ? backup - 1 : backup;
        svg.append(V.s('rect', { x: X(FAIL - RPO), y: 40, width: X(FAIL) - X(FAIL - RPO), height: 90, fill: '#dcfce7' }));
        svg.append(V.s('rect', { x: X(FAIL), y: 40, width: X(FAIL + RTO) - X(FAIL), height: 90, fill: '#e0f2fe' }));
        V.text(svg, X(FAIL - RPO / 2), 30, 'RPO 1 h', { size: 11, color: V.C.green, weight: 700 });
        V.text(svg, X(FAIL + RTO / 2), 30, 'RTO 2 h', { size: 11, color: V.C.sky, weight: 700 });
        V.arrow(svg, L, AY, L + PW + 10, AY, V.C.ink, 1.4, r);
        for (let t = 6; t <= 18; t += 2) V.text(svg, X(t), AY + 16, hhmm(t), { size: 11, color: '#64748b' });
        V.rline(svg, X(FAIL), 36, X(FAIL), AY + 4, V.C.red, 2.2, r);
        V.text(svg, X(FAIL), AY + 34, 'failure 12:00', { size: 12, color: V.C.red, weight: 700 });
        const lossBad = FAIL - point > RPO, downBad = restore - FAIL > RTO;
        svg.append(V.s('rect', { x: X(point), y: 62, width: X(FAIL) - X(point), height: 20, fill: lossBad ? '#fecaca' : '#bbf7d0', stroke: lossBad ? V.C.red : V.C.green }));
        V.text(svg, (X(point) + X(FAIL)) / 2, 72, 'data lost ' + V.fmt(FAIL - point, 2) + ' h', { size: 11, weight: 700, color: lossBad ? V.C.red : V.C.green });
        svg.append(V.s('rect', { x: X(FAIL), y: 96, width: X(restore) - X(FAIL), height: 20, fill: downBad ? '#fecaca' : '#bae6fd', stroke: downBad ? V.C.red : V.C.sky }));
        V.text(svg, (X(FAIL) + X(restore)) / 2, 106, 'down ' + V.fmt(restore - FAIL, 2) + ' h', { size: 11, weight: 700, color: downBad ? V.C.red : V.C.sky });
        svg.append(V.s('circle', { cx: X(point), cy: AY, r: 6, fill: T9C.mag }));
        V.text(svg, X(point), AY - 14, 'recovery point', { size: 11, color: T9C.mag, weight: 700 });
        if (corrupt) { svg.append(V.s('circle', { cx: X(backup), cy: AY, r: 6, fill: '#fff', stroke: V.C.red, 'stroke-width': 2 })); V.text(svg, X(backup), AY + 34, 'corrupt ' + hhmm(backup), { size: 11, color: V.C.red }); }
        svg.append(V.s('circle', { cx: X(restore), cy: AY, r: 6, fill: V.C.sky }));
        V.text(svg, X(restore), AY - 14, 'restored', { size: 11, color: V.C.sky, weight: 700 });
        read.innerHTML = `<b>RTO</b> (time to restore): ${V.fmt(restore - FAIL, 2)} h against 2 h → <b>${downBad ? 'missed' : 'met'}</b>. ` +
            `<b>RPO</b> (data-loss interval): restored state is ${V.fmt(FAIL - point, 2)} h behind the failure against 1 h → <b>${lossBad ? 'missed' : 'met'}</b>.` +
            (corrupt ? ' The scheduled ' + hhmm(backup) + ' copy could not be restored, so the real recovery point fell back an hour: a backup <i>schedule</i> is not a usable recovery point.' : '') +
            ` Meeting one target says nothing about the other. And this is the <b>database</b>: the order <b>service</b> is back only when staff, network and processing work too.`;
    }
    draw();
};

ML_VIS.t9_site_choice = function (root) {
    const TARGET = 8;
    let scen = 'iso', delay = 0;
    const W = 600, H = 210, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' },
        V.seg([['iso', 'Isolated factory failure'], ['flood', 'Regional flood']], scen, v => { scen = v; draw(); }),
        V.slider('Extra mobilisation delay at Site B', 0, 3, 0.5, delay, v => { delay = v; draw(); }, v => v + ' h')), svg, read);
    const L = 150, PW = 400, X = h => L + h / 12 * PW;
    function draw() {
        V.clear(svg); const r = V.rng(29);
        const a = scen === 'iso' ? 6 : null, b = 8 + delay;
        for (let h = 0; h <= 12; h += 2) V.text(svg, X(h), 190, h + ' h', { size: 11, color: '#64748b' });
        V.rline(svg, L, 176, L + PW, 176, V.C.ink, 1.2, r);
        [['Site A  RM200k/yr', a, 50, 'same flood zone'], ['Site B  RM350k/yr', b, 115, 'outside the zone']].forEach(([lab, v, y, note]) => {
            V.text(svg, 8, y + 12, lab, { size: 13, anchor: 'start', weight: 700 });
            V.text(svg, 8, y + 30, note, { size: 11, anchor: 'start', color: '#64748b' });
            if (v == null) {
                V.rrect(svg, L, y, PW, 34, V.C.red, '#fee2e2', r);
                V.text(svg, L + PW / 2, y + 17, 'site flooded too: no recovery from here', { size: 13, color: V.C.red, weight: 700 });
            } else {
                const ok = v <= TARGET;
                svg.append(V.s('rect', { x: L, y, width: X(v) - L, height: 34, rx: 4, fill: ok ? '#bbf7d0' : '#fecaca' }));
                V.text(svg, X(v) + 6, y + 17, V.fmt(v, 1) + ' h', { size: 13, anchor: 'start', weight: 700, color: ok ? V.C.green : V.C.red });
            }
        });
        V.rline(svg, X(TARGET), 30, X(TARGET), 176, V.C.red, 2, r, { 'stroke-dasharray': '6 4' });
        V.text(svg, X(TARGET), 20, 'target 8 h', { size: 12, color: V.C.red, weight: 700 });
        let msg;
        if (scen === 'iso') msg = 'In an isolated failure Site A looks strictly better: 2 h of margin and RM150,000 a year cheaper. ';
        else msg = 'In a regional flood Site A shares the hazard, so its tested 6 h figure does not apply: a <b>common dependency</b> turns two sites into one. ';
        msg += b > TARGET ? `Site B now takes ${V.fmt(b, 1)} h and misses the target: its margin was <b>zero</b>, so any mobilisation or transport delay breaks it. ` :
            'Site B meets the target with zero margin, so check which staffing, network and transport conditions its test covered. ';
        msg += 'Verdict: if the BIA shows regional flooding is material and the consequences justify RM150,000 a year, B is a defensible start (validate and exercise it); otherwise improve A or seek another strategy. Either way, name an owner for the residual risk.';
        read.innerHTML = msg;
    }
    draw();
};
// Topic 10 visuals: return, dispersion, leverage, scenarios and hedging
const T10 = {
    em: '#059669', emS: '#d1fae5', muted: '#64748b',
    pct(v, d = 2) { return (v >= 0 ? '' : '-') + V.fmt(Math.abs(v), d) + '%'; },
    rm(v, d = 0) { return (v < 0 ? '-' : '') + 'RM' + V.fmt(Math.abs(v), d); },
    num(label, value, step, onInput) {
        const inp = V.h('input', { type: 'number', value, step, class: 'vis-input', 'aria-label': label });
        inp.addEventListener('input', () => { const v = Number(inp.value); if (Number.isFinite(v)) onInput(v); });
        const w = V.h('label', { class: 'vis-slider' }, V.h('span', {}, label), inp);
        w.input = inp; return w;
    },
    // standard normal CDF (Abramowitz-Stegun 7.1.26)
    phi(z) {
        const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
        const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
        return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
    }
};

ML_VIS.t10_return_calc = function (root) {
    const PRE = {
        lecture: ['Lecture: Mr A', 2500, 3000, 20, 1],
        loss: ['Price falls', 2500, 2200, 20, 1],
        bond: ['Bond sold low', 1000, 920, 50, 1],
        two: ['Two years', 1000, 1210, 0, 2],
    };
    let st = { p0: 2500, p1: 3000, d: 20, n: 1 };
    const fields = {};
    const set = k => v => { st[k] = v; draw(); };
    fields.p0 = T10.num('Bought for (RM)', st.p0, 50, set('p0'));
    fields.p1 = T10.num('Worth at the end (RM)', st.p1, 50, set('p1'));
    fields.d = T10.num('Cash income received (RM)', st.d, 5, set('d'));
    fields.n = T10.num('Years held', st.n, 0.5, set('n'));
    const seg = V.seg(Object.entries(PRE).map(([k, v]) => [k, v[0]]), 'lecture', k => {
        const [, a, b, c, n] = PRE[k]; st = { p0: a, p1: b, d: c, n };
        fields.p0.input.value = a; fields.p1.input.value = b; fields.d.input.value = c; fields.n.input.value = n; draw();
    });
    const W = 560, H = 150, svg = V.svg(W, H), out = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    root.append(seg, V.h('div', { class: 'vis-row' }, fields.p0, fields.p1, fields.d, fields.n), svg, out, read);
    function draw() {
        const { p0, p1, d, n } = st;
        if (!(p0 > 0) || !(n > 0)) { read.textContent = 'Enter a positive purchase price and holding period.'; return; }
        const gain = p1 - p0, total = gain + d, hpr = total / p0 * 100, wealth = (p1 + d) / p0;
        const ann = wealth > 0 ? (Math.pow(wealth, 1 / n) - 1) * 100 : NaN;
        // bar: capital change + income = total
        V.clear(svg); const r = V.rng(3), L = 150, mid = 330, sc = 150 / Math.max(Math.abs(gain), Math.abs(d), Math.abs(total), 1);
        V.rline(svg, mid, 8, mid, H - 14, V.C.ink, 1.2, r);
        [['Capital gain/loss', gain, gain >= 0 ? V.C.green : V.C.rose], ['Cash income', d, V.C.sky], ['Total ringgit return', total, total >= 0 ? T10.em : V.C.red]].forEach(([lab, v, c], i) => {
            const y = 14 + i * 44, w = Math.abs(v) * sc, x = v >= 0 ? mid : mid - w;
            V.text(svg, 10, y + 16, lab, { size: 13, anchor: 'start', weight: i === 2 ? 700 : 400 });
            V.rrect(svg, x, y, Math.max(w, 2), 32, c, c + '33', r);
            V.text(svg, v >= 0 ? mid + w + 6 : mid - w - 6, y + 16, T10.rm(v), { size: 14, weight: 700, color: c, anchor: v >= 0 ? 'start' : 'end' });
        });
        const wrong = [
            ['Forget the income', (gain / p0) * 100],
            ['Divide by the ending value', total / p1 * 100],
            ['Treat the ending value as the gain', (p1 + d) / p0 * 100],
        ];
        if (n !== 1) wrong.push(['Divide the HPR by the years (no compounding)', hpr / n]);
        out.innerHTML = `<table class="vis-table"><tr><th>Correct</th><th>Value</th></tr>` +
            `<tr><td>Holding-period return = (${V.fmt(p1, 0)} - ${V.fmt(p0, 0)} + ${V.fmt(d, 0)}) / ${V.fmt(p0, 0)}</td><td><b>${T10.pct(hpr)}</b></td></tr>` +
            (n !== 1 ? `<tr><td>Annualised, compounding over ${V.fmt(n, 1)} years (income added to ending wealth)</td><td><b>${Number.isFinite(ann) ? T10.pct(ann) : '-'}</b></td></tr>` : '') +
            `<tr><th>Tempting wrong answers</th><th></th></tr>` +
            wrong.map(([t, v]) => `<tr><td>${t}</td><td>${T10.pct(v)}</td></tr>`).join('') + '</table>';
        let msg = `Return = income + capital change, measured against the <b>initial</b> investment of ${T10.rm(p0)}. `;
        if (d > 0 && total < 0) msg += '<b>Counter-intuitive:</b> the investment paid income and still lost money, because the capital loss was bigger. A component is not the whole return. A price fall alone does not prove default either.';
        else if (n !== 1) msg += `The ${T10.pct(hpr, 1)} covers ${V.fmt(n, 1)} years; per year it is ${Number.isFinite(ann) ? T10.pct(ann, 2) : '-'} with compounding, not the HPR divided by ${V.fmt(n, 1)}.`;
        else msg += 'The percentage puts the reward in relation to the capital committed, so it can compare investments of different sizes over the same period.';
        read.innerHTML = msg;
    }
    draw();
};

ML_VIS.t10_premium_not_promise = function (root) {
    let prem = 5, sd = 20;
    const RF = 3, W = 560, H = 230, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.slider('Risk premium the investor expects', 0, 12, 1, prem, v => { prem = v; draw(); }, v => v + ' pp'),
        V.slider('Standard deviation of one year\'s return', 2, 40, 1, sd, v => { sd = v; draw(); }, v => v + ' pp'), svg, read);
    function draw() {
        const mu = RF + prem, L = 30, R = W - 20, T = 26, B = H - 40, lo = -60, hi = 70;
        const X = v => L + (v - lo) / (hi - lo) * (R - L);
        V.clear(svg); const r = V.rng(9);
        V.rline(svg, L, B, R, B, V.C.ink, 1.3, r);
        for (let t = -60; t <= 70; t += 20) { V.text(svg, X(t), B + 16, t + '%', { size: 11, color: T10.muted }); }
        const pdf = v => Math.exp(-((v - mu) ** 2) / (2 * sd * sd)) / sd;
        const sc = (B - T) * 8;
        const sY = v => B - Math.min(pdf(v) * sc, B - T);
        let below = `M${X(lo)} ${B}`, all = `M${X(lo)} ${sY(lo)}`;
        for (let v = lo; v <= hi; v += 1) { all += ` L${X(v)} ${sY(v)}`; if (v <= RF) below += ` L${X(v)} ${sY(v)}`; }
        below += ` L${X(RF)} ${B} Z`;
        svg.append(V.s('path', { d: below, fill: V.C.rose, opacity: 0.25 }));
        svg.append(V.s('path', { d: all, fill: 'none', stroke: T10.em, 'stroke-width': 2.4 }));
        V.rline(svg, X(RF), T - 6, X(RF), B, V.C.sky, 2, r, { 'stroke-dasharray': '5 4' });
        V.text(svg, X(RF) - 4, T - 12, 'safe benchmark ' + RF + '%', { size: 12, color: V.C.sky, anchor: 'end' });
        V.rline(svg, X(mu), T + 4, X(mu), B, T10.em, 1.4, r);
        V.text(svg, X(mu) + 4, T + 6, 'expected ' + mu + '%', { size: 12, color: T10.em, anchor: 'start' });
        V.text(svg, W / 2, H - 6, 'possible one-year returns of the risky asset (illustrative normal shape)', { size: 11, color: T10.muted });
        const p1 = T10.phi(-prem / sd) * 100, p10 = T10.phi(-prem / (sd / Math.sqrt(10))) * 100;
        read.innerHTML = `Required return = risk-free ${RF}% + premium ${prem} pp = <b>${mu}%</b> expected. Yet in about <b>${V.fmt(p1, 0)}%</b> of single years the risky asset ends <b>below</b> the safe ${RF}% (shaded), and its 10-year average still trails the benchmark about ${V.fmt(p10, 0)}% of the time (independent years assumed). ` +
            '<b>Counter-intuitive:</b> a premium is compensation <i>expected</i> for bearing risk, not a promise; higher risk widens the range of outcomes in both directions. The normal shape is only an illustration: real returns can have fatter tails.';
    }
    draw();
};

ML_VIS.t10_leverage = function (root) {
    let bad = 30, interest = 25;
    const GOOD = 100, W = 560, H = 290, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.slider('Operating profit in the bad year (good year = RM100)', -20, 100, 5, bad, v => { bad = v; draw(); }, v => T10.rm(v)),
        V.slider('Fixed interest owed by Firm B each year', 0, 60, 5, interest, v => { interest = v; draw(); }, v => T10.rm(v)), svg, read);
    function draw() {
        V.clear(svg); const r = V.rng(4), base = 210, sc = 1.3;
        V.rline(svg, 20, base, W - 10, base, V.C.ink, 1.2, r);
        const cols = [['Firm A\n(no debt)', GOOD, bad, V.C.amber], ['Firm B\n(RM' + interest + ' interest)', GOOD - interest, bad - interest, V.C.violet]];
        cols.forEach(([name, g, b, c], i) => {
            const x0 = 60 + i * 260;
            [['good', g], ['bad', b]].forEach(([lab, v], k) => {
                const x = x0 + k * 90, h = Math.abs(v) * sc, y = v >= 0 ? base - h : base;
                V.rrect(svg, x, y, 70, Math.max(h, 2), v < 0 ? V.C.red : c, (v < 0 ? V.C.red : c) + '33', r);
                V.text(svg, x + 35, v >= 0 ? y - 10 : y + h + 12, T10.rm(v), { size: 14, weight: 700, color: v < 0 ? V.C.red : c });
                V.text(svg, x + 35, base + (v < 0 ? h + 30 : 16), lab + ' year', { size: 12, color: T10.muted });
            });
            name.split('\n').forEach((t, j) => V.text(svg, x0 + 80, 14 + j * 16, t, { size: 13, weight: j ? 400 : 700, color: c }));
        });
        V.text(svg, W / 2, H - 8, 'left for shareholders after interest (taxes ignored)', { size: 12, color: T10.muted });
        const fallA = (GOOD - bad) / GOOD * 100, gB = GOOD - interest, bB = bad - interest, fallB = gB > 0 ? (gB - bB) / gB * 100 : NaN;
        let msg = `The <b>same</b> operating swing (business risk: RM${GOOD} to ${T10.rm(bad)}) cuts Firm A's residual by ${V.fmt(fallA, 0)}% but Firm B's by <b>${Number.isFinite(fallB) ? V.fmt(fallB, 0) + '%' : '-'}</b>. Fixed obligations do not move when operations weaken, so debt <b>amplifies</b> the swing for shareholders: that extra uncertainty is financial risk. `;
        msg += bB < 0 ? `<b>Here B's bad-year profit does not cover its interest</b> (${T10.rm(bB)}): losses or financing distress, even though A is still profitable.` : 'Debt does not create the storm; it makes the storm harder to absorb.';
        read.innerHTML = msg;
    }
    draw();
};

ML_VIS.t10_sd_steps = function (root) {
    const PRE = { lecture: ['Lecture: 5, 4, -7, 9', [5, 4, -7, 9]], a: ['A: 3, 5, 7', [3, 5, 7]], b: ['B: -5, 5, 15', [-5, 5, 15]], flat: ['Constant 5s', [5, 5, 5, 5]], mcq: ['-10, 0, 10', [-10, 0, 10]] };
    let data = PRE.lecture[1].slice(), sample = true;
    const inp = V.h('input', { type: 'text', class: 'vis-input', value: data.join(', '), 'aria-label': 'Returns in percent, comma separated' });
    inp.addEventListener('input', () => {
        const v = inp.value.split(/[,;\s]+/).map(x => x.replace('-', '-')).filter(x => x !== '').map(Number);
        if (v.length >= 2 && v.every(Number.isFinite)) { data = v.slice(0, 10); draw(); }
    });
    const presets = V.seg(Object.entries(PRE).map(([k, v]) => [k, v[0]]), 'lecture', k => { data = PRE[k][1].slice(); inp.value = data.join(', '); draw(); });
    const mode = V.seg([['s', 'Sample (n - 1)'], ['p', 'Population (n)']], 's', v => { sample = v === 's'; draw(); });
    const W = 560, svg = V.svg(W, 120), table = V.h('div', { class: 'vis-table-wrap' }), read = V.h('p', { class: 'vis-readout' });
    root.append(presets, V.h('div', { class: 'vis-row' }, V.h('label', { class: 'vis-slider' }, V.h('span', {}, 'Returns (%)'), inp), mode), svg, table, read);
    function draw() {
        const n = data.length, m = V.mean(data), dev = data.map(x => x - m), sq = dev.map(x => x * x), ss = sq.reduce((a, b) => a + b, 0);
        const den = sample ? n - 1 : n, vr = ss / den, sd = Math.sqrt(vr);
        // one row per observation, axis underneath
        const top = 28, row = 16, y = top + n * row + 6, H = y + 46;
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        V.clear(svg); const r = V.rng(6);
        const lo = Math.min(...data, m) - 3, hi = Math.max(...data, m) + 3, X = v => 60 + (v - lo) / (hi - lo) * (W - 90);
        V.rline(svg, 50, y, W - 20, y, V.C.ink, 1.2, r);
        V.rline(svg, X(m), 18, X(m), y + 6, T10.em, 2, r, { 'stroke-dasharray': '5 4' });
        V.text(svg, X(m), 10, 'mean ' + V.fmt(m, 2) + '%', { size: 12, color: T10.em, weight: 700 });
        data.forEach((v, i) => {
            const cy = top + i * row + 6, col = dev[i] >= 0 ? V.C.sky : V.C.rose;
            V.text(svg, 8, cy, V.fmt(v, 1) + '%', { size: 11, anchor: 'start', color: T10.muted });
            if (Math.abs(dev[i]) > 1e-9) V.rline(svg, X(m), cy, X(v), cy, col, 2.4, r);
            svg.append(V.s('circle', { cx: X(v), cy, r: 5, fill: col }));
        });
        [lo, hi].forEach(v => V.text(svg, X(v), y + 16, V.fmt(v, 1) + '%', { size: 11, color: T10.muted }));
        const H2 = H;
        V.text(svg, W / 2, H2 - 8, 'each line is one year\'s deviation from the mean; the deviations always sum to zero', { size: 11, color: T10.muted });
        table.innerHTML = '<table class="vis-table"><tr><th>Return</th><th>Deviation (pp)</th><th>Squared (pp²)</th></tr>' +
            data.map((v, i) => `<tr><td>${V.fmt(v, 2)}%</td><td>${V.fmt(dev[i], 2)}</td><td>${V.fmt(sq[i], 4)}</td></tr>`).join('') +
            `<tr><th>Sum</th><th>${V.fmt(dev.reduce((a, b) => a + b, 0), 2)}</th><th>${V.fmt(ss, 4)}</th></tr></table>`;
        read.innerHTML = `Mean = ${V.fmt(data.reduce((a, b) => a + b, 0), 2)} / ${n} = <b>${V.fmt(m, 2)}%</b>. Variance = ${V.fmt(ss, 4)} / ${den} (${sample ? 'n - 1, sample' : 'n, population'}) = <b>${V.fmt(vr, 4)} pp²</b>. Standard deviation = √variance = <b>${V.fmt(sd, 2)} percentage points</b>. ` +
            (sd === 0 ? 'No dispersion at all in this sample: every year equalled the mean.' : 'Squaring stops + and - deviations cancelling and weights big deviations more; the square root brings the answer back to percentage points. Variance and standard deviation are different numbers in different units.') +
            ' It describes this sample\'s dispersion, not next year\'s return or the worst possible loss.';
    }
    draw();
};

ML_VIS.t10_scenario_builder = function (root) {
    let pw = 0.2, ps = 0.3, rw = -10, rn = 5, rs = 20;
    const W = 560, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const sW = V.slider('Probability of the weak scenario', 0, 0.8, 0.05, pw, v => { pw = v; fix('w'); draw(); }, v => V.fmt(v, 2));
    const sS = V.slider('Probability of the strong scenario', 0, 0.8, 0.05, ps, v => { ps = v; fix('s'); draw(); }, v => V.fmt(v, 2));
    root.append(sW, sS,
        V.slider('Weak return', -40, 0, 1, rw, v => { rw = v; draw(); }, v => v + '%'),
        V.slider('Normal return', -5, 15, 1, rn, v => { rn = v; draw(); }, v => v + '%'),
        V.slider('Strong return', 5, 45, 1, rs, v => { rs = v; draw(); }, v => v + '%'), svg, read);
    function fix(changed) { // keep probabilities summing to 1
        if (pw + ps > 1) { if (changed === 'w') { ps = Math.round((1 - pw) * 100) / 100; sS.input.value = ps; sS.querySelector('output').textContent = V.fmt(ps, 2); } else { pw = Math.round((1 - ps) * 100) / 100; sW.input.value = pw; sW.querySelector('output').textContent = V.fmt(pw, 2); } }
    }
    function draw() {
        const pn = Math.max(0, Math.round((1 - pw - ps) * 100) / 100), sc = [['Weak', pw, rw, V.C.rose], ['Normal', pn, rn, V.C.sky], ['Strong', ps, rs, T10.em]];
        const er = sc.reduce((a, [, p, x]) => a + p * x, 0), vr = sc.reduce((a, [, p, x]) => a + p * (x - er) ** 2, 0), sd = Math.sqrt(vr);
        V.clear(svg); const r = V.rng(8), lo = -45, hi = 50, L = 30, R = W - 20, B = 160, X = v => L + (v - lo) / (hi - lo) * (R - L);
        V.rline(svg, L, B, R, B, V.C.ink, 1.2, r);
        for (let t = -40; t <= 50; t += 10) V.text(svg, X(t), B + 16, t + '%', { size: 11, color: T10.muted });
        // expected-value marker below the axis, so it never runs through the bar labels
        V.rline(svg, X(er), B - 4, X(er), B + 40, V.C.ink, 2, r);
        V.text(svg, X(er), B + 50, '▲ expected ' + V.fmt(er, 2) + '%', { size: 12, weight: 700 });
        sc.forEach(([n, p, x, c]) => {
            const h = p * 110;
            V.rrect(svg, X(x) - 16, B - h, 32, Math.max(h, 1), c, c + '33', r);
            V.text(svg, X(x), B - h - 22, n, { size: 12, color: c, weight: 700 });
            V.text(svg, X(x), B - h - 8, 'p = ' + V.fmt(p, 2), { size: 11, color: c });
        });
        V.text(svg, W / 2, H - 6, 'bar height = probability', { size: 11, color: T10.muted });
        const isOutcome = sc.some(([, p, x]) => p > 0 && Math.abs(x - er) < 1e-9);
        read.innerHTML = `Expected return = ${sc.map(([, p, x]) => V.fmt(p, 2) + '(' + x + ')').join(' + ')} = <b>${V.fmt(er, 2)}%</b> (normal probability ${V.fmt(pn, 2)} so they add to 1). ` +
            `Probability-weighted variance = ${V.fmt(vr, 2)} pp², standard deviation <b>${V.fmt(sd, 2)} pp</b>: weights are the probabilities, so there is <b>no n - 1</b> here. ` +
            (isOutcome ? '' : '<b>Note:</b> the expected return is not one of the possible outcomes; it is a weighted average, not a forecast of what will happen. ') +
            'The answer is only as good as the assumed scenarios and probabilities.';
    }
    draw();
};

ML_VIS.t10_hedge_breakeven = function (root) {
    let p = 0.2, prot = 4, cost = 1;
    const W = 560, H = 220, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.slider('Probability of the bad input-price scenario', 0, 0.6, 0.05, p, v => { p = v; draw(); }, v => Math.round(v * 100) + '%'),
        V.slider('Extra cost the hedge prevents in the bad scenario', 0, 8, 0.5, prot, v => { prot = v; draw(); }, v => 'RM' + v + 'm'),
        V.slider('Annual cost of the hedge', 0.5, 2, 0.25, cost, v => { cost = v; draw(); }, v => 'RM' + v + 'm'), svg, read);
    function draw() {
        const ev = p * prot - cost, be = prot > 0 ? cost / prot : NaN;
        const rows = [['No hedge', 0, -prot, V.C.amber], ['Hedge', -cost, -cost, T10.em]];
        V.clear(svg); const r = V.rng(10), mid = 300, sc = 26;
        V.rline(svg, mid, 22, mid, 170, V.C.ink, 1.2, r);
        V.text(svg, mid, 12, 'RM0', { size: 11, color: T10.muted });
        rows.forEach(([lab, good, bad, c], i) => {
            const y = 34 + i * 70;
            V.text(svg, 10, y + 20, lab, { size: 14, anchor: 'start', weight: 700, color: c });
            [['stable prices', good], ['bad prices', bad]].forEach(([t, v], k) => {
                const yy = y + k * 26, w = Math.abs(v) * sc;
                V.rrect(svg, mid - w, yy, Math.max(w, 2), 20, c, c + '33', r);
                V.text(svg, mid + 8, yy + 10, t + ': ' + T10.rm(v, 1) + 'm', { size: 12, anchor: 'start', color: v < 0 ? V.C.red : V.C.ink });
            });
        });
        V.text(svg, W / 2, H - 14, 'cost to the firm in each scenario (left = worse)', { size: 11, color: T10.muted });
        read.innerHTML = `Expected net benefit = ${Math.round(p * 100)}% x RM${prot}m - RM${cost}m = <b>${T10.rm(ev, 2)}m</b>. Break-even probability = cost ÷ protection = <b>${Number.isFinite(be) ? Math.round(be * 100) + '%' : '-'}</b>. ` +
            (ev >= 0 ? 'Above break-even the hedge pays for itself on average. ' : 'Below break-even it costs more than it saves on average, ') +
            `but it always narrows the range: the worst year improves from ${T10.rm(-prot, 1)}m to ${T10.rm(-cost, 1)}m. ` +
            '<b>So the decision turns on facts the case does not give:</b> the probability, whether a RM' + prot + 'm hit would cause distress, whether the hedge matches the exposure and horizon, counterparty risk, and the upside given away if prices fall. "Always hedge" and "never pay for hedging" are both incomplete.';
    }
    draw();
};
// Topic 11 visuals
ML_VIS.t11_value_levers = function (root) {
    // Base case from the notes: NOPAT RM12m, invested capital RM100m, WACC 10% -> ROIC 12%, EVA RM2m.
    const BASE = { nopat: 12, cap: 100, wacc: 10 };
    const PRESETS = {
        test: { label: 'Equipment testing', cost: 1, avoided: 2, capRel: 0, dw: 0,
            note: 'Testing works on <b>NOPAT</b>: it costs money every year and avoids part of an expected shutdown loss. It pays only if the avoided expected loss exceeds its cost.' },
        inv: { label: 'Reliable supplier plan', cost: 0.3, avoided: 0, capRel: 10, dw: 0,
            note: 'A dependable supplier lets Meridian hold less buffer stock: the lever is <b>invested capital</b>. If the thinner buffer causes stockouts, NOPAT falls instead (raise the cost to see it).' },
        info: { label: 'Credible risk information', cost: 0.5, avoided: 0, capRel: 0, dw: -0.3,
            note: 'Better information may change how lenders and investors see the firm: the lever is <b>WACC</b>. The notes warn it <b>cannot be assumed</b>: try a change of 0 and see that only the cost remains.' },
        paper: { label: 'Paper-only ERM', cost: 0.8, avoided: 0, capRel: 0, dw: 0,
            note: 'A register nobody uses pulls <b>no lever</b>. It only adds cost, so EVA falls. A diagram arrow from ERM to value is not evidence that this firm\'s ERM creates any.' },
    };
    let p = Object.assign({}, PRESETS.test), key = 'test';
    const sliders = {};
    const mk = (k, label, min, max, step, fmt) => { sliders[k] = V.slider(label, min, max, step, p[k], v => { p[k] = v; draw(); }, fmt); return sliders[k]; };
    const W = 680, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.seg(Object.entries(PRESETS).map(([k, v]) => [k, v.label]), key, k => {
        key = k; p = Object.assign({}, PRESETS[k]);
        for (const s of ['cost', 'avoided', 'capRel', 'dw']) { sliders[s].input.value = p[s]; sliders[s].querySelector('output').textContent = sliders[s].fmt(p[s]); }
        draw();
    }),
        V.h('div', { class: 'vis-row' }, mk('cost', 'Annual cost (NOPAT)', 0, 3, 0.1, v => 'RM' + V.fmt(v, 1) + 'm'), mk('avoided', 'Expected loss avoided', 0, 4, 0.1, v => 'RM' + V.fmt(v, 1) + 'm')),
        V.h('div', { class: 'vis-row' }, mk('capRel', 'Capital released', 0, 20, 1, v => 'RM' + v + 'm'), mk('dw', 'WACC change', -1, 0.5, 0.1, v => (v > 0 ? '+' : '') + V.fmt(v, 1) + ' pp')),
        svg, read);
    for (const [k, f] of [['cost', v => 'RM' + V.fmt(v, 1) + 'm'], ['avoided', v => 'RM' + V.fmt(v, 1) + 'm'], ['capRel', v => 'RM' + v + 'm'], ['dw', v => (v > 0 ? '+' : '') + V.fmt(v, 1) + ' pp']]) sliders[k].fmt = f;
    function calc(nopat, cap, wacc) { const charge = cap * wacc / 100; return { nopat, cap, wacc, charge, eva: nopat - charge, roic: nopat / cap * 100 }; }
    function draw() {
        const b = calc(BASE.nopat, BASE.cap, BASE.wacc);
        const a = calc(BASE.nopat - p.cost + p.avoided, BASE.cap - p.capRel, BASE.wacc + p.dw);
        V.clear(svg); const r = V.rng(5);
        const X0 = 320, SC = 18; // RM m -> px ; axis from -4 to 16
        const X = v => X0 + v * SC;
        V.rline(svg, X(0), 20, X(0), H - 30, '#94a3b8', 1.2, r);
        [-4, 0, 4, 8, 12, 16].forEach(v => V.text(svg, X(v), H - 16, 'RM' + v + 'm', { size: 11, color: '#64748b' }));
        const rows = [['NOPAT', 'nopat'], ['Capital charge', 'charge'], ['EVA', 'eva']];
        rows.forEach(([lab, k], i) => {
            const y = 26 + i * 64;
            V.text(svg, 8, y + 18, lab, { size: 14, anchor: 'start', weight: 700 });
            [[b, '#cbd5e1', '#f1f5f9', 'before'], [a, k === 'eva' ? (a.eva >= b.eva ? V.C.green : V.C.red) : V.C.slate, k === 'eva' ? (a.eva >= b.eva ? V.C.greenS : '#fee2e2') : V.C.slateS, 'with action']].forEach(([o, c, cs, tag], j) => {
                const v = o[k], yy = y + j * 22, x1 = Math.min(X(0), X(v)), w = Math.abs(X(v) - X(0));
                V.rrect(svg, x1, yy, Math.max(w, 2), 18, c, cs, r, 1.3);
                V.text(svg, Math.max(X(v), X(0)) + 6, yy + 10, 'RM' + V.fmt(v, 2) + 'm', { size: 12, anchor: 'start', color: j ? c : '#64748b', weight: j ? 700 : 400 });
                V.text(svg, X(-4) - 4, yy + 10, tag, { size: 10, anchor: 'end', color: '#94a3b8' });
            });
        });
        const d = a.eva - b.eva;
        read.innerHTML = `${PRESETS[key].note}<br>Before: ROIC <b>${V.fmt(b.roic, 1)}%</b> vs WACC ${V.fmt(b.wacc, 1)}%, EVA <b>RM${V.fmt(b.eva, 2)}m</b>. ` +
            `With the action: ROIC <b>${V.fmt(a.roic, 1)}%</b> vs WACC ${V.fmt(a.wacc, 1)}%, EVA <b>RM${V.fmt(a.eva, 2)}m</b> ` +
            `(${d >= 0 ? '+' : ''}RM${V.fmt(d, 2)}m). ` + (d < -0.005 ? 'The action <b>destroys</b> value on these assumptions.' : d > 0.005 ? 'Value rises <b>if</b> the assumed effects really happen; measure them against a realistic alternative.' : 'No change in value.') +
            ' Figures are expected values, not guarantees.';
    }
    draw();
};

ML_VIS.t11_premium_sim = function (root) {
    // Illustrative distributions (annual project return, %). B-without-ERM is the notes' +30% / -10% example.
    const FIRMS = {
        A: { label: 'A: play safe', out: [[6, 0.8], [2, 0.2]], c: V.C.slate },
        B: { label: 'B: risk taker, no ERM', out: [[30, 0.5], [-10, 0.5]], c: V.C.rose },
        E: { label: 'B: risk taker with ERM', out: [[29, 0.6], [-7, 0.4]], c: V.C.green },
    };
    let f = 'B', bench = 4, runs = [];
    const W = 600, H = 250, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const note = V.h('p', { class: 'vis-note' }, 'Illustrative assumptions. With ERM, B pays 1 point for planning and monitoring, success becomes more likely (0.6) and the loss smaller (-7%). These numbers are not from the slides.');
    root.append(V.seg(Object.entries(FIRMS).map(([k, v]) => [k, v.label]), f, v => { f = v; runs = []; draw(); }),
        V.h('div', { class: 'vis-row' }, V.btn('Run 1 project', () => run(1), 'primary'), V.btn('Run 20 projects', () => run(20)), V.btn('Reset', () => { runs = []; draw(); }),
            V.slider('Benchmark', 0, 8, 0.5, bench, v => { bench = v; draw(); }, v => V.fmt(v, 1) + '%')),
        svg, read, note);
    const rnd = V.rng(1101);
    const ev = o => o.reduce((s, [x, q]) => s + x * q, 0);
    function run(n) {
        const o = FIRMS[f].out;
        for (let i = 0; i < n; i++) { let u = rnd(), acc = 0, pick = o[o.length - 1][0]; for (const [x, q] of o) { acc += q; if (u < acc) { pick = x; break; } } runs.push(pick); }
        draw();
    }
    function draw() {
        V.clear(svg); const r = V.rng(2), o = FIRMS[f].out, c = FIRMS[f].c;
        const X = v => 40 + (v + 15) / 50 * 520, base = 190;
        V.rline(svg, 30, base, 570, base, V.C.ink, 1.4, r);
        [-10, 0, 10, 20, 30].forEach(v => { V.rline(svg, X(v), base, X(v), base + 6, '#94a3b8', 1, r); V.text(svg, X(v), base + 18, (v > 0 ? '+' : '') + v + '%', { size: 11, color: '#64748b' }); });
        V.rline(svg, X(bench), 30, X(bench), base, V.C.amber, 1.6, r, { 'stroke-dasharray': '6 5' });
        V.text(svg, X(bench) + 4, 24, 'benchmark ' + V.fmt(bench, 1) + '%', { size: 11, color: V.C.amber, anchor: 'start', weight: 700 });
        const e = ev(o);
        V.rline(svg, X(e), 50, X(e), base, V.C.indigo, 2.4, r);
        V.text(svg, X(e), 42, 'expected ' + V.fmt(e, 1) + '%', { size: 12, color: V.C.indigo, weight: 700 });
        // possible outcomes with probabilities (ghost bars)
        o.forEach(([x, q]) => { V.rrect(svg, X(x) - 12, base - q * 60, 24, q * 60, c, '#ffffff', r, 1.2); V.text(svg, X(x), base - q * 60 - 10, 'p=' + q, { size: 11, color: c }); });
        // realised dots stacked
        const counts = {};
        runs.forEach(x => { counts[x] = (counts[x] || 0) + 1; const k = counts[x]; svg.append(V.s('circle', { cx: X(x) + 22 + ((k - 1) % 4) * 9, cy: base - 6 - Math.floor((k - 1) / 4) * 9, r: 4, fill: x < bench ? V.C.red : c })); });
        V.text(svg, 300, 236, 'dots = realised project outcomes', { size: 11, color: '#64748b' });
        const n = runs.length, avg = n ? V.mean(runs) : 0, below = runs.filter(x => x < bench).length, last = runs[n - 1];
        read.innerHTML = `Expected (ex-ante) excess over the benchmark: <b>${V.fmt(e - bench, 1)} percentage points</b>, decided <i>before</i> any outcome. ` +
            (n ? `Last realised excess: <b>${last - bench >= 0 ? '+' : ''}${V.fmt(last - bench, 1)} pp</b>. After ${n} project${n > 1 ? 's' : ''}: average ${V.fmt(avg, 1)}%, <b>${below}</b> below the benchmark. ` : 'Press run: each project lands on one outcome, never on the expected value itself. ') +
            (f === 'E' ? 'ERM shifted the odds and shrank the loss, yet losing projects still happen: the slide\'s "risks controlled, project succeeds" is one possible outcome, not a guarantee.' :
                f === 'B' ? 'The extra return the slide calls a "risk premium" only exists in the winning outcomes; a realised gain does not prove what premium was expected or required.' :
                    'Small, stable returns: little variation, little expected excess. Avoiding the project also avoids its upside.');
    }
    draw();
};

ML_VIS.t11_two_asset = function (root) {
    const PRE = {
        wmt: { label: 'Slide: Walmart + Century', a: 'WMT', b: 'CNTY', rA: 11.7, rB: 33.7, sA: 18.6, sB: 53.7, rho: -0.35, w: 80 },
        xy: { label: 'Slide: X + Y', a: 'X', b: 'Y', rA: 12, rB: 16, sA: 3.2, sB: 6.3, rho: -1, w: 67 },
        eq: { label: 'Notes: two 20% assets', a: 'A', b: 'B', rA: 10, rB: 10, sA: 20, sB: 20, rho: 0, w: 50 },
    };
    let k = 'wmt', P = Object.assign({}, PRE.wmt);
    const W = 600, H = 300, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const ws = V.slider('Weight in first asset', 0, 100, 1, P.w, v => { P.w = v; draw(); }, v => v + '%');
    const rs = V.slider('Correlation ρ', -1, 1, 0.05, P.rho, v => { P.rho = v; draw(); }, v => V.fmt(v, 2));
    root.append(V.seg(Object.entries(PRE).map(([kk, v]) => [kk, v.label]), k, v => {
        k = v; P = Object.assign({}, PRE[v]);
        ws.input.value = P.w; ws.querySelector('output').textContent = P.w + '%'; rs.input.value = P.rho; rs.querySelector('output').textContent = V.fmt(P.rho, 2); draw();
    }), V.h('div', { class: 'vis-row' }, ws, rs), svg, read);
    const port = (w, rho) => {
        const a = w / 100, b = 1 - a, sA = P.sA / 100, sB = P.sB / 100;
        const v = a * a * sA * sA + b * b * sB * sB + 2 * a * b * sA * sB * rho;
        return { r: a * P.rA + b * P.rB, s: Math.sqrt(Math.max(0, v)) * 100, v };
    };
    function draw() {
        V.clear(svg); const r = V.rng(4);
        const L = 56, T = 16, PW = 500, PH = 230;
        const xmax = Math.max(P.sA, P.sB) * 1.15, ymin = Math.min(P.rA, P.rB) - (P.rA === P.rB ? 4 : 2), ymax = Math.max(P.rA, P.rB) + (P.rA === P.rB ? 4 : 2);
        const X = s => L + s / xmax * PW, Y = v => T + PH - (v - ymin) / (ymax - ymin) * PH;
        V.rline(svg, L, T + PH, L + PW, T + PH, V.C.ink, 1.4, r); V.rline(svg, L, T, L, T + PH, V.C.ink, 1.4, r);
        V.text(svg, L + PW / 2, H - 14, 'portfolio standard deviation (risk) →', { size: 12, color: '#64748b' });
        V.text(svg, L + 8, T + 4, 'return ↑', { size: 12, color: '#64748b', anchor: 'start' });
        for (let i = 0; i <= 4; i++) { const sv = xmax * i / 4; V.text(svg, X(sv), T + PH + 13, V.fmt(sv, 0) + '%', { size: 10, color: '#94a3b8' }); }
        for (let i = 0; i <= 2; i++) { const rv = ymin + (ymax - ymin) * i / 2; V.text(svg, L - 6, Y(rv), V.fmt(rv, 1) + '%', { size: 10, color: '#94a3b8', anchor: 'end' }); }
        // rho = +1 straight line
        svg.append(V.s('path', { d: `M${X(P.sB)} ${Y(P.rB)} L${X(P.sA)} ${Y(P.rA)}`, stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '7 6', fill: 'none' }));
        let d = '';
        for (let w = 0; w <= 100; w++) { const q = port(w, P.rho); d += (w ? 'L' : 'M') + X(q.s) + ' ' + Y(q.r); }
        svg.append(V.s('path', { d, stroke: V.C.slate, 'stroke-width': 3.2, fill: 'none', 'stroke-linecap': 'round' }));
        [[P.sA, P.rA, P.a], [P.sB, P.rB, P.b]].forEach(([s, rr, lab]) => {
            svg.append(V.s('circle', { cx: X(s), cy: Y(rr), r: 6, fill: '#fff', stroke: V.C.ink, 'stroke-width': 2 }));
            const right = s > xmax * 0.7;
            V.text(svg, X(s) + (right ? -12 : 12), Y(rr) + (right ? -14 : 2), '100% ' + lab, { size: 12, anchor: right ? 'end' : 'start', weight: 700 });
        });
        // minimum risk mix
        let best = 0, bs = 1e9; for (let w = 0; w <= 100; w++) { const q = port(w, P.rho); if (q.s < bs) { bs = q.s; best = w; } }
        const mq = port(best, P.rho);
        svg.append(V.s('circle', { cx: X(mq.s), cy: Y(mq.r), r: 4, fill: V.C.amber }));
        const q = port(P.w, P.rho);
        svg.append(V.s('circle', { cx: X(q.s), cy: Y(q.r), r: 9, fill: V.C.slate, stroke: '#fff', 'stroke-width': 2 }));
        V.text(svg, X(q.s) - 14, Y(q.r) - 12, 'your mix', { size: 12, color: V.C.slate, anchor: 'end', weight: 700 });
        V.text(svg, L + PW - 4, T + PH - 12, 'dashed: ρ = +1 (no diversification)', { size: 11, color: '#94a3b8', anchor: 'end' });
        const a = P.w / 100, avg = a * P.sA + (1 - a) * P.sB;
        read.innerHTML = `Return = ${V.fmt(a, 2)}x${P.rA}% + ${V.fmt(1 - a, 2)}x${P.rB}% = <b>${V.fmt(q.r, 1)}%</b> (a weighted average). ` +
            `Risk: σ<sub>p</sub>² = w<sub>A</sub>²σ<sub>A</sub>² + w<sub>B</sub>²σ<sub>B</sub>² + 2w<sub>A</sub>w<sub>B</sub>σ<sub>A</sub>σ<sub>B</sub>ρ = ${V.fmt(q.v, 4)}, so σ<sub>p</sub> = <b>${V.fmt(q.s, 1)}%</b>, ` +
            `against a weighted-average SD of ${V.fmt(avg, 1)}%: diversification removes <b>${V.fmt(avg - q.s, 1)} points</b>. ` +
            (P.rho >= 0.99 ? 'At ρ = +1 the portfolio merely averages the risks.' : P.rho <= -0.99 && mq.s < 0.05 ? `At ρ = -1 a ${best}/${100 - best} mix removes all variation (the slide's X and Y).` : `Lowest-risk mix here: about ${best}/${100 - best} (amber dot, σ ≈ ${V.fmt(mq.s, 1)}%).`) +
            (k === 'wmt' && P.w === 80 && Math.abs(P.rho + 0.35) < 0.01 ? ' Matches the slide: 80/20 gives about 14.9%, below Walmart\'s own 18.6%.' : '') +
            ' Correlations estimated from past data can rise in a common crisis.';
    }
    draw();
};

ML_VIS.t11_sml = function (root) {
    let rf = 2, rm = 8, beta = 1.2;
    // Illustrative assets with an analyst's own expected return (not from the slides).
    const ASSETS = [['P', 0.4, 7], ['Q', 1.6, 9.5], ['R', 0.7, 6.2]];
    const W = 600, H = 290, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    root.append(V.h('div', { class: 'vis-row' },
        V.slider('Risk-free rate', 0, 6, 0.5, rf, v => { rf = v; draw(); }, v => V.fmt(v, 1) + '%'),
        V.slider('Expected market return', 4, 12, 0.5, rm, v => { rm = v; draw(); }, v => V.fmt(v, 1) + '%'),
        V.slider('Beta', -0.5, 2.5, 0.1, beta, v => { beta = v; draw(); }, v => V.fmt(v, 1))), svg, read);
    function draw() {
        V.clear(svg); const r = V.rng(6);
        const L = 56, T = 14, PW = 500, PH = 230;
        const X = b => L + (b + 0.5) / 3 * PW, Y = v => T + PH - (v + 2) / 26 * PH;
        V.rline(svg, L, Y(0), L + PW, Y(0), '#94a3b8', 1.1, r);
        V.rline(svg, L, T, L, T + PH, V.C.ink, 1.4, r);
        V.rline(svg, X(0), T + 6, X(0), T + PH, '#cbd5e1', 1, r, { 'stroke-dasharray': '4 4' });
        [-0.5, 0, 0.5, 1, 1.5, 2, 2.5].forEach(b => V.text(svg, X(b), T + PH + 14, V.fmt(b, 1), { size: 10, color: '#94a3b8' }));
        [0, 5, 10, 15, 20].forEach(v => V.text(svg, L - 6, Y(v), v + '%', { size: 10, color: '#94a3b8', anchor: 'end' }));
        V.text(svg, L + PW / 2, H - 6, 'beta (systematic risk) →', { size: 12, color: '#64748b' });
        const req = b => rf + b * (rm - rf);
        V.rline(svg, X(-0.5), Y(req(-0.5)), X(2.5), Y(req(2.5)), V.C.slate, 3, r);
        V.text(svg, X(2.45), Y(req(2.45)) - 14, 'SML', { size: 14, color: V.C.slate, weight: 700, anchor: 'end' });
        svg.append(V.s('circle', { cx: X(0), cy: Y(rf), r: 5, fill: V.C.amber })); V.text(svg, X(0) + 8, Y(rf) + 14, 'Rf', { size: 12, color: V.C.amber, anchor: 'start', weight: 700 });
        svg.append(V.s('circle', { cx: X(1), cy: Y(rm), r: 5, fill: V.C.indigo })); V.text(svg, X(1) + 8, Y(rm) + 14, 'market (β = 1)', { size: 12, color: V.C.indigo, anchor: 'start' });
        const notes = [];
        ASSETS.forEach(([n, b, e]) => {
            const gap = e - req(b), c = gap > 0.05 ? V.C.green : gap < -0.05 ? V.C.red : V.C.slate;
            V.rline(svg, X(b), Y(e), X(b), Y(req(b)), c, 1.2, r, { 'stroke-dasharray': '3 3' });
            svg.append(V.s('rect', { x: X(b) - 6, y: Y(e) - 6, width: 12, height: 12, fill: c }));
            V.text(svg, X(b) + 10, Y(e) - 8, n, { size: 13, color: c, anchor: 'start', weight: 700 });
            notes.push(`${n} (β ${b}, analyst ${e}%): ` + (Math.abs(gap) <= 0.05 ? 'on the line' : `${gap > 0 ? 'above' : 'below'} the line by ${V.fmt(Math.abs(gap), 1)} pp`));
        });
        const q = req(beta);
        svg.append(V.s('circle', { cx: X(beta), cy: Y(q), r: 9, fill: V.C.slate, stroke: '#fff', 'stroke-width': 2 }));
        read.innerHTML = `Required return = R<sub>f</sub> + β(E(R<sub>m</sub>) - R<sub>f</sub>) = ${V.fmt(rf, 1)}% + ${V.fmt(beta, 1)}x(${V.fmt(rm, 1)}% - ${V.fmt(rf, 1)}%) = <b>${V.fmt(q, 2)}%</b>. ` +
            `The slope is the market premium, <b>${V.fmt(rm - rf, 1)} points</b>, not ${V.fmt(rm, 1)}%. ` +
            (Math.abs(beta - 1.2) < 0.01 && rf === 2 && rm === 8 ? 'This is the slide\'s Bank of America example: 9.2%. ' : '') +
            `Squares are illustrative analyst estimates: ${notes.join('; ')}. Above the line looks cheap and below looks expensive, but only if the estimates, the market proxy and the CAPM assumptions hold; it invites investigation, not a verdict.`;
    }
    draw();
};

ML_VIS.t11_apt_calc = function (root) {
    const PRE = {
        slide: { label: 'Slide: Stock A', rf: 3, f: [[0.8, 4], [1.5, 2], [-0.6, 1], [0, 1]] },
        notes: { label: 'Notes: portfolio case', rf: 2, f: [[0.8, 4], [1.5, 2], [-0.6, 1], [0, 1]] },
        oil: { label: 'Add an oil-price factor', rf: 3, f: [[0.8, 4], [1.5, 2], [-0.6, 1], [0.5, 1.5]] },
    };
    const NAMES = ['GDP growth', 'Inflation', 'Interest rates', 'Oil prices'];
    let P = JSON.parse(JSON.stringify(PRE.slide));
    const W = 600, H = 260, svg = V.svg(W, H), read = V.h('p', { class: 'vis-readout' });
    const rows = V.h('div', {});
    const rfS = V.slider('Risk-free rate', 0, 6, 0.5, P.rf, v => { P.rf = v; draw(); }, v => V.fmt(v, 1) + '%');
    function buildRows() {
        V.clear(rows);
        P.f.forEach((fp, i) => rows.append(V.h('div', { class: 'vis-row' }, V.h('b', {}, NAMES[i]),
            V.slider('beta', -1, 2, 0.1, fp[0], v => { P.f[i][0] = v; draw(); }, v => V.fmt(v, 1)),
            V.slider('premium', 0, 6, 0.5, fp[1], v => { P.f[i][1] = v; draw(); }, v => V.fmt(v, 1) + '%'))));
    }
    root.append(V.seg(Object.entries(PRE).map(([k, v]) => [k, v.label]), 'slide', k => {
        P = JSON.parse(JSON.stringify(PRE[k])); rfS.input.value = P.rf; rfS.querySelector('output').textContent = V.fmt(P.rf, 1) + '%'; buildRows(); draw();
    }), V.h('div', { class: 'vis-row' }, rfS), rows, svg, read);
    buildRows();
    function draw() {
        V.clear(svg); const r = V.rng(8);
        const steps = [['Rf', P.rf]].concat(P.f.map((fp, i) => [NAMES[i], fp[0] * fp[1]]));
        const total = steps.reduce((s, x) => s + x[1], 0);
        const B = 220, SC = 14, Y = v => B - v * SC, bw = 70, gap = 24;
        V.rline(svg, 20, B, W - 20, B, '#94a3b8', 1.2, r);
        let run = 0;
        steps.forEach(([n, v], i) => {
            const x = 30 + i * (bw + gap), y1 = Y(run), y2 = Y(run + v), c = i === 0 ? V.C.amber : v >= 0 ? V.C.green : V.C.red;
            V.rrect(svg, x, Math.min(y1, y2), bw, Math.max(Math.abs(y2 - y1), 2), c, i === 0 ? V.C.amberS : v >= 0 ? V.C.greenS : '#fee2e2', r, 1.3);
            V.text(svg, x + bw / 2, Math.min(y1, y2) - 10, (i && v > 0 ? '+' : '') + V.fmt(v, 2) + '%', { size: 12, weight: 700, color: c });
            V.text(svg, x + bw / 2, B + 14, n, { size: 11, color: '#475569' });
            if (i) V.text(svg, x + bw / 2, B + 28, V.fmt(P.f[i - 1][0], 1) + ' x ' + V.fmt(P.f[i - 1][1], 1) + '%', { size: 10, color: '#94a3b8' });
            run += v;
        });
        const x = 30 + steps.length * (bw + gap);
        V.rrect(svg, x, Y(total), bw, Math.max(total * SC, 2), V.C.slate, V.C.slateS, r, 1.8);
        V.text(svg, x + bw / 2, Y(total) - 10, V.fmt(total, 2) + '%', { size: 14, weight: 800, color: V.C.slate });
        V.text(svg, x + bw / 2, B + 14, 'E(R)', { size: 12, weight: 700, color: V.C.slate });
        const neg = P.f.filter(fp => fp[0] * fp[1] < 0).length;
        read.innerHTML = `E(R) = ${V.fmt(P.rf, 1)}% ` + P.f.map(fp => `${fp[0] * fp[1] < 0 ? '-' : '+'} ${V.fmt(Math.abs(fp[0]), 1)}x${V.fmt(fp[1], 1)}%`).join(' ') + ` = <b>${V.fmt(total, 2)}%</b>. ` +
            (neg ? 'A negative beta on a positive premium <b>lowers</b> the required return; keep the sign. ' : '') +
            'Each premium is the reward per unit of that factor, not the growth or inflation rate itself. APT does not say which factors to use: change the set and the answer changes, which is its main weakness. The result is a model-required return, not a promised gain.';
    }
    draw();
};
