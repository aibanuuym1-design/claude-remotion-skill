(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let L = 0; // 0 = ru, 1 = kz
const t = k => (T[k] ? T[k][L] : k);
const fmt = n => n.toLocaleString('ru-RU').replace(/,/g, ' ');

const ICONS = {
  leaf:'<svg class="ico" viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="27" cy="27" r="26" opacity=".3"/><path d="M17 37c0-12 8-20 21-21-1 13-9 21-21 21zM17 37l12-12"/></svg>',
  heart:'<svg class="ico" viewBox="0 0 54 54" fill="none" stroke="#A4675F" stroke-width="1.4"><circle cx="27" cy="27" r="26" opacity=".3"/><path d="M27 38s-11-6.5-11-14a6 6 0 0 1 11-3.3A6 6 0 0 1 38 24c0 7.5-11 14-11 14z"/></svg>',
  moon:'<svg class="ico" viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="27" cy="27" r="26" opacity=".3"/><path d="M33 16a12 12 0 1 0 5 17 10 10 0 0 1-5-17z"/></svg>'
};
const PH_ICO = '<svg class="ph-ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="24" cy="17" r="8"/><path d="M9 42c0-9 7-15 15-15s15 6 15 15"/></svg>';

function render() {
  document.documentElement.lang = L ? 'kk' : 'ru';
  $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
  $$('.lang button').forEach(b => b.classList.toggle('on', (b.dataset.lang === 'kz') === !!L));

  $('#chiefTicks').innerHTML = CHIEF_TICKS.map(x => `<li>${x[L]}</li>`).join('');

  $('#teamGrid').innerHTML = TEAM.map((d, i) => `
    <article class="doc rv d${i + 1}">
      <div class="photo" data-photo="${d.photo}">${PH_ICO}<div class="ph-t">${L ? 'Маман суреті' : 'Фото специалиста'}</div><div class="ph-f">${d.photo}</div></div>
      <div class="doc-b">
        <span class="tag">${d.tag[L]}</span>
        <h4>${d.name[L]}</h4>
        <div class="exp">${d.role[L]}<br>${t('exp')}: <b>${d.years} ${t('years')}</b></div>
        <ul>${d.pts.map(p => `<li>${p[L]}</li>`).join('')}</ul>
      </div>
    </article>`).join('');

  $('#whyList').innerHTML = WHY.map((w, i) => `
    <div class="why-it rv d${i + 1}"><div class="n">0${i + 1}</div><div><h5>${w[0][L]}</h5><p>${w[1][L]}</p></div></div>`).join('');

  $('#chkGrid').innerHTML = CHECKUPS.map((c, i) => `
    <div class="chk ${c.hl ? 'hl' : ''} rv d${i + 1}">
      ${c.hl ? `<span class="pill">${t('popular')}</span>` : ''}
      ${ICONS[c.ico]}
      <h3>${c.name[L]}</h3>
      <div class="who">${c.who[L]}</div>
      <ul>${c.items.map(x => `<li>${x[L]}</li>`).join('')}</ul>
      <div class="price">
        <div><s>${fmt(c.old)} ${t('sum')}</s><b>${fmt(c.price)} ${t('sum')}</b></div>
        <a href="#book" class="btn" data-svc="${i}">${t('book')}</a>
      </div>
    </div>`).join('');

  $('#priceList').innerHTML = PRICES.map(p => `
    <div class="pr"><span>${p[0][L]}${p[1] ? `<small>${p[1][L]}</small>` : ''}</span><i></i><b>${p[3] ? (L ? '' : t('from')) : ''}${fmt(p[2])} ${t('sum')}${p[3] && L ? ' ' + t('from') : ''}</b></div>`).join('');

  $('#steps').innerHTML = STEPS.map((s, i) => `
    <div class="step rv d${i + 1}"><div class="c">${i + 1}</div><div><h5>${s[0][L]}</h5><p>${s[1][L]}</p></div></div>`).join('');

  $('#faqList').innerHTML = FAQ.map((q, i) => `
    <div class="qa rv ${i === 0 ? 'open' : ''}"><button type="button">${q[0][L]}<span class="pm"></span></button><div class="ans"><div><p>${q[1][L]}</p></div></div></div>`).join('');

  const svcOpts = [...CHECKUPS.map(c => 'Чек-ап: ' + c.name[L]), ...PRICES.map(p => p[0][L])];
  const sel = $('#fSvc'), prev = sel.selectedIndex;
  sel.innerHTML = svcOpts.map(o => `<option>${o}</option>`).join('');
  sel.selectedIndex = Math.max(prev, 0);
  const dsel = $('#fDoc'), dprev = dsel.selectedIndex;
  dsel.innerHTML = [t('anyDoc'), t('chiefName') + ' — ' + (L ? 'бас дәрігер' : 'главврач'), ...TEAM.map(d => d.name[L] + ' — ' + d.tag[L].toLowerCase())].map(o => `<option>${o}</option>`).join('');
  dsel.selectedIndex = Math.max(dprev, 0);

  $('#waBtn').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t('waHello'))}`;

  loadPhotos();
  observe();
}

// Фото: если файл есть в img/ — показываем его вместо заглушки
const photoCache = {};
function loadPhotos() {
  $$('[data-photo]').forEach(el => {
    const src = el.dataset.photo;
    const apply = ok => { if (ok) { el.style.backgroundImage = `url(${src})`; el.classList.add('has-img'); } };
    if (src in photoCache) return apply(photoCache[src]);
    const im = new Image();
    im.onload = () => { photoCache[src] = true; apply(true); };
    im.onerror = () => { photoCache[src] = false; };
    im.src = src;
  });
}

// Появление при прокрутке + счётчики
let io;
function observe() {
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll?.('[data-count]').forEach(count);
    if (e.target.matches('[data-count]')) count(e.target);
    io.unobserve(e.target);
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.rv, .flow, .cycle, .steps, .hero-meta, [data-count]').forEach(el => io.observe(el));
}
function count(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1800;
  const step = now => {
    const p = Math.min((now - t0) / dur, 1), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
    el.textContent = fmt(v) + (p === 1 ? suf : '');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Язык
function setLang(kz) {
  L = kz ? 1 : 0;
  try { localStorage.setItem('ayala-lang', L ? 'kz' : 'ru'); } catch (e) {}
  render();
  $$('[data-count]').forEach(el => { el.textContent = fmt(+el.dataset.count) + (el.dataset.suffix || ''); el.dataset.done = 1; });
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang === 'kz')));

// Делегированные клики
document.addEventListener('click', e => {
  const q = e.target.closest('.qa button');
  if (q) q.parentElement.classList.toggle('open');
  const tab = e.target.closest('[data-tab]');
  if (tab) {
    $$('[data-tab]').forEach(b => b.classList.toggle('on', b === tab));
    $$('.pane').forEach(p => p.classList.toggle('on', p.id === tab.dataset.tab));
    $$('#' + tab.dataset.tab + ' .rv').forEach(el => el.classList.add('in'));
  }
  const svc = e.target.closest('[data-svc]');
  if (svc) $('#fSvc').selectedIndex = +svc.dataset.svc;
  if (e.target.closest('.nav a')) $('#nav').classList.remove('open');
});
$('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));

// Форма → WhatsApp
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const lines = [t('waHello'), '', `${t('waName')}: ${f.get('name')}`, `${t('waPhone')}: ${f.get('phone')}`,
    `${t('waSvc')}: ${f.get('svc')}`, `${t('waDoc')}: ${f.get('doc')}`];
  if (f.get('msg')) lines.push(`${t('waMsg')}: ${f.get('msg')}`);
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
  const w = window.open(url, '_blank');
  if (!w) { const a = $('#waLink'); a.href = url; a.style.display = 'inline-flex'; }
});

// Шапка
const hdr = $('#hdr');
addEventListener('scroll', () => hdr.classList.toggle('scrolled', scrollY > 30), { passive: true });

// Лепестки на фоне (мягкие, редкие)
const cv = $('#petals'), cx = cv.getContext('2d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, petals = [];
const COLORS = ['#EAC3BA', '#DDA79D', '#F2D9D1', '#D3DECF'];
function size() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function mk(init) {
  return { x: Math.random() * W, y: init ? Math.random() * H : -20, s: 6 + Math.random() * 8,
    vy: .25 + Math.random() * .45, vx: -.2 + Math.random() * .4, a: Math.random() * 6.28, va: -.01 + Math.random() * .02,
    w: Math.random() * 6.28, c: COLORS[(Math.random() * COLORS.length) | 0], o: .35 + Math.random() * .35 };
}
function draw() {
  cx.clearRect(0, 0, W, H);
  for (const p of petals) {
    p.w += .015; p.y += p.vy; p.x += p.vx + Math.sin(p.w) * .35; p.a += p.va;
    if (p.y > H + 20) Object.assign(p, mk(false));
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.globalAlpha = p.o; cx.fillStyle = p.c;
    cx.beginPath(); cx.moveTo(0, -p.s);
    cx.bezierCurveTo(p.s * .8, -p.s * .5, p.s * .6, p.s * .6, 0, p.s);
    cx.bezierCurveTo(-p.s * .6, p.s * .6, -p.s * .8, -p.s * .5, 0, -p.s);
    cx.fill(); cx.restore();
  }
  requestAnimationFrame(draw);
}
if (!reduce) {
  size(); addEventListener('resize', size);
  petals = Array.from({ length: innerWidth < 700 ? 9 : 16 }, () => mk(true));
  draw();
}

// Старт
let saved = new URLSearchParams(location.search).get('lang');
try { saved = saved || localStorage.getItem('ayala-lang'); } catch (e) {}
L = saved === 'kz' ? 1 : 0;
render();
})();
