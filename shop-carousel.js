/* ════════════════════════════════════════════
   SHOP 3D CAROUSEL v2 — Цахим номын сан
   • Номууд чирэх / шудрах / дугуй эргүүлэх замаар тасралтгүй эргэнэ
   • Ном дээр дарахад ном нээгдэж, хуудас нь эргэнэ
   index.html-д script.js-ийн ДАРАА холбоно.
════════════════════════════════════════════ */
(function () {
  if (window.__shop3d) return;
  window.__shop3d = true;

  const AUTOPLAY_MS = 4500;   // автоматаар эргэх хугацаа (0 = унтраах)

  /* ───────────── CSS ───────────── */
  const css = `
  #toast{z-index:9500!important}
  .s3d{position:relative;user-select:none;-webkit-user-select:none}
  .s3d-stage{position:relative;height:clamp(330px,56vw,450px);perspective:1300px;overflow:hidden;touch-action:pan-y;cursor:grab;outline:none;border-radius:28px;
    background:radial-gradient(ellipse at 50% 100%,rgba(217,119,6,.16),transparent 65%),linear-gradient(180deg,#f5f0e8,#ece4d6)}
  .s3d-stage.drag{cursor:grabbing}
  .s3d-stage:focus-visible{box-shadow:0 0 0 3px var(--amber)}
  .s3d-stage::after{content:'';position:absolute;left:50%;bottom:46px;width:min(62%,440px);height:26px;transform:translateX(-50%);
    background:radial-gradient(ellipse,rgba(0,0,0,.26),transparent 70%);filter:blur(6px);z-index:0;pointer-events:none}

  /* Номын хавтас */
  .s3d-card{position:absolute;left:50%;top:45%;width:clamp(170px,27vw,240px);aspect-ratio:3/4;border-radius:4px 14px 14px 4px;overflow:hidden;cursor:pointer;
    background:var(--c2);display:flex;flex-direction:column;box-shadow:0 18px 40px rgba(0,0,0,.28);will-change:transform;backface-visibility:hidden}
  .s3d-card.is-active{box-shadow:0 28px 55px rgba(0,0,0,.35),0 0 0 3px rgba(255,255,255,.75)}
  .s3d-card::before{content:'';position:absolute;inset:0;z-index:3;pointer-events:none;
    background:linear-gradient(135deg,rgba(255,255,255,.30),rgba(255,255,255,0) 38%,rgba(0,0,0,.10))}

  /* Номын нуруу ба нугас */
  .s3d-spine{position:absolute;left:0;top:0;bottom:0;width:11%;z-index:2;
    background:linear-gradient(90deg,rgba(0,0,0,.40) 0%,rgba(255,255,255,.28) 14%,var(--c1) 34%,var(--c1) 74%,rgba(0,0,0,.30) 100%);
    box-shadow:inset -2px 0 0 rgba(0,0,0,.25)}
  .s3d-spine::before{content:'';position:absolute;inset:0;
    background:linear-gradient(180deg,transparent 7%,rgba(255,232,170,.9) 7% 8.6%,transparent 8.6% 91.4%,rgba(255,232,170,.9) 91.4% 93%,transparent 93%)}
  .s3d-spine::after{content:'';position:absolute;top:0;bottom:0;right:-7px;width:7px;background:linear-gradient(90deg,rgba(0,0,0,.34),rgba(0,0,0,0))}

  .s3d-img{flex:1;margin-left:11%;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:52px;background:rgba(255,255,255,.35)}
  .s3d-img img{object-fit:cover!important;object-position:top center!important}
  .s3d-badge{position:absolute;top:10px;right:10px;background:rgba(255,255,255,.94);color:var(--dark);padding:3px 10px;border-radius:99px;font-size:9px;font-weight:800}
  .s3d-badge.free{background:#d1fae5;color:#065f46}
  .s3d-t{margin-left:11%;padding:10px 12px 12px;font-family:'Baloo 2',cursive;font-weight:800;font-size:14px;line-height:1.25;color:#1c1917;
    display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:3.1em}

  .s3d-hint{position:absolute;top:14px;left:50%;transform:translateX(-50%);z-index:200;font-size:11px;font-weight:700;color:var(--mid);
    background:rgba(255,255,255,.75);padding:5px 14px;border-radius:99px;transition:opacity .5s;pointer-events:none;white-space:nowrap}
  .s3d-hint.off{opacity:0}
  .s3d-bar{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);z-index:200;display:flex;align-items:center;gap:10px;
    background:rgba(255,255,255,.75);backdrop-filter:blur(6px);padding:6px 14px;border-radius:99px}
  .s3d-scrub{width:clamp(110px,28vw,220px);accent-color:var(--amber);cursor:pointer}
  .s3d-count{font-size:11px;font-weight:800;color:var(--dark);letter-spacing:.05em;min-width:40px;text-align:center}

  .s3d-info{margin:18px auto 0;max-width:560px;background:#fff;border:1px solid var(--border);border-radius:22px;padding:20px 22px;text-align:center;box-shadow:var(--shadow);animation:fadeIn .35s ease}
  .s3d-info h3{font-size:19px;font-weight:800;margin-bottom:6px}
  .s3d-info p{font-size:12px;color:var(--mid);line-height:1.7;margin-bottom:14px}
  .s3d-row{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}
  .s3d-price{font-family:'Baloo 2',cursive;font-size:22px;font-weight:800;color:var(--amber);margin-right:6px}
  .s3d-price.free{color:var(--green)}
  .s3d-info .btn-p,.s3d-info .btn-g{text-decoration:none;display:inline-block}
  @media(max-width:768px){.s3d-stage{border-radius:20px}.s3d-info{padding:16px}}

  /* ───── Хуудас эргэдэг ном (reader) ───── */
  .fbov{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
    background:radial-gradient(ellipse at 50% 40%,rgba(70,56,46,.94),rgba(14,11,9,.98));animation:fadeIn .3s ease}
  .fbx{position:absolute;top:14px;right:14px;width:42px;height:42px;border-radius:50%;border:none;background:rgba(255,255,255,.16);color:#fff;font-size:18px;cursor:pointer}
  .fbx:hover{background:rgba(255,255,255,.3)}
  .fbhead{color:#fff;font-family:'Baloo 2',cursive;font-weight:800;font-size:18px;text-align:center;padding:0 60px;max-width:95vw}
  .fbwrap{position:relative;width:100%;touch-action:pan-y;cursor:pointer}
  .fbscale{position:absolute;left:50%;top:50%;width:600px;height:420px;margin:-210px 0 0 -300px}
  .fbshadow{position:absolute;left:8%;right:8%;bottom:-22px;height:26px;background:radial-gradient(ellipse,rgba(0,0,0,.55),transparent 70%);filter:blur(8px)}
  .fb{position:absolute;inset:0;perspective:2200px;transition:transform .8s cubic-bezier(.45,.05,.25,1)}
  .fbbase{position:absolute;left:50%;top:0;width:300px;height:420px;background:var(--bc);border-radius:3px 12px 12px 3px;box-shadow:0 20px 50px rgba(0,0,0,.5)}
  .sh{position:absolute;left:50%;top:0;width:300px;height:420px;transform-origin:left center;transform-style:preserve-3d;transition:transform .95s cubic-bezier(.45,.05,.25,1)}
  .sh.flipped{transform:rotateY(-180deg)}
  .face{position:absolute;inset:0;background:#fffdf8;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
  .face img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;-webkit-user-drag:none}
  .fr{border-radius:3px 12px 12px 3px}
  .bk{transform:rotateY(180deg);border-radius:12px 3px 3px 12px}
  .fr::after{content:'';position:absolute;left:0;top:0;bottom:0;width:9%;background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(0,0,0,0));pointer-events:none}
  .bk::after{content:'';position:absolute;right:0;top:0;bottom:0;width:9%;background:linear-gradient(270deg,rgba(0,0,0,.28),rgba(0,0,0,0));pointer-events:none}
  .fr.cover img{object-fit:cover}
  .fr.cover::before{content:'';position:absolute;left:0;top:0;bottom:0;width:8%;z-index:2;
    background:linear-gradient(90deg,rgba(0,0,0,.4),rgba(255,255,255,.22) 18%,var(--bc) 40%,var(--bc) 78%,rgba(0,0,0,.3));box-shadow:inset -2px 0 0 rgba(0,0,0,.25)}
  .fr.cover::after{left:8%;width:6%}
  .fbbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;color:#fff;font-size:12px;font-weight:700;padding:0 14px}
  .fbpg{background:rgba(255,255,255,.14);padding:6px 16px;border-radius:99px;min-width:110px;text-align:center}
  .fbbar .btn-p,.fbbar .btn-g{text-decoration:none;display:inline-block}
  .fbbar .btn-g{color:#fff;border-color:rgba(255,255,255,.6)}
  .fbtip{color:rgba(255,255,255,.55);font-size:11px;text-align:center;padding:0 14px}
  @media(prefers-reduced-motion:reduce){.sh,.fb{transition-duration:.01s}}
  `;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ───────────── Туслах ───────────── */
  const PAL = [['#d97706','#fde68a'],['#059669','#a7f3d0'],['#7c3aed','#ddd6fe'],['#2563eb','#bfdbfe'],['#dc2626','#fecaca'],['#0f766e','#99f6e4']];
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgNames = p => (p.img || '').split(',').map(s => s.trim()).filter(Boolean);
  const imgUrl = n => encodeURIComponent(n).replace(/%2F/gi, '/');

  const S = { items: [], pos: 0, target: 0, idx: -1, step: 200, raf: null, timer: null, drag: null, moved: false, reader: false, snapT: null };

  /* ───────────── Эргэлддэг тавиур ───────────── */
  function layout() {
    const stage = document.querySelector('#shopGrid .s3d-stage');
    if (!stage) return;
    const W = stage.clientWidth;
    if (!W) return;
    const cards = stage.querySelectorAll('.s3d-card'), n = cards.length;
    const step = S.step = Math.max(80, Math.min(W * 0.27, 250));
    const maxVis = W < 520 ? 1 : 2;
    cards.forEach((el, i) => {
      const off = mod(i - S.pos + n / 2, n) - n / 2;
      const a = Math.abs(off), sign = Math.sign(off);
      const x = off * step + sign * Math.min(a, 1) * W * 0.05;
      const z = -Math.min(a, maxVis + 1) * 170;
      const ry = Math.max(-50, Math.min(50, -off * 34));
      const vis = Math.max(0, Math.min(1, maxVis + 0.6 - a));
      el.style.transform = `translate(-50%,-50%) translateX(${x}px) translateZ(${z}px) rotateY(${ry}deg)`;
      el.style.zIndex = Math.round(100 - a * 10);
      el.style.opacity = vis;
      el.style.pointerEvents = vis > 0.2 ? 'auto' : 'none';
      el.style.filter = a > 0.01 ? `brightness(${Math.max(.6, 1 - a * 0.14)}) saturate(${Math.max(.7, 1 - a * 0.1)})` : 'none';
      el.classList.toggle('is-active', a < 0.5);
    });
    const idx = mod(Math.round(S.pos), n);
    if (idx !== S.idx) { S.idx = idx; updateInfo(); }
  }

  function tick() {
    S.raf = null;
    const d = S.target - S.pos;
    if (Math.abs(d) < 0.0008) S.pos = S.target; else S.pos += d * (S.drag ? 0.38 : 0.12);
    layout();
    if (S.drag || Math.abs(S.target - S.pos) > 0.0008) S.raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!S.raf) S.raf = requestAnimationFrame(tick); };

  function updateInfo() {
    const n = S.items.length, p = S.items[S.idx];
    const cnt = document.getElementById('s3dCount'); if (cnt) cnt.textContent = `${S.idx + 1} / ${n}`;
    const sc = document.getElementById('s3dScrub'); if (sc) sc.value = S.idx;
    const box = document.getElementById('s3dInfo'); if (!box || !p) return;
    const free = isFreeP(p), dl = driveDownloadUrl(p.link);
    const openBtn = imgNames(p).length >= 2 ? `<button class="btn-p" onclick="shop3dOpen(${p.id})">📖 Номыг нээж үзэх</button>` : '';
    const actions = free
      ? openBtn + (dl ? `<a class="btn-g" href="${dl}" target="_blank" rel="noopener" download>⬇ Татаж авах</a>` : '')
      : openBtn + `<button class="btn-g" onclick="addToCart(${p.id})">🛒 Сагсанд нэмэх</button>`;
    box.innerHTML = `
      <h3>${escH(p.title)}</h3>
      ${p.desc ? `<p>${escH(p.desc)}</p>` : ''}
      <div class="s3d-row"><span class="s3d-price${free ? ' free' : ''}">${free ? '🆓 ҮНЭГҮЙ' : p.price.toLocaleString() + '₮'}</span>${actions}</div>`;
    box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  }

  /* Автоматаар эргэх */
  function stopAuto() { clearInterval(S.timer); S.timer = null; }
  function startAuto() {
    stopAuto();
    if (!AUTOPLAY_MS || reduceMotion || S.items.length < 3) return;
    S.timer = setInterval(() => {
      const sec = document.getElementById('shopSection');
      if (document.hidden || S.drag || S.reader || !sec || !sec.classList.contains('active')) return;
      S.target = Math.round(S.target) + 1; kick();
    }, AUTOPLAY_MS);
  }

  /* ───────────── Хуудас эргэдэг ном ───────────── */
  function openBook(p) {
    if (!p) return;
    const names = imgNames(p);
    if (names.length < 2) { showToast('Жишээ хуудас байхгүй', 'error'); return; }
    const urls = names.map(imgUrl);
    const n = Math.ceil(urls.length / 2);
    const bc = PAL[hash(p.title) % PAL.length][0];
    const free = isFreeP(p), dl = driveDownloadUrl(p.link);

    const sheets = Array.from({ length: n }, (_, k) => {
      const f = urls[2 * k], b = urls[2 * k + 1];
      return `<div class="sh" style="z-index:${n - k}">
        <div class="face fr${k === 0 ? ' cover' : ''}"><img src="${f}" alt="" draggable="false"></div>
        <div class="face bk">${b ? `<img src="${b}" alt="" draggable="false">` : ''}</div></div>`;
    }).join('');

    const ov = document.createElement('div');
    ov.className = 'fbov';
    ov.innerHTML = `
      <button class="fbx" aria-label="Хаах">✕</button>
      <div class="fbhead">${escH(p.title)}</div>
      <div class="fbwrap"><div class="fbscale"><div class="fbshadow"></div>
        <div class="fb" style="--bc:${bc};transform:translateX(-150px)"><div class="fbbase"></div>${sheets}</div></div></div>
      <div class="fbbar"><span class="fbpg">Хавтас</span>
        ${free ? (dl ? `<a class="btn-p" href="${dl}" target="_blank" rel="noopener" download>⬇ Татаж авах</a>` : '') : `<button class="btn-p" id="fbCart">🛒 Сагсанд нэмэх</button>`}</div>
      <div class="fbtip">Хуудас дээр дарж эсвэл чирж эргүүлнэ · ← → товч</div>`;
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    S.reader = true;

    const wrap = ov.querySelector('.fbwrap'), scale = ov.querySelector('.fbscale'), fb = ov.querySelector('.fb');
    const sh = [...ov.querySelectorAll('.sh')], pg = ov.querySelector('.fbpg');
    let cur = 0, sx = null;

    function fit() {
      const k = Math.min(1.25, (innerWidth * 0.94) / 600, (innerHeight * 0.70) / 420);
      scale.style.transform = `scale(${k})`;
      wrap.style.height = Math.round(420 * k) + 'px';
    }
    function sync() {
      fb.style.transform = cur === 0 ? 'translateX(-150px)' : 'none';
      pg.textContent = cur === 0 ? 'Хавтас' : `Хуудас ${cur} / ${n}`;
    }
    function flip(dir) {
      if (dir > 0 && cur < n) {
        const k = cur, el = sh[k];
        el.style.zIndex = n + 10; el.classList.add('flipped'); cur++;
        setTimeout(() => { el.style.zIndex = k + 1; }, 480);
      } else if (dir < 0 && cur > 0) {
        cur--; const k = cur, el = sh[k];
        el.style.zIndex = n + 10; el.classList.remove('flipped');
        setTimeout(() => { el.style.zIndex = n - k; }, 480);
      } else return;
      sync();
    }
    function close() {
      ov.remove(); document.body.style.overflow = '';
      removeEventListener('keydown', onKey); removeEventListener('resize', fit);
      S.reader = false;
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') flip(1);
      else if (e.key === 'ArrowLeft') flip(-1);
    }

    wrap.addEventListener('pointerdown', e => { sx = e.clientX; });
    wrap.addEventListener('pointerup', e => {
      if (sx == null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { flip(dx < 0 ? 1 : -1); return; }
      const r = scale.getBoundingClientRect();
      flip(cur === 0 || e.clientX > r.left + r.width / 2 ? 1 : -1);
    });
    wrap.addEventListener('pointercancel', () => { sx = null; });
    ov.querySelector('.fbx').addEventListener('click', close);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    const cartBtn = ov.querySelector('#fbCart');
    if (cartBtn) cartBtn.addEventListener('click', () => addToCart(p.id));
    addEventListener('keydown', onKey);
    addEventListener('resize', fit);
    fit(); sync();
  }
  window.shop3dOpen = id => openBook(S.items.find(x => x.id === id));

  /* ───────────── renderProducts-ийг дэлгүүрт л солино ───────────── */
  const orig = window.renderProducts;
  window.renderProducts = function (prods, gridId) {
    if (gridId !== 'shopGrid') return orig(prods, gridId);
    const grid = document.getElementById('shopGrid'); if (!grid) return;
    stopAuto();
    if (!prods.length) { grid.className = 'prod-grid'; return orig(prods, gridId); }

    S.items = prods; S.pos = S.target = 0; S.idx = -1;
    const n = prods.length;
    grid.className = 's3d';
    grid.innerHTML = `
      <div class="s3d-stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Цахим номын сан">
        ${prods.map((p, i) => {
          const [c1, c2] = PAL[hash(p.title) % PAL.length], free = isFreeP(p);
          return `<div class="s3d-card" data-i="${i}" style="--c1:${c1};--c2:${c2}">
            <div class="s3d-spine"></div>
            <div class="s3d-img">${productImgHTML(p)}<span class="s3d-badge${free ? ' free' : ''}">${free ? '🎁 Үнэгүй' : escH(p.cat)}</span></div>
            <div class="s3d-t">${escH(p.title)}</div></div>`;
        }).join('')}
        <div class="s3d-hint" id="s3dHint">↔ Чирж эргүүлнэ · Ном дээр дарж нээнэ</div>
        ${n > 1 ? `<div class="s3d-bar"><input type="range" class="s3d-scrub" id="s3dScrub" min="0" max="${n - 1}" step="1" value="0" aria-label="Ном сонгох"><span class="s3d-count" id="s3dCount"></span></div>` : ''}
      </div>
      <div class="s3d-info" id="s3dInfo"></div>`;

    const stage = grid.querySelector('.s3d-stage');
    const hideHint = () => { const h = document.getElementById('s3dHint'); if (h) h.classList.add('off'); };

    // Карт дээр дарах: төвийн ном бол нээнэ, хажуугийнх бол төв рүү эргүүлнэ
    stage.querySelectorAll('.s3d-card').forEach(el => el.addEventListener('click', () => {
      if (S.moved) { S.moved = false; return; }
      const i = +el.dataset.i, off = Math.round(mod(i - S.pos + n / 2, n) - n / 2);
      if (off === 0) openBook(S.items[i]); else { S.target = Math.round(S.pos) + off; kick(); hideHint(); }
    }));

    // Чирэх: ном хуруу/хулганыг дагаж эргэж, суллахад инерцээр зогсоно
    stage.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('.s3d-bar')) return;
      S.drag = { x: e.clientX, t: S.target, lx: e.clientX, lt: performance.now(), v: 0 };
      S.moved = false; stopAuto(); stage.classList.add('drag');
    });
    addEventListener('pointermove', e => {
      if (!S.drag) return;
      const dx = e.clientX - S.drag.x;
      if (Math.abs(dx) > 6) { S.moved = true; hideHint(); }
      S.target = S.drag.t - dx / S.step;
      const now = performance.now(), dt = now - S.drag.lt;
      if (dt > 0) S.drag.v = (e.clientX - S.drag.lx) / dt;
      S.drag.lx = e.clientX; S.drag.lt = now; kick();
    });
    const release = () => {
      if (!S.drag) return;
      const v = S.drag.v; S.drag = null; stage.classList.remove('drag');
      if (S.moved) S.target = Math.round(S.target - Math.max(-3, Math.min(3, v * 220 / S.step)));
      else S.target = Math.round(S.target);
      kick(); startAuto();
    };
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);

    // Хөндлөн дугуй / trackpad
    stage.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
        e.preventDefault(); hideHint();
        S.target += e.deltaX / 260;
        clearTimeout(S.snapT); S.snapT = setTimeout(() => { S.target = Math.round(S.target); kick(); }, 140);
        kick();
      }
    }, { passive: false });

    stage.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { S.target = Math.round(S.target) - 1; kick(); }
      if (e.key === 'ArrowRight') { S.target = Math.round(S.target) + 1; kick(); }
      if (e.key === 'Enter') openBook(S.items[S.idx]);
    });
    stage.addEventListener('mouseenter', stopAuto);
    stage.addEventListener('mouseleave', startAuto);

    // Доорх гулгуураар сонгох
    const scrub = stage.querySelector('#s3dScrub');
    if (scrub) scrub.addEventListener('input', () => {
      const cur = Math.round(S.target);
      let d = +scrub.value - mod(cur, n);
      if (d > n / 2) d -= n; else if (d < -n / 2) d += n;
      S.target = cur + d; hideHint(); kick();
    });

    // Хуудас харагдах үед хэмжээг дахин тооцоолно
    if (window.ResizeObserver) new ResizeObserver(layout).observe(stage);
    layout(); kick(); startAuto();
  };

  window.addEventListener('resize', layout);

  // Бүтээгдэхүүн аль хэдийн ачаалагдсан бол шууд зурна
  if (typeof allProducts !== 'undefined' && allProducts.length) {
    const active = document.querySelector('.flt-btn.active');
    const label = active ? active.textContent.trim() : 'Бүгд';
    window.renderProducts(label === 'Бүгд' ? allProducts : allProducts.filter(p => p.cat === label), 'shopGrid');
  }
})();
