const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

if (window.lucide) lucide.createIcons();
$('#year').textContent = new Date().getFullYear();

const themeToggle = $('#themeToggle');
function updateTheme(theme, persist = false) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
  themeToggle.title = `Switch to ${isDark ? 'light' : 'dark'} mode`;
  themeToggle.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i><span>${isDark ? 'Light' : 'Dark'}</span>`;
  $('meta[name="theme-color"]').content = isDark ? '#111217' : '#f7f8fa';
  if (window.lucide) lucide.createIcons();
  if (persist) {
    try {
      localStorage.setItem('rikjon-theme', isDark ? 'dark' : 'light');
    } catch (error) {
      console.warn('Theme preference could not be saved to storage.', error);
    }
  }
}

updateTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
themeToggle.addEventListener('click', () => {
  updateTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
});

// Mobile navigation
$('#menuToggle').addEventListener('click', () => {
  const nav = $('.desktop-nav');
  nav.classList.toggle('open');
  $('#menuToggle').innerHTML = nav.classList.contains('open') ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
  if (window.lucide) lucide.createIcons();
});
$$('.desktop-nav a').forEach(link => link.addEventListener('click', () => $('.desktop-nav').classList.remove('open')));

const sectionRoutes = new Map([
  ['/home', 'home'],
  ['/work', 'work'],
  ['/client-work', 'client-work'],
  ['/experience', 'experience'],
  ['/reels', 'reels'],
  ['/about', 'about'],
  ['/contact', 'contact']
]);

function normalizedPath(pathname) {
  return pathname.replace(/\/+$/, '') || '/';
}

function scrollToRoute(pathname, behavior = 'smooth') {
  const sectionId = sectionRoutes.get(normalizedPath(pathname));
  const section = sectionId && document.getElementById(sectionId);
  if (!section) return false;
  section.scrollIntoView({ behavior });
  return true;
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.hasAttribute('download')) return;

  const destination = new URL(link.href, location.href);
  const route = normalizedPath(destination.pathname);
  if (destination.origin !== location.origin || !sectionRoutes.has(route)) return;

  event.preventDefault();
  if (location.protocol !== 'file:' && normalizedPath(location.pathname) !== route) {
    history.pushState({}, '', destination.pathname);
  }
  scrollToRoute(route);
});

window.addEventListener('popstate', () => scrollToRoute(location.pathname));

const initialRoute = normalizedPath(location.pathname);
if (initialRoute !== '/' && sectionRoutes.has(initialRoute)) {
  requestAnimationFrame(() => scrollToRoute(initialRoute, 'auto'));
}

// Optional, quiet interface sounds. Disabled until the visitor opts in.
let soundEnabled = false;
let audioContext;
function playTick(frequency = 520, duration = 0.045) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(0.025, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + duration);
  } catch (e) { /* Audio is an optional enhancement; the site works without it. */ }
}
$('#soundToggle').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  $('#soundToggle').setAttribute('aria-pressed', String(soundEnabled));
  $('#soundToggle').innerHTML = soundEnabled ? '<i data-lucide="volume-2"></i><span>Sound on</span>' : '<i data-lucide="volume-x"></i><span>Sound off</span>';
  if (window.lucide) lucide.createIcons();
  if (soundEnabled) playTick(660, .07);
});

// Small hover feedback, plus a restrained pointer tilt on the hero artwork.
$$('a,button').forEach(el => {
  el.addEventListener('mouseenter', () => playTick(430, .025));
  el.addEventListener('click', () => playTick(590, .04));
});
const heroVisual = $('.hero-visual');
if (heroVisual && window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  heroVisual.addEventListener('mousemove', (event) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    const front = $('.card-front');
    const back = $('.card-back');
    front.style.transform = `translate(${x * 13 - 10}px,${y * 13 + 10}px) rotate(${-7 + x * 4}deg)`;
    back.style.transform = `translate(${42 + x * 8}px,${-12 + y * 8}px) rotate(${9 + x * 3}deg)`;
  });
  heroVisual.addEventListener('mouseleave', () => {
    $('.card-front').style.transform = 'translate(-10px,10px) rotate(-7deg)';
    $('.card-back').style.transform = 'translate(42px,-12px) rotate(9deg)';
  });
}

function getInstagramPermalink(value) {
  try {
    const url = new URL(value);
    if (
      url.protocol !== 'https:' ||
      !['instagram.com', 'www.instagram.com'].includes(url.hostname) ||
      url.port ||
      url.username ||
      url.password
    ) return null;

    const match = url.pathname.match(/^\/(reel|p|tv)\/([A-Za-z0-9_-]+)\/?$/);
    return match ? `https://www.instagram.com/${match[1]}/${match[2]}/` : null;
  } catch {
    return null;
  }
}

function isInstagramProfileUrl(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      ['instagram.com', 'www.instagram.com'].includes(url.hostname) &&
      !url.port &&
      !url.username &&
      !url.password &&
      /^\/[A-Za-z0-9._]+\/?$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

function loadInstagramPreviews() {
  const screens = [];
  $$('.reel-card').forEach(card => {
    const screen = card.querySelector('.reel-screen');
    const link = card.querySelector('.reel-info');
    if (!screen || !link) return;

    const rawUrl = link.getAttribute('href')?.trim() || '';
    const permalink = getInstagramPermalink(rawUrl);
    if (!permalink) {
      if (rawUrl && !isInstagramProfileUrl(rawUrl)) {
        console.warn('Instagram preview needs a public Reel, post, or video URL.', card);
      }
      return;
    }

    const embed = document.createElement('blockquote');
    embed.className = 'instagram-media';
    embed.dataset.instgrmPermalink = permalink;
    embed.dataset.instgrmVersion = '14';
    embed.setAttribute('aria-label', 'Instagram video preview');
    const fallbackLink = document.createElement('a');
    fallbackLink.href = permalink;
    fallbackLink.textContent = 'View this video on Instagram';
    embed.append(fallbackLink);

    screen.append(embed);
    screen.classList.add('has-instagram-embed');
    link.href = permalink;
    screens.push(screen);
  });

  if (!screens.length) return;

  const clearEmbeds = () => {
    screens.forEach(screen => {
      screen.classList.remove('has-instagram-embed');
      screen.querySelector('.instagram-media')?.remove();
    });
  };

  if (window.instgrm?.Embeds) {
    window.instgrm.Embeds.process();
    return;
  }

  const embedScript = document.createElement('script');
  embedScript.async = true;
  embedScript.src = 'https://www.instagram.com/embed.js';
  embedScript.onload = () => {
    if (window.instgrm?.Embeds) {
      window.instgrm.Embeds.process();
    } else {
      clearEmbeds();
      console.error('Instagram embed loaded without its embed processor.');
    }
  };
  embedScript.onerror = () => {
    clearEmbeds();
    console.error('Could not load Instagram previews. Check the network or content blocker.');
  };
  document.head.append(embedScript);
}

loadInstagramPreviews();
