(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const vh = () => window.innerHeight;

  // אנימציות כניסה בגלילה
  $$('.rv').forEach(el => el.dataset.d && el.style.setProperty('--d', el.dataset.d));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px', threshold: .12 });
  $$('.rv').forEach(el => io.observe(el));

  // וידאו שמתקדם בגלילה – החלקה כדי שהסריקה תהיה רכה
  const scrubber = v => {
    const s = { v, target: 0, cur: 0 };
    v.pause();
    const unlock = () => { v.play().then(() => v.pause()).catch(() => {}); };
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
    return s;
  };
  const stepScrub = s => {
    const d = s.v.duration;
    if (!d) return;
    s.cur += (s.target - s.cur) * .18;
    if (Math.abs(s.target - s.cur) < .0005) s.cur = s.target;
    const t = s.cur * (d - .04);
    if (!s.v.seeking && Math.abs(s.v.currentTime - t) > .001) s.v.currentTime = t;
  };

  // הירו
  const hero = $('.hero'), heroV = scrubber($('.hero-vid'));
  const t1 = $('.hero-t1'), t2 = $('.hero-t2'), ov1 = $('.ov1'), ov2 = $('.ov2');
  requestAnimationFrame(() => setTimeout(() => t1.classList.add('show'), 250));
  const heroTick = () => {
    const r = hero.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - vh()));
    heroV.target = clamp((p - .1) / .5);
    t1.classList.toggle('show', p < .06);
    t2.classList.toggle('show', p > .62);
    ov1.style.opacity = 1 - clamp((p - .08) / .4);
    ov2.style.opacity = clamp((p - .3) / .4);
    stepScrub(heroV);
  };

  // מפרט: תיבה נעוצה, וידאו מעבר בין כל שני פריטים
  const media = $('.spec-media');
  const vids = $$('.spec-box video').map(scrubber);
  const items = $$('.spec-item');
  let active = 0;
  const specTick = () => {
    const mb = media.getBoundingClientRect();
    const ref = innerWidth <= 900 ? mb.bottom + (vh() - mb.bottom) / 2 : vh() / 2;
    const c = items.map(it => { const r = it.getBoundingClientRect(); return r.top + r.height / 2; });
    let p = 0;
    if (ref >= c[c.length - 1]) p = c.length - 1;
    else for (let i = 0; i < c.length - 1; i++) {
      if (ref >= c[i] && ref < c[i + 1]) { p = i + (ref - c[i]) / (c[i + 1] - c[i]); break; }
    }
    const seg = Math.min(Math.floor(p), vids.length - 1);
    const t = p >= vids.length ? 1 : clamp((p - seg - .2) / .6);
    if (seg !== active) {
      vids[active].v.classList.remove('on');
      vids[seg].v.classList.add('on');
      vids[seg].cur = t;
      active = seg;
    }
    vids.forEach((s, i) => { s.target = i < seg ? 1 : i > seg ? 0 : t; });
    stepScrub(vids[seg]);
  };

  // נקודות סביב העיגול – אחת אחרי השנייה לפי הגלילה
  const ring = $('.ring'), pts = $$('.pt');
  const ringIo = new IntersectionObserver(([e]) => e.isIntersecting && ring.classList.add('in'), { threshold: .2 });
  ringIo.observe(ring);
  const ringTick = () => {
    const r = ring.getBoundingClientRect();
    const p = clamp((vh() * .85 - r.top) / (r.height * .75));
    pts.forEach((pt, i) => pt.classList.toggle('on', p > (i + 1) / (pts.length + 1)));
  };

  const loop = () => { heroTick(); specTick(); ringTick(); requestAnimationFrame(loop); };
  loop();

  // כפתור צליל בהירו
  // כפתור צליל צף – בחירת ניגון ועשן במה צבעוני
  const snd = $('.snd'), menu = $('.snd-menu'), sndA = $('.snd-audio'), stage = $('.stage');
  const opts = $$('button', menu);
  const COLORS = ['rgba(150,90,255,.55)', 'rgba(60,140,255,.5)', 'rgba(255,80,170,.5)', 'rgba(255,180,70,.5)'];
  const add = (cls, css) => {
    const el = document.createElement('i');
    el.className = cls; el.style.cssText = css;
    el.addEventListener('animationend', () => el.remove());
    stage.appendChild(el);
  };
  // סילוני עשן: כל סילון הוא זרם מהיר של פחזניות שעולות מנחיר בתחתית הצד
  const jet = (x, dir, color, delay) => {
    for (let i = 0; i < 22; i++) {
      const spread = (Math.random() - .5) * 4;
      add('jet', `left:${x}vw;--c:${color};--w:${(4 + Math.random() * 2).toFixed(1)}vw;--x:${(dir * (4 + Math.random() * 5) + spread).toFixed(1)}vw;--y:${-Math.round(45 + Math.random() * 25)}vh;--s:${(3 + Math.random() * 1.5).toFixed(2)};--t:${(1.3 + Math.random() * .5).toFixed(2)}s;animation-delay:${delay + i * 25}ms`);
    }
  };
  const fogUp = () => {
    [0, 900].forEach((t, b) => {
      jet(4, 1, COLORS[b % 4], t); jet(13, 1, COLORS[(b + 1) % 4], t + 120);
      jet(96, -1, COLORS[(b + 2) % 4], t); jet(87, -1, COLORS[(b + 3) % 4], t + 120);
    });
  };
  const openMenu = on => { menu.hidden = !on; snd.setAttribute('aria-expanded', on); };
  const sync = () => {
    const playing = !sndA.paused;
    snd.setAttribute('aria-pressed', playing);
    opts.forEach(b => b.classList.toggle('on', playing && sndA.src.endsWith(b.dataset.src)));
  };
  const stopCards = () => $$('.mcard').forEach(c => { $('audio', c).pause(); $('.play', c).classList.remove('on'); });
  snd.addEventListener('click', e => { e.stopPropagation(); openMenu(menu.hidden); });
  opts.forEach(b => b.addEventListener('click', () => {
    if (!sndA.paused && sndA.src.endsWith(b.dataset.src)) { sndA.pause(); openMenu(false); return; }
    stopCards();
    sndA.src = b.dataset.src;
    sndA.play().catch(() => {});
    fogUp(); openMenu(false);
  }));
  ['play', 'pause', 'ended'].forEach(ev => sndA.addEventListener(ev, sync));
  document.addEventListener('click', e => !menu.hidden && !menu.contains(e.target) && openMenu(false));
  document.addEventListener('keydown', e => e.key === 'Escape' && openMenu(false));

  // נגני אודיו
  const fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
  const cards = $$('.mcard');
  cards.forEach((card, ci) => {
    const a = $('audio', card), btn = $('.play', card), wave = $('.wave', card), time = $('.time', card);
    let seed = 7 + ci * 13;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const bars = Array.from({ length: 46 }, (_, i) => {
      const b = document.createElement('i');
      const env = Math.sin(Math.PI * (i + 1) / 47);
      b.style.height = `${Math.round((22 + rnd() * 78) * (.35 + env * .65))}%`;
      wave.appendChild(b); return b;
    });
    const paint = () => {
      const f = a.duration ? a.currentTime / a.duration : 0;
      bars.forEach((b, i) => b.classList.toggle('p', i / bars.length < f));
      time.textContent = `${fmt(a.currentTime)} / ${fmt(a.duration)}`;
    };
    a.addEventListener('loadedmetadata', paint);
    a.addEventListener('timeupdate', paint);
    a.addEventListener('ended', () => { btn.classList.remove('on'); a.currentTime = 0; paint(); });
    btn.addEventListener('click', () => {
      if (a.paused) {
        cards.forEach(c => { const o = $('audio', c); if (o !== a) { o.pause(); $('.play', c).classList.remove('on'); } });
        sndA.pause();
        a.play().then(() => btn.classList.add('on')).catch(() => {});
      } else { a.pause(); btn.classList.remove('on'); }
    });
    wave.addEventListener('click', e => {
      if (!a.duration) return;
      const r = wave.getBoundingClientRect();
      a.currentTime = clamp((e.clientX - r.left) / r.width) * a.duration;
      paint();
    });
  });

  // שאלות נפוצות – אחת פתוחה בכל פעם
  const dets = $$('.faq-list details');
  dets.forEach(d => d.addEventListener('toggle', () => { if (d.open) dets.forEach(o => o !== d && (o.open = false)); }));

  // המלצות בווידאו
  const modal = $('.vmodal'), mv = $('video', modal);
  const close = () => { mv.pause(); modal.hidden = true; };
  $$('.tcard').forEach(b => b.addEventListener('click', () => { mv.src = b.dataset.video; modal.hidden = false; mv.play().catch(() => {}); }));
  $('.vclose').addEventListener('click', close);
  modal.addEventListener('click', e => e.target === modal && close());
  document.addEventListener('keydown', e => e.key === 'Escape' && !modal.hidden && close());

  // טופס – שליחה במייל
  const form = $('.cform');
  $$('input', form).forEach(i => i.addEventListener('input', () => i.parentElement.classList.toggle('filled', !!i.value)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const body = `שם: ${f.get('name')}\nתאריך האירוע: ${f.get('date')}\nטלפון: ${f.get('phone')}\nמייל: ${f.get('email')}`;
    location.href = `mailto:toyre.royce@gmail.com?subject=${encodeURIComponent('הזמנת אירוע – תורה רויס')}&body=${encodeURIComponent(body)}`;
  });
})();
