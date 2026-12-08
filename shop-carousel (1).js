/* ════════════════════════════════════════════
   SHOP 3D CAROUSEL — Цахим дэлгүүрийн эргэлддэг загвар
   main.js-ийн ДАРАА холбоно. main.js-д ямар ч өөрчлөлт хэрэггүй.
════════════════════════════════════════════ */
(function () {
  if (window.__shop3d) return;
  window.__shop3d = true;

  /* ── CSS ── */
  const css = `
  .s3d{position:relative;user-select:none;-webkit-user-select:none}
  .s3d-stage{position:relative;height:clamp(320px,56vw,440px);perspective:1300px;overflow:hidden;touch-action:pan-y;cursor:grab;outline:none;border-radius:28px;
    background:radial-gradient(ellipse at 50% 100%,rgba(217,119,6,.16),transparent 65%),linear-gradient(180deg,#f5f0e8,#ece4d6)}
  .s3d-stage:active{cursor:grabbing}
  .s3d-stage:focus-visible{box-shadow:0 0 0 3px var(--amber)}
  .s3d-card{position:absolute;left:50%;top:46%;width:clamp(170px,27vw,240px);aspect-ratio:3/4;border-radius:6px 18px 18px 6px;overflow:hidden;cursor:pointer;
    background:var(--c2);display:flex;flex-direction:column;
    box-shadow:0 18px 40px rgba(0,0,0,.28),inset -3px 0 0 rgba(0,0,0,.06);
    transition:transform .7s cubic-bezier(.22,.8,.26,1),opacity .45s ease,filter .5s ease;will-change:transform;backface-visibility:hidden}
  .s3d-card.is-active{box-shadow:0 28px 55px rgba(0,0,0,.35),0 0 0 3px rgba(255,255,255,.75),inset -3px 0 0 rgba(0,0,0,.06)}
  .s3d-img img{object-fit:cover!important;object-position:top center!important}
  .s3d-stage::after{content:'';position:absolute;left:50%;bottom:40px;width:min(62%,440px);height:26px;transform:translateX(-50%);
    background:radial-gradient(ellipse,rgba(0,0,0,.26),transparent 70%);filter:blur(6px);z-index:0;pointer-events:none}
  .s3d-spine{position:absolute;left:0;top:0;bottom:0;width:12%;background:var(--c1);box-shadow:inset -4px 0 8px rgba(0,0,0,.18);z-index:2}
  .s3d-img{flex:1;margin-left:12%;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:52px;background:rgba(255,255,255,.35)}
  .s3d-badge{position:absolute;top:10px;right:10px;background:rgba(255,255,255,.94);color:var(--dark);padding:3px 10px;border-radius:99px;font-size:9px;font-weight:800}
  .s3d-badge.free{background:#d1fae5;color:#065f46}
  .s3d-t{margin-left:12%;padding:10px 12px 12px;font-family:'Baloo 2',cursive;font-weight:800;font-size:14px;line-height:1.25;color:#1c1917;
    display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:3.1em}
  .s3d-nav{position:absolute;top:46%;transform:translateY(-50%);z-index:200;width:44px;height:44px;border-radius:50%;border:none;cursor:pointer;
    background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.18);font-size:20px;font-weight:800;color:var(--dark);transition:all .15s}
  .s3d-nav:hover{background:var(--amber);color:#fff;transform:translateY(-50%) scale(1.08)}
  .s3d-nav.prev{left:12px}.s3d-nav.next{right:12px}
  .s3d-count{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);z-index:200;background:rgba(28,25,23,.78);color:#fff;
    font-size:11px;font-weight:800;padding:4px 14px;border-radius:99px;letter-spacing:.06em}
  .s3d-info{margin:18px auto 0;max-width:560px;background:#fff;border:1px solid var(--border);border-radius:22px;padding:20px 22px;text-align:center;
    box-shadow:var(--shadow);animation:fadeIn .35s ease}
  .s3d-info h3{font-size:19px;font-weight:800;margin-bottom:6px}
  .s3d-info p{font-size:12px;color:var(--mid);line-height:1.7;margin-bottom:14px}
  .s3d-row{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}
  .s3d-price{font-family:'Baloo 2',cursive;font-size:22px;font-weight:800;color:var(--amber);margin-right:6px}
  .s3d-price.free{color:var(--green)}
  .s3d-info .btn-p,.s3d-info .btn-g{text-decoration:none;display:inline-block}
  @media(max-width:768px){
    .s3d-stage{border-radius:20px}
    .s3d-nav{width:38px;height:38px;font-size:17px}
    .s3d-nav.prev{left:6px}.s3d-nav.next{right:6px}
    .s3d-info{padding:16px}
  }
  @media(prefers-reduced-motion:reduce){.s3d-card{transition:none}}
  `;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ── State ── */
  const PAL = [['#d97706','#fde68a'],['#059669','#a7f3d0'],['#7c3aed','#ddd6fe'],['#2563eb','#bfdbfe'],['#dc2626','#fecaca'],['#0f766e','#99f6e4']];
  const S = { items: [], idx: 0, timer: null, moved: false, startX: null };
  const AUTOPLAY_MS = 4500;               // автоматаар эргэх хугацаа (0 = унтраах)
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

  /* ── Layout: карт бүрийг голоос хол байдлаар нь 3D-д байрлуулна ── */
  function layout() {
    const stage = document.querySelector('#shopGrid .s3d-stage');
    if (!stage) return;
    const cards = stage.querySelectorAll('.s3d-card');
    const n = cards.length, W = stage.clientWidth;
    const step = Math.max(80, Math.min(W * 0.27, 250));
    const maxVis = W < 520 ? 1 : 2;
    cards.forEach((el, i) => {
      let off = i - S.idx;
      if (n > 1) { if (off > n / 2) off -= n; else if (off < -n / 2) off += n; }
      const a = Math.abs(off), sign = Math.sign(off);
      const x = off * step + (a ? sign * W * 0.05 : 0);
      const z = -a * 170;
      const ry = Math.max(-50, Math.min(50, -off * 34));
      el.style.transform = `translate(-50%,-50%) translateX(${x}px) translateZ(${z}px) rotateY(${ry}deg)`;
      el.style.zIndex = 100 - a * 10;
      el.style.opacity = a > maxVis ? 0 : 1;
      el.style.pointerEvents = a > maxVis ? 'none' : 'auto';
      el.style.filter = a ? `brightness(${1 - a * 0.14}) saturate(${1 - a * 0.1})` : 'none';
      el.classList.toggle('is-active', a === 0);
    });
    const cnt = document.getElementById('s3dCount');
    if (cnt) cnt.textContent = `${S.idx + 1} / ${n}`;
  }

  function updateInfo() {
    const box = document.getElementById('s3dInfo');
    const p = S.items[S.idx];
    if (!box || !p) return;
    const free = isFreeP(p), dl = driveDownloadUrl(p.link);
    const actions = free
      ? (dl ? `<a class="btn-p" href="${dl}" target="_blank" rel="noopener" download>⬇ Татаж авах</a>` : '')
      : `<button class="btn-g" onclick="openPreview(allProducts.find(x=>x.id===${p.id}))">👁 Жишээ</button>
         <button class="btn-p" onclick="addToCart(${p.id})">🛒 Сагсанд нэмэх</button>`;
    box.innerHTML = `
      <h3>${escH(p.title)}</h3>
      ${p.desc ? `<p>${escH(p.desc)}</p>` : ''}
      <div class="s3d-row"><span class="s3d-price${free ? ' free' : ''}">${free ? '🆓 ҮНЭГҮЙ' : p.price.toLocaleString() + '₮'}</span>${actions}</div>`;
    box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  }

  function go(delta) {
    const n = S.items.length; if (!n) return;
    S.idx = (S.idx + delta + n) % n;
    layout(); updateInfo();
  }
  function focusIdx(i) { S.idx = i; layout(); updateInfo(); }

  /* ── Autoplay (дэлгүүрийн хуудас нээлттэй үед л, хулганаар дээр нь очиход зогсоно) ── */
  function stopAuto() { clearInterval(S.timer); S.timer = null; }
  function startAuto() {
    stopAuto();
    if (!AUTOPLAY_MS || reduceMotion || S.items.length < 3) return;
    S.timer = setInterval(() => {
      const sec = document.getElementById('shopSection');
      if (document.hidden || !sec || !sec.classList.contains('active')) return;
      go(1);
    }, AUTOPLAY_MS);
  }

  /* ── renderProducts-ийг дэлгүүрийн хэсэгт л солино (нүүр хуудасны grid хэвээр) ── */
  const orig = window.renderProducts;
  window.renderProducts = function (prods, gridId) {
    if (gridId !== 'shopGrid') return orig(prods, gridId);
    const grid = document.getElementById('shopGrid'); if (!grid) return;
    stopAuto();
    if (!prods.length) { grid.className = 'prod-grid'; return orig(prods, gridId); }

    S.items = prods; S.idx = Math.min(Math.floor(prods.length / 2), prods.length - 1);
    grid.className = 's3d';
    grid.innerHTML = `
      <div class="s3d-stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Дэлгүүрийн бүтээгдэхүүн">
        ${prods.map((p, i) => {
          const [c1, c2] = PAL[hash(p.title) % PAL.length], free = isFreeP(p);
          return `<div class="s3d-card" data-i="${i}" style="--c1:${c1};--c2:${c2}">
            <div class="s3d-spine"></div>
            <div class="s3d-img">${productImgHTML(p)}<span class="s3d-badge${free ? ' free' : ''}">${free ? '🎁 Үнэгүй' : escH(p.cat)}</span></div>
            <div class="s3d-t">${escH(p.title)}</div></div>`;
        }).join('')}
        <button class="s3d-nav prev" aria-label="Өмнөх">‹</button>
        <button class="s3d-nav next" aria-label="Дараах">›</button>
        <div class="s3d-count" id="s3dCount"></div>
      </div>
      <div class="s3d-info" id="s3dInfo"></div>`;

    const stage = grid.querySelector('.s3d-stage');
    stage.querySelector('.prev').addEventListener('click', e => { e.stopPropagation(); go(-1); });
    stage.querySelector('.next').addEventListener('click', e => { e.stopPropagation(); go(1); });

    // Карт дээр дарахад: хажуугийнх бол төвд ирнэ
    stage.querySelectorAll('.s3d-card').forEach(el => el.addEventListener('click', () => {
      if (S.moved) { S.moved = false; return; }
      const i = +el.dataset.i; if (i !== S.idx) focusIdx(i);
    }));

    // Чирэх / шудрах (мобайл болон хулгана)
    stage.addEventListener('pointerdown', e => { if (e.target.closest('.s3d-nav')) return; S.startX = e.clientX; S.moved = false; stopAuto(); });
    stage.addEventListener('pointermove', e => { if (S.startX != null && Math.abs(e.clientX - S.startX) > 8) S.moved = true; });
    const end = e => {
      if (S.startX == null) return;
      const dx = e.clientX - S.startX; S.startX = null;
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1); else if (!S.moved) S.moved = false;
      startAuto();
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', () => { S.startX = null; startAuto(); });
    stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
    stage.addEventListener('mouseenter', stopAuto);
    stage.addEventListener('mouseleave', startAuto);

    layout(); updateInfo(); startAuto();
  };

  window.addEventListener('resize', layout);

  // Бүтээгдэхүүн аль хэдийн ачаалагдсан байвал шууд дахин зурна
  if (window.allProducts && window.allProducts.length) {
    const active = document.querySelector('.flt-btn.active');
    const label = active ? active.textContent.trim() : 'Бүгд';
    const list = label === 'Бүгд' ? allProducts : allProducts.filter(p => p.cat === label);
    window.renderProducts(list, 'shopGrid');
  }
})();
