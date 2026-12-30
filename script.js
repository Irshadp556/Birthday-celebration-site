/* ==========================================================================
   Grand Mother's Birthday Celebration — Interactive Engine
   Pure Vanilla JS | No dependencies | LocalStorage persistence
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'mom_birthday_celebration_v1';

  const THEME_PALETTES = {
    ivory: ['#c8963e', '#e8c783', '#9b4456', '#e4b7b2', '#fff3da'],
    rose: ['#b85c70', '#e8a5b3', '#52735a', '#f7d6de', '#d8a25e'],
    midnight: ['#e4b963', '#f5dca4', '#d4898c', '#82a9df', '#ffffff'],
    marigold: ['#e88a1e', '#f7c15c', '#b3384a', '#ffd59a', '#f05f40']
  };

  const DEFAULT_SLIDES = [
    { id: 'mem-1', tag: 'Golden Memory', title: 'A Smile That Lights the Room', desc: 'A candid laugh or favorite everyday moment with Aleema.' },
    { id: 'mem-2', tag: 'Family Gathering', title: 'Around the Celebration Table', desc: 'A cherished festival, dinner, or reunion photo.' },
    { id: 'mem-3', tag: 'Adventures', title: 'Trips & Sunny Horizons', desc: 'A vacation snapshot or outdoor stroll together.' },
    { id: 'mem-4', tag: 'Heart & Home', title: 'Her Special Magic in the Kitchen', desc: 'A tribute to her signature dishes and cozy evenings.' },
    { id: 'mem-5', tag: 'Generations', title: 'Together Through Every Season', desc: 'Celebrating the bond shared across family milestones.' },
    { id: 'mem-6', tag: 'Today & Always', title: 'Our Queen of the Day', desc: 'The newest birthday portrait to crown this gallery.' }
  ];

  const DEFAULT_WISHES = [
    {
      id: 'w-1',
      name: 'Your Children',
      relation: 'Family',
      theme: 'gold',
      sticker: '👑',
      message: 'Happy Birthday, Aleema! Thank you for being our safest harbor, our brightest cheerleader, and the finest example of love we could ever know.'
    },
    {
      id: 'w-2',
      name: 'Home & Kitchen Crew',
      relation: 'Family',
      theme: 'rose',
      sticker: '🌸',
      message: 'Every celebration feels brighter because of your warmth. Wishing you effortless joy, good health, and endless cups of your favorite tea this year.'
    },
    {
      id: 'w-3',
      name: 'Friends & Loved Ones',
      relation: 'Dear Friend',
      theme: 'marigold',
      sticker: '✨',
      message: 'May this new chapter sparkle with peaceful mornings, exciting journeys, and every blessing your generous heart deserves!'
    }
  ];

  const BALLOON_WORDS = [
    { word: 'Graceful', color: '#c8963e' },
    { word: 'Radiant', color: '#b85c70' },
    { word: 'Selfless', color: '#52735a' },
    { word: 'Strong', color: '#c47b27' },
    { word: 'Beloved', color: '#9b4456' }
  ];

  const COUPONS = [
    { title: 'Breakfast in Bed & A Day Off Everything', desc: 'No chores, only warm tea, delicious food, and full family pampering all day long.' },
    { title: 'Grand Family Dinner — Your Choice of Menu', desc: 'Pick your favorite restaurant or home-cooked feast and we handle every detail.' },
    { title: 'Peaceful Spa & Relaxation Afternoon', desc: 'An uninterrupted afternoon dedicated purely to your comfort and rest.' },
    { title: 'Weekend Mini-Getaway Memory Trip', desc: 'Your favorite scenic destination, planned with love from start to finish.' }
  ];

  const DEFAULT_LETTER = 'If words could hold half the gratitude we carry for you, this page would overflow forever. Thank you for every quiet sacrifice, every comforting smile, every lesson taught with gentleness, and every celebration you made magical for us. Today is our turn to celebrate you — may your new year be radiant with health, peace, laughter, and dreams fulfilled.';

  // One-time cleanup: reset any old "entered: true" saved in localStorage
  try {
    const raw0 = localStorage.getItem(STORAGE_KEY);
    if (raw0) {
      const parsed0 = JSON.parse(raw0);
      if (parsed0 && parsed0.entered) {
        parsed0.entered = false;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed0));
      }
    }
  } catch { /* ignore */ }

  // State hydration
  const loadState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) throw new Error('empty');
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme || 'midnight',
        config: {
          momName: parsed.config?.momName || 'Our Dearest Aleema',
          momShort: parsed.config?.momShort || 'Aleema',
          milestone: parsed.config?.milestone || 'Celebrating You',
          dateLabel: parsed.config?.dateLabel || 'A Day of Joy & Gratitude',
          letter: parsed.config?.letter || DEFAULT_LETTER
        },
        slides: Array.isArray(parsed.slides) && parsed.slides.length ? parsed.slides : DEFAULT_SLIDES,
        wishes: Array.isArray(parsed.wishes) && parsed.wishes.length ? parsed.wishes : DEFAULT_WISHES,
        tasks: {
          candles: !!parsed.tasks?.candles,
          balloons: !!parsed.tasks?.balloons,
          gift: !!parsed.tasks?.gift,
          flowers: !!parsed.tasks?.flowers,
          wish: !!parsed.tasks?.wish
        },
        surpriseOpened: !!parsed.surpriseOpened
      };
    } catch {
      return {
        theme: 'midnight',
        config: {
          momName: 'Our Dearest Aleema',
          momShort: 'Aleema',
          milestone: 'Celebrating You',
          dateLabel: 'A Day of Joy & Gratitude',
          letter: DEFAULT_LETTER
        },
        slides: DEFAULT_SLIDES.slice(),
        wishes: DEFAULT_WISHES.slice(),
        tasks: { candles: false, balloons: false, gift: false, flowers: false, wish: false },
        surpriseOpened: false
      };
    }
  };

  let state = loadState();
  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Storage nearly full!');
    }
  };

  // Toast helper
  let toastTimer = null;
  const showToast = (msg) => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  };

  // Escape HTML safely
  const esc = (str) => String(str || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  /* ========================================================================
     1. Celebration Canvas Engine (Sparkles, Confetti, Petals, Fireworks)
     ======================================================================== */
  const canvas = document.getElementById('celebration-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let ambient = [];
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cw = 0, ch = 0;

  const resizeCanvas = () => {
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const seedAmbient = () => {
    ambient = Array.from({ length: 28 }, () => ({
      x: Math.random() * cw,
      y: Math.random() * ch,
      r: 1.4 + Math.random() * 2.8,
      vy: 0.18 + Math.random() * 0.42,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.16 + Math.random() * 0.32,
      phase: Math.random() * Math.PI * 2
    }));
  };
  seedAmbient();

  const palette = () => THEME_PALETTES[state.theme] || THEME_PALETTES.ivory;

  const burstConfetti = (x = cw * 0.5, y = ch * 0.45, count = 80, spread = 11) => {
    const colors = palette();
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * spread;
      particles.push({
        type: 'confetti',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 6,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.008 + Math.random() * 0.009,
        gravity: 0.16
      });
    }
  };

  const launchFireworks = (volleys = 4) => {
    const colors = palette();
    for (let v = 0; v < volleys; v++) {
      setTimeout(() => {
        const fx = cw * (0.18 + Math.random() * 0.64);
        const fy = ch * (0.16 + Math.random() * 0.36);
        const baseColor = colors[v % colors.length];
        for (let i = 0; i < 62; i++) {
          const a = (Math.PI * 2 * i) / 62 + Math.random() * 0.12;
          const sp = 1.6 + Math.random() * 6.2;
          particles.push({
            type: 'spark',
            x: fx, y: fy,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            size: 2.2 + Math.random() * 2.5,
            color: i % 3 === 0 ? '#fff9e6' : baseColor,
            life: 1,
            decay: 0.012 + Math.random() * 0.01,
            gravity: 0.075
          });
        }
      }, v * 360);
    }
  };

  const launchPetalShower = (count = 55) => {
    const colors = palette();
    for (let i = 0; i < count; i++) {
      particles.push({
        type: 'petal',
        x: Math.random() * cw,
        y: -20 - Math.random() * 220,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.5 + Math.random() * 2.3,
        size: 7 + Math.random() * 8,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 4,
        sway: Math.random() * Math.PI * 2,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.0028 + Math.random() * 0.002,
        gravity: 0.008
      });
    }
  };

  const animateCanvas = () => {
    ctx.clearRect(0, 0, cw, ch);
    const colors = palette();

    ambient.forEach((m, i) => {
      m.y -= m.vy;
      m.x += m.vx + Math.sin(m.phase) * 0.15;
      m.phase += 0.015;
      if (m.y < -10) { m.y = ch + 10; m.x = Math.random() * cw; }
      if (m.x < -10) m.x = cw + 10;
      if (m.x > cw + 10) m.x = -10;
      ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(m.phase));
      ctx.fillStyle = colors[i % 2];
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    });

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= p.decay;
      if (p.life <= 0 || p.y > ch + 40) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity;
      if (p.type === 'petal') {
        p.sway += 0.04;
        p.x += p.vx + Math.sin(p.sway) * 0.9;
      } else {
        p.vx *= 0.985;
        p.x += p.vx;
      }
      p.y += p.vy;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;

      if (p.type === 'spark') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'confetti') {
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillRect(-p.size * 0.5, -p.size * 0.25, p.size, p.size * 0.5);
        ctx.restore();
      } else if (p.type === 'petal') {
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animateCanvas);
  };
  requestAnimationFrame(animateCanvas);

  /* ========================================================================
     2. Custom Background Song (music/song.mp3)
     ======================================================================== */
  const bgMusic = new Audio('music/song.mp3');
  bgMusic.loop = true;
  bgMusic.volume = 0.65;
  bgMusic.setAttribute('playsinline', '');
  bgMusic.preload = 'auto';
  let musicPlaying = false;

  const musicBtn = document.getElementById('musicToggleBtn');
  const syncMusicBtn = () => {
    musicBtn.setAttribute('aria-pressed', String(musicPlaying));
    musicBtn.style.background = musicPlaying ? 'var(--primary-soft)' : '';
    musicBtn.style.borderColor = musicPlaying ? 'var(--primary)' : '';
  };

  // Call directly inside a click/touch handler for mobile autoplay
  const startMusic = () => {
    if (musicPlaying) return;
    try {
      const p = bgMusic.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          musicPlaying = true;
          syncMusicBtn();
        }).catch(() => {
          // Mobile network may not have buffered yet — retry once ready
          const retry = () => {
            bgMusic.play().then(() => {
              musicPlaying = true;
              syncMusicBtn();
            }).catch(() => {});
          };
          if (bgMusic.readyState >= 2) {
            retry();
          } else {
            bgMusic.addEventListener('canplaythrough', retry, { once: true });
          }
        });
      } else {
        musicPlaying = true;
        syncMusicBtn();
      }
    } catch {
      musicPlaying = false;
      syncMusicBtn();
    }
  };

  const toggleMusic = async (forceOn = false) => {
    if (forceOn && musicPlaying) return;
    const shouldPlay = forceOn ? true : !musicPlaying;

    if (shouldPlay) {
      try {
        await bgMusic.play();
        musicPlaying = true;
        showToast('Playing birthday song ♪');
      } catch {
        musicPlaying = false;
        showToast('Add music/song.mp3 or tap ♪ to play music.');
      }
    } else {
      bgMusic.pause();
      musicPlaying = false;
      showToast('Music paused');
    }
    syncMusicBtn();
  };
  musicBtn.addEventListener('click', () => toggleMusic(false));

  /* ========================================================================
     3. Theme Switcher & Personalization Config
     ======================================================================== */
  const applyTheme = (theme, announce = false) => {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setTheme === theme);
    });
    saveState();
    if (announce) {
      burstConfetti(cw * 0.5, 90, 32, 7);
    }
  };

  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.setTheme, true);
      const pop = document.getElementById('themePopover');
      if (pop) pop.classList.remove('open');
      const tog = document.getElementById('themeToggleBtn');
      if (tog) tog.setAttribute('aria-expanded', 'false');
    });
  });

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themePopover = document.getElementById('themePopover');
  if (themeToggleBtn && themePopover) {
    themeToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = themePopover.classList.toggle('open');
      themeToggleBtn.setAttribute('aria-expanded', String(isOpen));
    });
    document.addEventListener('click', (e) => {
      if (!themePopover.contains(e.target) && e.target !== themeToggleBtn) {
        themePopover.classList.remove('open');
        themeToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const applyConfig = () => {
    document.querySelectorAll('[data-mom-name]').forEach((el) => { el.textContent = state.config.momName; });
    document.querySelectorAll('[data-mom-short]').forEach((el) => { el.textContent = state.config.momShort; });
    const hm = document.getElementById('heroMilestone'); if (hm) hm.textContent = state.config.milestone;
    const hd = document.getElementById('heroDateLabel'); if (hd) hd.textContent = state.config.dateLabel;
    const sl = document.getElementById('surpriseLetterBody'); if (sl) sl.textContent = state.config.letter;
    document.title = `Happy Birthday, ${state.config.momShort} — A Grand Celebration`;
  };

  /* ========================================================================
     4. Welcome Entrance Curtain
        - Fresh open / new tab / reopened URL → ALWAYS shows welcome page
        - Only a true page reload in the same tab stays inside
        - Back button returns to welcome screen
     ======================================================================== */
  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const SESSION_ENTERED_KEY = 'mom_celebration_entered';

  const showWelcome = () => {
    welcomeOverlay.classList.remove('is-hidden');
    document.body.classList.add('locked');
    document.body.classList.remove('entered');
    window.scrollTo(0, 0);
  };

  const hideWelcome = (withMusic = false) => {
    welcomeOverlay.classList.add('is-hidden');
    document.body.classList.remove('locked');
    document.body.classList.add('entered');

    burstConfetti(cw * 0.5, ch * 0.42, 100, 12);
    launchPetalShower(32);

    document.querySelectorAll('.hero .reveal, .hero .reveal-scale')
      .forEach((el) => el.classList.add('is-visible'));

    sessionStorage.setItem(SESSION_ENTERED_KEY, '1');

    if (withMusic) startMusic();
  };

  // Detect true reload (not fresh open / new tab)
  const navEntry = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || null;
  const isReload = navEntry && navEntry.type === 'reload';
  const alreadyEnteredThisTab = isReload && sessionStorage.getItem(SESSION_ENTERED_KEY) === '1';

  if (alreadyEnteredThisTab) {
    welcomeOverlay.classList.add('is-hidden');
    document.body.classList.remove('locked');
    document.body.classList.add('entered');
    document.querySelectorAll('.hero .reveal, .hero .reveal-scale')
      .forEach((el) => el.classList.add('is-visible'));
  } else {
    // Fresh visit / new tab / reopened URL → always show welcome page
    sessionStorage.removeItem(SESSION_ENTERED_KEY);
    showWelcome();
  }

  history.replaceState(
    { screen: alreadyEnteredThisTab ? 'celebration' : 'welcome' },
    '',
    location.pathname + location.search
  );

  document.getElementById('enterCelebrationBtn')
    .addEventListener('click', () => {
      hideWelcome(true);
      history.pushState({ screen: 'celebration' }, '', location.pathname + location.search);
    });

  document.getElementById('replayWelcomeBtn').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_ENTERED_KEY);
    showWelcome();
    history.pushState({ screen: 'welcome' }, '', location.pathname + location.search);
  });

  window.addEventListener('popstate', () => {
    const screen = history.state && history.state.screen;
    if (screen === 'celebration') {
      hideWelcome(false);
    } else if (screen === 'welcome') {
      sessionStorage.removeItem(SESSION_ENTERED_KEY);
      showWelcome();
    }
  });

  // Fallback for strict mobile browsers: first touch after entering starts music
  document.addEventListener('touchstart', function onceStart() {
    if (sessionStorage.getItem(SESSION_ENTERED_KEY) === '1' && !musicPlaying) startMusic();
    document.removeEventListener('touchstart', onceStart);
  }, { passive: true, once: true });

  /* ========================================================================
     5. Smooth Scroll Progress, Reveal Observer & Subtle Parallax
     ======================================================================== */
  const scrollProgress = document.getElementById('scrollProgress');
  const heroParallax = document.getElementById('heroParallax');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
  const observedSections = navAnchors.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  const onScroll = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    scrollProgress.style.width = `${pct}%`;

    if (heroParallax && window.scrollY < window.innerHeight * 1.1) {
      const yOffset = window.scrollY * 0.085;
      heroParallax.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
    }

    let current = '';
    observedSections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 160) current = `#${sec.id}`;
    });
    navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === current));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -10px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach((el) => {
    revealObserver.observe(el);
  });

  /* ========================================================================
     6. Smooth Memory Carousel (Static Photos from photos/ folder)
     ======================================================================== */
  const carouselTrack = document.getElementById('carouselTrack');
  const carouselDots = document.getElementById('carouselDots');
  const carouselShell = document.getElementById('carouselShell');
  let activeSlide = 0;
  let autoplay = true;
  let autoplayTimer = null;

  const updateCarouselPosition = () => {
    const slides = carouselTrack.querySelectorAll('.memory-slide');
    if (!slides.length) return;
    if (activeSlide >= slides.length) activeSlide = 0;
    if (activeSlide < 0) activeSlide = slides.length - 1;

    slides.forEach((s, i) => s.classList.toggle('is-active', i === activeSlide));
    carouselDots.querySelectorAll('.carousel-dot').forEach((d, i) => d.classList.toggle('active', i === activeSlide));

    const firstSlide = slides[0];
    const slideW = firstSlide.offsetWidth;
    const gap = parseFloat(getComputedStyle(carouselTrack).gap) || 24;
    carouselTrack.style.transform = `translate3d(${-activeSlide * (slideW + gap)}px, 0, 0)`;
  };

  const renderCarousel = () => {
    carouselTrack.innerHTML = '';
    carouselDots.innerHTML = '';

    state.slides.forEach((slide, idx) => {
      const card = document.createElement('article');
      card.className = 'memory-slide';
      const photoFile = `photos/${slide.id}.jpg`;
      card.innerHTML = `
        <div class="memory-slide-media">
          <img src="${photoFile}" alt="${esc(slide.title)}" class="memory-slide-photo"
               style="width:100%; height:100%; object-fit:cover; object-position:center 15%; display:block;"
               onerror="this.onerror=null; this.style.display='none'; this.nextElementSibling.style.display='flex';" />
          <div class="photo-placeholder-ui" style="display:none; flex-direction:column; align-items:center; justify-content:center; height:100%;">
            <div class="photo-icon-ring">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
            <span class="photo-placeholder-title">Memory ${idx + 1}</span>
            <span class="photo-placeholder-hint">Save a photo as photos/${esc(slide.id)}.jpg</span>
          </div>
        </div>
        <span class="memory-tag">${esc(slide.tag)}</span>
        <h3 class="memory-caption-title">${esc(slide.title)}</h3>
        <p class="memory-caption-desc">${esc(slide.desc)}</p>
        <div class="memory-slide-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-view-slide="${idx}">View Large</button>
        </div>
      `;
      carouselTrack.appendChild(card);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
      dot.addEventListener('click', () => { activeSlide = idx; updateCarouselPosition(); restartAutoplay(); });
      carouselDots.appendChild(dot);
    });

    carouselTrack.querySelectorAll('[data-view-slide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = state.slides[Number(btn.dataset.viewSlide)];
        document.getElementById('lightboxTitle').textContent = s.title;
        document.getElementById('lightboxImg').src = `photos/${s.id}.jpg`;
        document.getElementById('lightboxCaption').textContent = s.desc;
        openModal('lightboxModal');
      });
    });

    requestAnimationFrame(updateCarouselPosition);
  };

  const restartAutoplay = () => {
    clearInterval(autoplayTimer);
    if (autoplay) {
      autoplayTimer = setInterval(() => {
        activeSlide = (activeSlide + 1) % state.slides.length;
        updateCarouselPosition();
      }, 4800);
    }
  };

  document.getElementById('carouselPrev').addEventListener('click', () => {
    activeSlide = (activeSlide - 1 + state.slides.length) % state.slides.length;
    updateCarouselPosition();
    restartAutoplay();
  });
  document.getElementById('carouselNext').addEventListener('click', () => {
    activeSlide = (activeSlide + 1) % state.slides.length;
    updateCarouselPosition();
    restartAutoplay();
  });

  const autoplayBtn = document.getElementById('autoplayToggleBtn');
  autoplayBtn.addEventListener('click', () => {
    autoplay = !autoplay;
    autoplayBtn.textContent = autoplay ? 'Pause Auto-Slide' : 'Resume Auto-Slide';
    autoplayBtn.setAttribute('aria-pressed', String(autoplay));
    restartAutoplay();
  });

  carouselShell.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
  carouselShell.addEventListener('mouseleave', restartAutoplay);

  let touchStartX = 0;
  carouselShell.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  carouselShell.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 45) {
      activeSlide = dx < 0 ? (activeSlide + 1) % state.slides.length : (activeSlide - 1 + state.slides.length) % state.slides.length;
      updateCarouselPosition();
      restartAutoplay();
    }
  });

  window.addEventListener('resize', () => requestAnimationFrame(updateCarouselPosition));

  /* ========================================================================
     7. Celebration Mini-Tasks & Surprise Letter Unlock
     ======================================================================== */
  const updateQuestUI = () => {
    const vals = Object.values(state.tasks);
    const done = vals.filter(Boolean).length;
    document.getElementById('questProgressText').textContent = `${done} of 5 tasks completed`;
    document.getElementById('questFill').style.width = `${(done / 5) * 100}%`;
    document.getElementById('heroTaskCount').textContent = `${done} / 5`;

    const setCard = (cardId, statusId, isDone, labelDone = 'Done ✓', labelPending = 'Pending') => {
      document.getElementById(cardId).classList.toggle('is-complete', isDone);
      document.getElementById(statusId).textContent = isDone ? labelDone : labelPending;
    };
    setCard('taskCardCandles', 'statusCandles', state.tasks.candles);
    setCard('taskCardBalloons', 'statusBalloons', state.tasks.balloons, '5 / 5 ✓', `${poppedCount} / 5`);
    setCard('taskCardGift', 'statusGift', state.tasks.gift);
    setCard('taskCardFlowers', 'statusFlowers', state.tasks.flowers);
    setCard('taskCardWish', 'statusWish', state.tasks.wish);

    const vault = document.getElementById('surpriseVault');
    const openBtn = document.getElementById('openSurpriseBtn');
    const seal = document.getElementById('surpriseSeal');
    const copy = document.getElementById('surpriseStatusCopy');
    const letter = document.getElementById('surpriseLetter');

    if (done === 5) {
      vault.classList.add('is-unlocked');
      seal.textContent = state.surpriseOpened ? '💌' : '✨';
      openBtn.disabled = false;
      openBtn.textContent = state.surpriseOpened ? 'Celebrate Again with Fireworks!' : 'Break the Seal & Read Letter';
      copy.textContent = state.surpriseOpened
        ? 'All 5 celebration tasks completed! Here is the golden letter dedicated to Aleema.'
        : 'All 5 tasks complete! Tap below to break the seal and unveil the grand letter.';
      if (state.surpriseOpened) letter.classList.add('show');
    } else {
      vault.classList.remove('is-unlocked');
      seal.textContent = '🔒';
      openBtn.disabled = true;
      openBtn.textContent = `Locked — ${5 - done} Task${5 - done === 1 ? '' : 's'} Left`;
    }
  };

  const completeTask = (key, message) => {
    const firstTime = !state.tasks[key];
    state.tasks[key] = true;
    saveState();
    if (firstTime) {
      showToast(message);
      const total = Object.values(state.tasks).filter(Boolean).length;
      if (total === 5) {
        setTimeout(() => {
          launchFireworks(5);
          showToast('All 5 tasks complete! Surprise Letter unlocked!');
        }, 550);
      }
    }
    updateQuestUI();
  };

  // Task 1: Candles
  const candles = Array.from(document.querySelectorAll('.candle-hit'));
  const litSet = new Set();
  const blowBtn = document.getElementById('blowCandlesBtn');

  const syncCandleButtons = () => {
    blowBtn.disabled = litSet.size === 0;
  };
  candles.forEach((c) => {
    c.addEventListener('click', () => {
      const id = c.dataset.candle;
      c.classList.remove('is-blown');
      c.classList.add('is-lit');
      litSet.add(id);
      const rect = c.getBoundingClientRect();
      burstConfetti(rect.left + rect.width / 2, rect.top, 8, 4);
      syncCandleButtons();
    });
  });
  document.getElementById('lightAllCandlesBtn').addEventListener('click', () => {
    candles.forEach((c) => {
      c.classList.remove('is-blown');
      c.classList.add('is-lit');
      litSet.add(c.dataset.candle);
    });
    syncCandleButtons();
    showToast('All candles lit! Make a wish and blow them out.');
  });
  blowBtn.addEventListener('click', () => {
    candles.forEach((c) => {
      c.classList.remove('is-lit');
      c.classList.add('is-blown');
    });
    litSet.clear();
    syncCandleButtons();
    const rect = blowBtn.getBoundingClientRect();
    burstConfetti(rect.left + rect.width / 2, rect.top - 90, 95, 11);
    completeTask('candles', 'Wish made & candles blown out! ✨');
  });

  // Task 2: Balloons
  let poppedCount = state.tasks.balloons ? 5 : 0;
  const balloonStage = document.getElementById('balloonStage');
  const renderBalloons = () => {
    balloonStage.innerHTML = '';
    poppedCount = state.tasks.balloons ? 5 : 0;
    BALLOON_WORDS.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'balloon-btn';
      if (state.tasks.balloons) {
        btn.classList.add('popped');
        btn.innerHTML = `<span class="balloon-word">${item.word}</span>`;
      } else {
        btn.setAttribute('aria-label', 'Pop balloon');
        btn.innerHTML = `
          <svg viewBox="0 0 60 76" width="60" height="76" aria-hidden="true">
            <path d="M30 58 Q28 67 32 74" stroke="var(--ink-soft)" stroke-width="1.5" fill="none"/>
            <ellipse cx="30" cy="29" rx="22" ry="26" fill="${item.color}" opacity="0.92"/>
            <ellipse cx="22" cy="19" rx="5" ry="9" fill="#ffffff" opacity="0.34" transform="rotate(-18 22 19)"/>
            <polygon points="27,54 33,54 30,59" fill="${item.color}"/>
          </svg>
        `;
        btn.addEventListener('click', () => {
          if (btn.classList.contains('popped')) return;
          btn.classList.add('popped');
          btn.innerHTML = `<span class="balloon-word">${item.word}</span>`;
          const r = btn.getBoundingClientRect();
          burstConfetti(r.left + r.width / 2, r.top + r.height / 2, 26, 7);
          poppedCount++;
          if (poppedCount >= BALLOON_WORDS.length) {
            completeTask('balloons', 'All 5 praise balloons popped! 🎈');
          } else {
            document.getElementById('statusBalloons').textContent = `${poppedCount} / 5`;
          }
        });
      }
      balloonStage.appendChild(btn);
    });
  };
  document.getElementById('resetBalloonsBtn').addEventListener('click', () => {
    state.tasks.balloons = false;
    saveState();
    renderBalloons();
    document.getElementById('statusBalloons').textContent = '0 / 5';
  });

  // Task 3: Gift Box
  let couponIdx = 0;
  const giftBtn = document.getElementById('giftBoxBtn');
  const couponReveal = document.getElementById('couponReveal');
  const showCoupon = () => {
    const c = COUPONS[couponIdx % COUPONS.length];
    document.getElementById('couponTitle').textContent = c.title;
    document.getElementById('couponDesc').textContent = c.desc;
    giftBtn.classList.add('is-open');
    couponReveal.classList.add('show');
    document.getElementById('giftBtnLabel').textContent = 'Gift Unwrapped ✓';
  };
  if (state.tasks.gift) showCoupon();
  giftBtn.addEventListener('click', () => {
    showCoupon();
    const r = giftBtn.getBoundingClientRect();
    burstConfetti(r.left + r.width / 2, r.top + 40, 75, 10);
    completeTask('gift', 'Golden birthday promise unwrapped! 🎁');
  });
  document.getElementById('nextCouponBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    couponIdx++;
    showCoupon();
    burstConfetti(cw * 0.5, ch * 0.55, 22, 6);
  });

  // Task 4: Roses, Chocolates, Cake & Flower Shower
  let toastTaps = 0;
  document.getElementById('flowerShowerBtn').addEventListener('click', () => {
    toastTaps++;
    launchPetalShower(68);
    burstConfetti(cw * 0.5, ch * 0.45, 50, 9);
    document.getElementById('toastCounterText').textContent = `Roses, chocolates & cake sent ${toastTaps} time${toastTaps === 1 ? '' : 's'}! 🌹🍫🍰`;
    completeTask('flowers', 'Sent roses, chocolates & a piece of cake! 🌹🍫🍰');
  });

  // Surprise Vault button
  document.getElementById('openSurpriseBtn').addEventListener('click', () => {
    state.surpriseOpened = true;
    saveState();
    document.getElementById('surpriseLetter').classList.add('show');
    launchFireworks(6);
    launchPetalShower(60);
    updateQuestUI();
    showToast('Cheers to our dearest Aleema! 🎆');
  });

  /* ========================================================================
     8. Wish Wall, Live Card Preview & Wish Carousel
     ======================================================================== */
  let selectedWishTheme = 'gold';
  let selectedSticker = '💐';
  let activeWishIdx = 0;
  let wishView = 'grid';

  const wishNameInput = document.getElementById('wishName');
  const wishRelationInput = document.getElementById('wishRelation');
  const wishMessageInput = document.getElementById('wishMessage');
  const previewCard = document.getElementById('wishPreviewCard');

  const updateWishPreview = () => {
    previewCard.dataset.cardTheme = selectedWishTheme;
    document.getElementById('previewSticker').textContent = selectedSticker;
    document.getElementById('previewAuthor').textContent = wishNameInput.value.trim() || 'Your Name';
    document.getElementById('previewRelation').textContent = wishRelationInput.value;
    document.getElementById('previewMessage').textContent =
      wishMessageInput.value.trim() || 'Wishing you a birthday filled with endless laughter, peace, and love.';
  };

  [wishNameInput, wishRelationInput, wishMessageInput].forEach((el) => el.addEventListener('input', updateWishPreview));
  document.querySelectorAll('[data-wish-theme]').forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedWishTheme = chip.dataset.wishTheme;
      document.querySelectorAll('[data-wish-theme]').forEach((c) => c.classList.toggle('active', c === chip));
      updateWishPreview();
    });
  });
  document.querySelectorAll('[data-sticker]').forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedSticker = chip.dataset.sticker;
      document.querySelectorAll('[data-sticker]').forEach((c) => c.classList.toggle('active', c === chip));
      updateWishPreview();
    });
  });

  const buildWishCardHTML = (w) => `
    <article class="wish-card" data-card-theme="${esc(w.theme || 'gold')}">
      <div class="wish-card-top">
        <span class="wish-sticker" aria-hidden="true">${esc(w.sticker || '💐')}</span>
        <button type="button" class="wish-delete" data-delete-wish="${esc(w.id)}" title="Remove wish" aria-label="Remove wish">✕</button>
      </div>
      <p class="wish-message">${esc(w.message)}</p>
      <div class="wish-author">${esc(w.name)}</div>
      <div class="wish-relation">${esc(w.relation || 'Family')}</div>
    </article>
  `;

  const renderWishes = () => {
    const count = state.wishes.length;
    document.getElementById('wishesCountHeading').textContent = `${count} Birthday Wish${count === 1 ? '' : 'es'}`;
    document.getElementById('heroWishCount').textContent = `${count} Wish${count === 1 ? '' : 'es'}`;

    const grid = document.getElementById('wishesGrid');
    grid.innerHTML = state.wishes.map(buildWishCardHTML).join('');
    grid.querySelectorAll('[data-delete-wish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.wishes.length <= 1) {
          showToast('Keep at least one wish on the wall!');
          return;
        }
        state.wishes = state.wishes.filter((w) => w.id !== btn.dataset.deleteWish);
        saveState();
        renderWishes();
      });
    });

    if (activeWishIdx >= count) activeWishIdx = 0;
    const container = document.getElementById('wishActiveSlideContainer');
    container.innerHTML = count ? buildWishCardHTML(state.wishes[activeWishIdx]) : '';
    container.querySelectorAll('[data-delete-wish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.wishes.length <= 1) return;
        state.wishes = state.wishes.filter((w) => w.id !== btn.dataset.deleteWish);
        saveState();
        renderWishes();
      });
    });
    document.getElementById('wishSlideIndicator').textContent = `${count ? activeWishIdx + 1 : 0} / ${count}`;
  };

  document.getElementById('wishForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = wishNameInput.value.trim();
    const message = wishMessageInput.value.trim();
    if (!name || !message) return;

    state.wishes.unshift({
      id: `w-${Date.now()}`,
      name,
      relation: wishRelationInput.value,
      theme: selectedWishTheme,
      sticker: selectedSticker,
      message
    });
    activeWishIdx = 0;
    saveState();
    renderWishes();
    e.target.reset();
    updateWishPreview();
    burstConfetti(cw * 0.5, ch * 0.45, 90, 11);
    completeTask('wish', 'Your heartfelt wish is pinned to the wall! 💖');
  });

  document.querySelectorAll('[data-wish-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wishView = btn.dataset.wishView;
      document.querySelectorAll('[data-wish-view]').forEach((b) => b.classList.toggle('active', b === btn));
      document.getElementById('wishesGrid').classList.toggle('hidden', wishView !== 'grid');
      document.getElementById('wishesCarouselView').classList.toggle('active', wishView === 'carousel');
    });
  });

  document.getElementById('wishPrevBtn').addEventListener('click', () => {
    activeWishIdx = (activeWishIdx - 1 + state.wishes.length) % state.wishes.length;
    renderWishes();
  });
  document.getElementById('wishNextBtn').addEventListener('click', () => {
    activeWishIdx = (activeWishIdx + 1) % state.wishes.length;
    renderWishes();
  });

  /* ========================================================================
     9. Modals, Fireworks Buttons & Export Wishes
     ======================================================================== */
  const openModal = (id) => document.getElementById(id).classList.add('open');
  const closeModal = (id) => document.getElementById(id).classList.remove('open');

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) bd.classList.remove('open');
    });
  });

  document.getElementById('openCustomizeBtn').addEventListener('click', () => {
    document.getElementById('cfgMomName').value = state.config.momName;
    document.getElementById('cfgMomShort').value = state.config.momShort;
    document.getElementById('cfgMilestone').value = state.config.milestone;
    document.getElementById('cfgDateLabel').value = state.config.dateLabel;
    document.getElementById('cfgLetter').value = state.config.letter;
    openModal('customizeModal');
  });

  document.getElementById('customizeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.config.momName = document.getElementById('cfgMomName').value.trim() || 'Our Dearest Aleema';
    state.config.momShort = document.getElementById('cfgMomShort').value.trim() || 'Aleema';
    state.config.milestone = document.getElementById('cfgMilestone').value.trim() || 'Celebrating You';
    state.config.dateLabel = document.getElementById('cfgDateLabel').value.trim() || 'A Day of Joy & Gratitude';
    state.config.letter = document.getElementById('cfgLetter').value.trim() || DEFAULT_LETTER;
    saveState();
    applyConfig();
    closeModal('customizeModal');
    showToast('Celebration details updated! ✨');
  });

  document.getElementById('heroFireworksBtn').addEventListener('click', () => {
    launchFireworks(5);
  });
  document.getElementById('finaleFireworksBtn').addEventListener('click', () => {
    launchFireworks(7);
    launchPetalShower(65);
    showToast('Grand Birthday Fireworks! 🎆');
  });

  const exportBtn = document.getElementById('exportWishesBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ config: state.config, wishes: state.wishes }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'aleema-birthday-wishes.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported birthday wishes JSON!');
    });
  }

  // Boot sequence
  applyTheme(state.theme, false);
  applyConfig();
  renderCarousel();
  renderBalloons();
  renderWishes();
  updateQuestUI();
  updateWishPreview();
  restartAutoplay();
})();