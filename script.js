(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ============================================
     PAGE LOAD SEQUENCE
  ============================================ */
  function initLoadSequence() {
    document.getElementById('navbar').classList.add('is-ready');
    document.querySelector('.hero').classList.add('is-ready');
  }

  /* ============================================
     NAVIGATION — active link highlight not required,
     but smooth-scroll already handled via CSS scroll-behavior.
     Close mobile menu on nav click handled below.
  ============================================ */

  /* ============================================
     MOBILE MENU
  ============================================ */
  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('mobileMenu');
    if (!hamburger || !menu) return;

    const open = () => {
      menu.classList.add('is-open');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('menu-open');
    };
    const close = () => {
      menu.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Open menu');
      document.body.classList.remove('menu-open');
    };

    hamburger.addEventListener('click', () => {
      menu.classList.contains('is-open') ? close() : open();
    });

    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', close);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) close();
    });
  }

  /* ============================================
     SCROLL REVEAL
  ============================================ */
  function initScrollReveal() {
    const targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    if (reducedMotion) {
      targets.forEach(t => t.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(t => observer.observe(t));
  }

  /* ============================================
     COUNTER ANIMATION
  ============================================ */
  function initCounters() {
    const counters = document.querySelectorAll('.stat__num');
    if (!counters.length) return;

    const animateCounter = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      if (reducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 1600;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
  }

  /* ============================================
     MOUSE PARALLAX (hero visual only)
  ============================================ */
  function initParallax() {
    const visual = document.getElementById('parallaxVisual');
    if (!visual || reducedMotion || isTouch) return;

    const layers = Array.from(visual.querySelectorAll('[data-depth]'));
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
    let rafId = null;

    const onMove = (e) => {
      const rect = visual.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetX = (e.clientX - cx) / rect.width;
      targetY = (e.clientY - cy) / rect.height;
    };

    const render = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      layers.forEach(layer => {
        const depth = parseFloat(layer.getAttribute('data-depth')) || 4;
        const x = currentX * depth;
        const y = currentY * depth;
        layer.style.setProperty('--px', `${x}px`);
        layer.style.setProperty('--py', `${y}px`);
        layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(render);
  }

  /* ============================================
     SCROLL PROGRESS
  ============================================ */
  function initScrollProgress() {
    const bar = document.getElementById('scrollProgressBar');
    if (!bar) return;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + '%';
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ============================================
     CUSTOM CURSOR
  ============================================ */
  function initCursor() {
    const cursor = document.getElementById('cursor');
    if (!cursor || isTouch || reducedMotion) return;

    const dot = cursor.querySelector('.cursor__dot');
    const ring = cursor.querySelector('.cursor__ring');
    let ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    }, { passive: true });

    const renderRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
      requestAnimationFrame(renderRing);
    };
    requestAnimationFrame(renderRing);

    const interactive = document.querySelectorAll('a, button, .service-card, .project-card');
    interactive.forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-active'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-active'));
    });
  }

  /* ============================================
     BACKGROUND PARTICLES
  ============================================ */
  function initParticles() {
    const container = document.getElementById('bgParticles');
    if (!container || reducedMotion) return;

    const count = window.innerWidth < 768 ? 12 : 26;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.top = Math.random() * 100 + '%';
      p.style.animationDuration = (10 + Math.random() * 14) + 's';
      p.style.animationDelay = (Math.random() * 10) + 's';
      frag.appendChild(p);
    }
    container.appendChild(frag);
  }

  /* ============================================
     INIT
  ============================================ */
  document.addEventListener('DOMContentLoaded', () => {
    initLoadSequence();
    initMobileMenu();
    initScrollReveal();
    initCounters();
    initParallax();
    initScrollProgress();
    initCursor();
    initParticles();
  });
})();
