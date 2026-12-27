(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* Dot grid: dots move away from the pointer, and drawing stops once they settle */
  const grids = $$('.dots').map(cv => {
    const cx = cv.getContext('2d'), box = cv.parentElement, GAP = 30, R = 170;
    let w, h, px = -999, py = -999, tx = -999, ty = -999, force = 0, want = 0, raf = 0;
    const draw = () => {
      raf = 0; px += (tx - px) * .18; py += (ty - py) * .18; force += (want - force) * .1;
      const css = getComputedStyle(root), base = css.getPropertyValue('--line'), hot = css.getPropertyValue('--accent');
      cx.clearRect(0, 0, w, h);
      for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) {
        const dx = x - px, dy = y - py, d = Math.hypot(dx, dy) || 1, k = d < R ? (1 - d / R) * force : 0;
        cx.fillStyle = k > .04 ? hot : base; cx.globalAlpha = k > .04 ? .35 + k * .65 : 1;
        cx.beginPath(); cx.arc(x + dx / d * k * 20, y + dy / d * k * 20, 1.4 + k * 2.4, 0, 7); cx.fill();
      }
      cx.globalAlpha = 1;
      if (Math.abs(tx - px) + Math.abs(ty - py) > .4 || Math.abs(want - force) > .01) kick();
    };
    const kick = () => { raf ||= requestAnimationFrame(draw); };
    const size = () => { const q = Math.min(devicePixelRatio || 1, 2); w = box.clientWidth; h = box.clientHeight; cv.width = w * q; cv.height = h * q; cx.setTransform(q, 0, 0, q, 0, 0); kick(); };
    new ResizeObserver(size).observe(box);
    if (!calm) {
      box.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; if (!want) { px = tx; py = ty; } want = 1; kick(); });
      box.addEventListener('pointerleave', () => { want = 0; kick(); });
    }
    return kick;
  });

  /* Theme, revealed as a circle from the button */
  const theme = $('.theme');
  const label = () => {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    $('meta[name=theme-color]').content = dark ? '#121218' : '#FCFCFE';
    grids.forEach(k => k());
  };
  theme.addEventListener('click', () => {
    const flip = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} label(); };
    if (document.startViewTransition && !calm) {
      const b = theme.getBoundingClientRect(), at = `${b.left + b.width / 2}px ${b.top + b.height / 2}px`;
      document.startViewTransition(flip).ready.then(() => root.animate({ clipPath: [`circle(0 at ${at})`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${at})`] }, { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    } else flip();
  });
  label();

  /* Menu */
  const burger = $('.burger'), menu = $('#menu'), glide = $('.glide'), links = $$('a:not(.only)', menu);
  const setMenu = o => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); burger.textContent = o ? 'Close' : 'Menu'; };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  let now = null;
  const glideTo = a => { glide.classList.toggle('on', !!a); if (a) { glide.style.setProperty('--gx', a.offsetLeft + 'px'); glide.style.setProperty('--gw', a.offsetWidth + 'px'); } };
  links.forEach(a => a.addEventListener('pointerenter', () => glideTo(a)));
  menu.addEventListener('pointerleave', () => glideTo(now));

  /* Hero: Rikjon's cursor sets the canvas, then visitors can move things */
  const hero = $('.hero'), sel = $('.sel'), tag = $('em', sel), peer = $('.peer'), you = $('.you'), cards = $$('.card'), tidy = $('.tidy'), h1 = $('h1');
  const rest = () => { const a = hero.getBoundingClientRect(), b = sel.getBoundingClientRect(); return [Math.min(b.right - a.left - 4, a.width - 92), b.bottom - a.top - 4]; };
  const park = () => { const [x, y] = rest(); peer.style.transform = `translate(${x}px,${y}px)`; tag.textContent = `${Math.round(h1.offsetWidth)} × ${Math.round(h1.offsetHeight)}`; };
  new ResizeObserver(park).observe(h1); addEventListener('resize', park);
  document.fonts.ready.then(() => {
    park(); if (calm) return;
    const o = hero.getBoundingClientRect(), stops = [[o.width * .9, o.height * .8]];
    const order = ['.b', '.a', '.c', '.d'].map(s => $('.card' + s)), from = [[0, 260], [-420, 160], [420, 160], [120, 300]];
    order.forEach((c, i) => {
      const b = c.getBoundingClientRect(); stops.push([clamp(b.left - o.left + b.width * .6, 20, o.width - 100), Math.min(b.top - o.top + b.height * .3, innerHeight - 60)]);
      c.animate([{ translate: `${from[i][0]}px ${from[i][1]}px`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 750, delay: 150 + i * 330, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
    stops.push(rest());
    peer.animate(stops.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)`, easing: 'cubic-bezier(.5,0,.2,1)' })), { duration: 2300 });
    sel.animate([{ opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1 }], { duration: 350, delay: 1950, fill: 'backwards', easing: 'ease-out' });
  });
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = hero.getBoundingClientRect(); you.style.opacity = e.target.closest('a,button') ? 0 : 1; you.style.transform = `translate(${e.clientX - b.left}px,${e.clientY - b.top}px)`;
  });
  hero.addEventListener('pointerleave', () => { you.style.opacity = 0; });
  let top = 4;
  cards.forEach(c => {
    let s = null, x = 0, y = 0;
    c.addEventListener('pointerdown', e => { if (e.button) return; s = [e.clientX - x, e.clientY - y]; c.setPointerCapture(e.pointerId); c.classList.add('held'); c.style.zIndex = Math.min(++top, 7); if (top > 7) { cards.forEach(o => { if (o !== c) o.style.zIndex = Math.max(1, (+o.style.zIndex || 1) - 1); }); top = 7; } });
    c.addEventListener('pointermove', e => { if (!s) return; x = e.clientX - s[0]; y = e.clientY - s[1]; c.style.setProperty('--x', x + 'px'); c.style.setProperty('--y', y + 'px'); tidy.hidden = false; });
    const drop = () => { s = null; c.classList.remove('held'); };
    c.addEventListener('pointerup', drop); c.addEventListener('pointercancel', drop);
    tidy.addEventListener('click', () => { x = y = 0; top = 4; c.style.cssText = ''; tidy.hidden = true; });
  });

  /* Everything tied to scroll, once per frame */
  const cases = $$('.stack .case'), fit = $('.fit'), strip = $('.strip'), marks = $$('.mark'), wins = $$('.win'), line = $('.line'), secs = links.map(a => $(a.hash)), bar = $('.top');
  const wide = matchMedia('(min-width:901px) and (min-height:680px)');
  let tick = 0, stripUsed = false;
  const onScroll = () => {
    tick = 0; const vh = innerHeight;
    bar.classList.toggle('tight', scrollY > 80);
    let k = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .4) k = i; });
    if ($('#contact').getBoundingClientRect().top < vh * .4) k = -1;
    const n = links[k] || null;
    if (n !== now) { now = n; links.forEach(a => { a.classList.toggle('now', a === n); a === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); glideTo(n); }
    if (calm) return line.style.setProperty('--p', 1);
    cases.forEach((c, i) => { const nx = marks[i + 1]; c.style.scale = nx && wide.matches ? 1 - .06 * clamp((vh - nx.getBoundingClientRect().top) / (vh - 100)) : ''; });
    if (!stripUsed) strip.scrollLeft = clamp((vh * .75 - marks[1].getBoundingClientRect().top) / (vh * 1.1)) * 420;
    const f = fit.getBoundingClientRect(), p = clamp((vh - f.top - 200) / (vh * .9));
    wins.forEach((w, i) => w.firstElementChild.style.setProperty('--s', -Math.max(0, w.firstElementChild.offsetHeight - w.offsetHeight) * (i === 1 ? 1 - p : p) + 'px'));
    const l = line.getBoundingClientRect(); line.style.setProperty('--p', clamp((vh * .6 - l.top) / l.height));
  };
  const ask = () => { tick ||= requestAnimationFrame(onScroll); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); ask();

  /* Tournament strip: scrolls with the page until someone takes over, and opens full size */
  ['pointerdown', 'wheel', 'touchstart', 'keydown', 'focusin'].forEach(n => $('.cup').addEventListener(n, e => { if (n !== 'wheel' || Math.abs(e.deltaX) > Math.abs(e.deltaY)) stripUsed = true; }, { passive: true }));
  $$('.arrows button').forEach(b => b.addEventListener('click', () => strip.scrollBy({ left: b.dataset.by * strip.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' })));
  const box = $('.box'), inside = $('div', box);
  $$('.strip button').forEach(b => b.addEventListener('click', () => {
    const film = b.classList.contains('vid'), el = document.createElement(film ? 'video' : 'img');
    if (film) Object.assign(el, { controls: true, loop: true, muted: true, playsInline: true, autoplay: !calm });
    el.src = b.dataset.src; if (!film) el.alt = b.nextElementSibling.textContent;
    inside.replaceChildren(el); $('p', box).textContent = b.nextElementSibling.textContent; box.showModal();
  }));
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('button')) box.close(); });
  box.addEventListener('close', () => inside.replaceChildren());

  /* Wireframe and live site */
  const cmp = $('.cmp'), cut = $('input', cmp);
  const setCut = v => cmp.style.setProperty('--c', v + '%');
  let touched = false;
  cut.addEventListener('input', () => { touched = true; setCut(cut.value); });
  if (!calm) {
    setCut(100);
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; seen.disconnect(); const t0 = performance.now();
      const go = t => { if (touched) return; const q = clamp((t - t0 - 300) / 1300), v = 100 - 50 * (1 - (1 - q) ** 3); setCut(v); cut.value = v; if (q < 1) requestAnimationFrame(go); };
      requestAnimationFrame(go);
    }, { threshold: .5 }); seen.observe(cmp);
  }

  /* FreshMart turns towards the pointer */
  const mart = $('.mart .media'), tilt = $('.tilt');
  if (!calm) {
    mart.addEventListener('pointermove', e => { const b = mart.getBoundingClientRect(); tilt.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 22 + 'deg'); tilt.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 14 + 'deg'); });
    mart.addEventListener('pointerleave', () => { tilt.style.removeProperty('--rx'); tilt.style.removeProperty('--ry'); });
  }

  /* Services you can try */
  const lab = $('.lab');
  $$('[data-var]').forEach(i => i.addEventListener('input', () => lab.style.setProperty(i.dataset.var, i.value + i.dataset.unit)));
  const press = (all, one) => all.forEach(b => b.setAttribute('aria-pressed', String(b === one)));
  const sw = $$('.sw button'); sw.forEach(b => b.addEventListener('click', () => { press(sw, b); lab.style.setProperty('--b', b.style.getPropertyValue('--s')); }));
  $('#width').addEventListener('input', e => $('.site').style.setProperty('--w', e.target.value + '%'));
  const qs = $$('.ask button'); qs.forEach(b => b.addEventListener('click', () => { press(qs, b); const a = $('.ans'); a.textContent = b.dataset.a; if (!calm) a.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'ease-out' }); }));

  /* The terminal types its request once, when it comes into view */
  const term = $('.term'), req = $('[data-type]'), steps = $$('.term p:not(.ask-line)');
  if (!calm) {
    req.textContent = ''; steps.forEach(p => p.classList.add('wait'));
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; seen.disconnect(); let i = 0; const text = req.dataset.type;
      const type = setInterval(() => { req.textContent = text.slice(0, ++i); if (i >= text.length) { clearInterval(type); steps.forEach((p, n) => setTimeout(() => p.classList.remove('wait'), 350 + n * 550)); } }, 32);
    }, { threshold: .6 }); seen.observe(term);
  }

  /* Graphics open under the pointer */
  const wall = $$('.wall a'), open = a => wall.forEach(o => o.classList.toggle('on', o === a));
  wall.forEach(a => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(a); }); a.addEventListener('focus', () => open(a)); });
  const reel = $('video');
  if (!calm) new IntersectionObserver(([e]) => { e.isIntersecting ? reel.play().catch(() => {}) : reel.pause(); }, { threshold: .4 }).observe(reel);

  /* Local time in the footer */
  const clock = $('#clock'), tell = () => { clock.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kathmandu', hour: 'numeric', minute: '2-digit' }).format(new Date()); };
  tell(); setInterval(tell, 15000);

  const copy = $('#copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('rickzonlimbu@gmail.com'); copy.textContent = 'Email copied'; } catch { copy.textContent = 'Could not copy'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2200);
  });

  /* Old addresses such as /experience still land in the right place */
  const old = { '/work': 'work', '/client-work': 'work', '/experience': 'experience', '/about': 'services', '/reels': 'graphics', '/contact': 'contact' }[location.pathname.replace(/\/+$/, '')];
  if (old) addEventListener('load', () => document.getElementById(old).scrollIntoView({ behavior: 'instant' }));
})();
