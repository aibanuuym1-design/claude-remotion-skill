{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let L = 0; // 0 = ru, 1 = kz
const t = k => (T[k] ? T[k][L] : '');
const fmt = n => n.toLocaleString('ru-RU').replace(/[\u00a0,]/g, ' ');
const PH = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="24" cy="17" r="8"/><path d="M9 42c0-9 7-15 15-15s15 6 15 15"/></svg>';
const AR = '<span class="ar">→</span>';
const mobile = matchMedia('(max-width:760px)');

/* ---------- буквы по одной ---------- */
function split(el) {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.append(' '); return; }
          const word = document.createElement('span');
          word.style.cssText = 'display:inline-block;white-space:nowrap';
          [...w].forEach(c => {
            const s = document.createElement('span');
            s.className = 'ch'; s.textContent = c;
            s.style.transitionDelay = (i++ * 28) + 'ms';
            word.append(s);
          });
          frag.append(word);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
}

/* ---------- огромные слова на всю ширину ---------- */
function fitAll() {
  $$('[data-fit]').forEach(el => {
    el.style.fontSize = '100px'; el.style.width = 'max-content';
    const sw = el.getBoundingClientRect().width || 1; el.style.width = '';
    const w = el.parentElement.clientWidth;
    const fs = Math.min(100 * w / sw * .995, innerHeight * (el.id === 'word' ? .5 : .42) / (.8 * 1.32));
    el.style.fontSize = fs + 'px';
    el.style.marginBottom = el.id === 'word' ? '' : (fs * .8 * .32 + 6) + 'px';
  });
}

/* ---------- отрисовка всех текстов ---------- */
function render() {
  document.documentElement.lang = L ? 'kk' : 'ru';
  $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
  $$('.lang button').forEach(b => b.classList.toggle('on', (b.dataset.lang === 'kz') === !!L));

  $('#ticks').innerHTML = CHIEF_TICKS.map(x => `<li>${x[L]}</li>`).join('');

  $('#docs').innerHTML = TEAM.map((d, i) => `
    <article class="doc rv" style="transition-delay:${i * .1}s">
      <div class="idx">0${i + 1} / 04</div>
      <div class="ph" data-photo="${d.photo}"><div class="sub">${PH}<span>${t('phDoc')}</span><small>${d.photo}</small></div></div>
      <div><div class="role">${d.role[L]}</div><h4>${d.name[L]}</h4></div>
      <div class="exp"><b>${d.years}</b><span>${t('expL')}</span></div>
      <ul>${d.pts.map(p => `<li>${p[L]}</li>`).join('')}</ul>
    </article>`).join('');

  $('#chks').innerHTML = CHECKUPS.map((c, i) => `
    <div class="chk ${c.hl ? 'hl' : i === 2 ? 'c3' : ''} rv" style="transition-delay:${i * .1}s">
      <div class="top"><span>0${i + 1}</span>${c.hl ? `<span class="tag">${t('popular')}</span>` : ''}</div>
      <h3>${c.name[L]}</h3>
      <div class="who">${c.who[L]}</div>
      <ul>${c.items.map(x => `<li>${x[L]}</li>`).join('')}</ul>
      <div class="foot">
        <div><s>${fmt(c.old)} ₸</s><div class="pr">${fmt(c.price)}<small> ₸</small></div></div>
        <a href="#visit" class="btn" data-svc="${i}">${t('book')}${AR}</a>
      </div>
    </div>`).join('');

  $('#tabs').innerHTML = [`<button class="on" data-cat="-1">${t('all')}</button>`,
    ...PRICES.map((c, i) => `<button data-cat="${i}">${c.cat[L]}</button>`)].join('');
  $('#msecs').innerHTML = PRICES.map((c, i) => `
    <div class="msec" data-sec="${i}">
      <div class="msec-h"><h3>${c.cat[L]}</h3><span>0${i + 1}</span></div>
      <div class="rows">${c.rows.map(r => `
        <div class="row"><div><div class="n">${r[0][L]}</div>${r[1] ? `<div class="d">${r[1][L]}</div>` : ''}</div>
        <div class="p">${r[3] && !L ? `<small>${t('from')}</small>` : ''}${fmt(r[2])} ₸${r[3] && L ? `<small>${t('from')}</small>` : ''}</div></div>`).join('')}
      </div>
    </div>`).join('');

  $('#steps').innerHTML = STEPS.map((s, i) => `<div class="step"><b>0${i + 1}</b><h5>${s[0][L]}</h5><p>${s[1][L]}</p></div>`).join('');

  $('#faqList').innerHTML = FAQ.map((q, i) => `
    <details class="rv" ${i === 0 ? 'open' : ''}><summary>${q[0][L]}<i></i></summary><p>${q[1][L]}</p></details>`).join('');

  const sel = (id, opts) => { const s = $(id), k = s.selectedIndex; s.innerHTML = opts.map(o => `<option>${o}</option>`).join(''); s.selectedIndex = Math.max(k, 0); };
  sel('#fSvc', [...CHECKUPS.map(c => t('chk') + ': ' + c.name[L]), ...PRICES.flatMap(c => c.rows.map(r => r[0][L]))]);
  sel('#fDoc', [t('anyDoc'), t('chiefFull') + ' — ' + t('chiefEye').toLowerCase(), ...TEAM.map(d => d.name[L] + ' — ' + d.role[L].toLowerCase())]);

  $('#waBtn').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t('waHello'))}`;

  $$('.split').forEach(split);
  const w = $('#word');
  w.innerHTML = [...'AYALA'].map((c, i) => `<span class="ch" style="animation-delay:${.15 + i * .09}s">${c}</span>`).join('');

  if (mobile.matches) $$('#caps>div').forEach(d => d.classList.add('rv'));
  loadPhotos(); fitAll(); observe(); tick();
}

/* ---------- фото: если файл есть в img/ — показываем ---------- */
const cache = {};
function loadPhotos() {
  $$('[data-photo]').forEach(el => {
    const src = el.dataset.photo;
    const ok = () => { el.style.backgroundImage = `url(${src})`; el.classList.add('has'); };
    if (src in cache) { if (cache[src]) ok(); return; }
    const im = new Image();
    im.onload = () => { cache[src] = true; ok(); };
    im.onerror = () => { cache[src] = false; };
    im.src = src;
  });
}

/* ---------- появление при прокрутке + счётчики ---------- */
let io;
function observe() {
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.matches('#caps>div')) e.target.classList.add('on');
    e.target.querySelectorAll('[data-count]').forEach(count);
    io.unobserve(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.rv, .split').forEach(el => io.observe(el));
}
function count(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const to = +el.dataset.count, suf = el.dataset.suf || '', t0 = performance.now();
  const step = now => {
    const p = Math.min((now - t0) / 1800, 1);
    el.textContent = fmt(Math.round(to * (1 - (1 - p) ** 3))) + (p === 1 ? suf : '');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- линейный цветок + титры по скроллу ---------- */
const G = $('#bloomG');
G.innerHTML = [
  ...Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 200 200)" d="M200 200C170 150 172 80 200 30C228 80 230 150 200 200z"/>`),
  ...Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30 + 15} 200 200)" d="M200 200C185 165 186 120 200 92C214 120 215 165 200 200z"/>`),
  '<circle cx="200" cy="200" r="190"/>', '<circle cx="200" cy="200" r="150" stroke-dasharray="2 6"/>', '<circle cx="200" cy="200" r="18"/>'
].join('');
const strokes = $$('#bloomG *');
strokes.forEach(p => { const l = p.getTotalLength ? p.getTotalLength() : 1200; p.style.strokeDasharray = l; p.style.strokeDashoffset = l; p.dataset.l = l; });

function onScroll() {
  $('#nav').classList.toggle('solid', scrollY > innerHeight * .6);
  const intro = $('#intro'), r = intro.getBoundingClientRect();
  const p = Math.min(Math.max(-r.top / Math.max(r.height - innerHeight, 1), 0), 1);
  const vis = Math.min(Math.max((innerHeight - r.top) / innerHeight, 0), 1);
  strokes.forEach(s => { s.style.strokeDashoffset = s.dataset.l * (1 - Math.min(mobile.matches ? vis : p * 1.6 + .25, 1)); });
  if (mobile.matches) return;
  const k = Math.min(2, Math.floor(p * 3));
  $$('#caps>div').forEach((d, i) => d.classList.toggle('on', i === k));
  $$('#prog i').forEach((d, i) => d.classList.toggle('on', i === k));
}
addEventListener('scroll', onScroll, { passive: true });

/* ---------- живые часы Астаны ---------- */
function tick() {
  const now = new Date();
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Almaty', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false })
    .formatToParts(now).map(x => [x.type, x.value]));
  const h = +parts.hour % 24, m = +parts.minute, mins = h * 60 + m, sun = parts.weekday === 'Sun';
  const open = sun ? mins >= 540 && mins < 900 : mins >= 480 && mins < 1200;
  $('#time').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const st = $('#status'); st.classList.toggle('off', !open); st.querySelector('span').textContent = t(open ? 'open' : 'closed');
}
setInterval(tick, 20000);

/* ---------- язык ---------- */
function setLang(kz) {
  L = kz ? 1 : 0;
  try { localStorage.setItem('ayala-lang', L ? 'kz' : 'ru'); } catch (e) {}
  render();
  $$('[data-count]').forEach(el => { el.dataset.done = 1; el.textContent = fmt(+el.dataset.count) + (el.dataset.suf || ''); });
  $$('.rv, .split').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); });
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang === 'kz')));

/* ---------- клики ---------- */
document.addEventListener('click', e => {
  const tab = e.target.closest('[data-cat]');
  if (tab) {
    $$('[data-cat]').forEach(b => b.classList.toggle('on', b === tab));
    $$('.msec').forEach(s => { s.style.display = tab.dataset.cat === '-1' || s.dataset.sec === tab.dataset.cat ? '' : 'none'; });
  }
  const svc = e.target.closest('[data-svc]');
  if (svc) $('#fSvc').selectedIndex = +svc.dataset.svc;
  const doc = e.target.closest('[data-doc]');
  if (doc) $('#fDoc').selectedIndex = +doc.dataset.doc;
});

/* ---------- форма → WhatsApp ---------- */
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const lines = [t('waHello'), '', `${t('waName')}: ${f.get('name')}`, `${t('waPhone')}: ${f.get('phone')}`,
    `${t('waSvc')}: ${f.get('svc')}`, `${t('waDoc')}: ${f.get('doc')}`];
  if (f.get('msg')) lines.push(`${t('waMsg')}: ${f.get('msg')}`);
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
  let w = null; try { w = window.open(url, '_blank'); } catch (err) {}
  if (!w) { const a = $('#waLink'); a.href = url; a.style.display = 'inline-flex'; }
});

/* ---------- пересчёт ширины ---------- */
let lastW = 0;
const ro = new ResizeObserver(() => { if (document.body.clientWidth !== lastW) { lastW = document.body.clientWidth; fitAll(); } });
ro.observe(document.body);
mobile.addEventListener('change', render);

/* ---------- старт ---------- */
let saved = new URLSearchParams(location.search).get('lang');
try { saved = saved || localStorage.getItem('ayala-lang'); } catch (e) {}
L = saved === 'kz' ? 1 : 0;
render();
document.fonts && document.fonts.ready.then(fitAll);
onScroll();
}
