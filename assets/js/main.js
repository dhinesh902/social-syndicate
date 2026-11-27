/* ============================================================
   SOCIAL SYNDICATE - Global JavaScript
   Smooth scroll, nav, animations, cursor, page transitions
   ============================================================ */

'use strict';

// -- Utility --
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

// -- DOM Ready --
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollProgress();
  initRevealAnimations();
  initCursor();
  initFAQ();
  initCounters();
  initPageTransition();
  initActiveNav();
  markNavActive();
});

// -- NAV --
function initNav() {
  const nav = $('.nav');
  if (!nav) return;

  // Scroll state
  const updateNav = () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  // Mobile hamburger
  const hamburger = $('.nav__hamburger');
  const mobileMenu = $('.nav__mobile');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });

    // Close on link click
    $$('.nav__mobile .nav__link, .nav__mobile .nav__cta').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }
}

// -- MARK ACTIVE NAV LINK --
function markNavActive() {
  const path = window.location.pathname;
  const page = path.split('/').pop().replace('.html', '') || 'index';
  
  $$('.nav__link, .nav__mobile .nav__link').forEach(link => {
    const href = link.getAttribute('href') || '';
    const hrefPage = href.split('/').pop().replace('.html', '') || 'index';
    
    // Check for exact match or if we're on the same page
    if (hrefPage === page || (page === 'index' && hrefPage === '') ||
        (href.includes(page) && page !== 'index')) {
      link.classList.add('active');
    }
  });
}

// -- SCROLL PROGRESS --
function initScrollProgress() {
  const bar = $('.scroll-progress');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${pct})`;
  }, { passive: true });
}

// -- REVEAL ANIMATIONS --
function initRevealAnimations() {
  const reveals = $$('.reveal');
  if (!reveals.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  reveals.forEach(el => io.observe(el));
}

// -- CUSTOM CURSOR --
function initCursor() {
  if (window.innerWidth < 1024) return; // Skip on mobile

  const cursor = document.createElement('div');
  const ring = document.createElement('div');
  cursor.className = 'cursor';
  ring.className = 'cursor-ring';
  document.body.append(cursor, ring);

  let mx = 0, my = 0, rx = 0, ry = 0;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Smooth ring with rAF
  const animRing = () => {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  };
  animRing();

  // Hover effect
  document.addEventListener('mouseover', e => {
    if (e.target.closest('a, button, .portfolio-card, .work-card, .service-cell')) {
      cursor.style.width = '20px';
      cursor.style.height = '20px';
      cursor.style.background = 'var(--accent-glow)';
      ring.style.width = '50px';
      ring.style.height = '50px';
    } else {
      cursor.style.width = '10px';
      cursor.style.height = '10px';
      cursor.style.background = 'var(--ink)';
      ring.style.width = '36px';
      ring.style.height = '36px';
    }
  });
}

// -- FAQ ACCORDION --
function initFAQ() {
  $$('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      
      // Close all
      $$('.faq-item.open').forEach(el => el.classList.remove('open'));
      
      // Open clicked if was closed
      if (!isOpen) item.classList.add('open');
    });
  });
}

// -- COUNTERS (number count-up) --
function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1600;
      const start = performance.now();

      const update = (now) => {
        const elapsed = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (elapsed < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => io.observe(el));
}

// -- PAGE TRANSITION --
function initPageTransition() {
  const overlay = $('.page-transition');
  if (!overlay) return;

  // Animate in on load
  document.body.classList.add('page-loaded');

  // Transition out on link click
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || 
        href.startsWith('tel:') || href.startsWith('http') || 
        anchor.target === '_blank') return;

    e.preventDefault();

    overlay.style.transition = 'transform 0.4s cubic-bezier(0.65, 0, 0.35, 1)';
    overlay.style.transformOrigin = 'top';
    overlay.style.transform = 'scaleY(1)';

    setTimeout(() => {
      window.location.href = href;
    }, 400);
  });
}

// -- ACTIVE NAV on scroll (for single-page sections) --
function initActiveNav() {
  // Only on pages with anchor sections
  const sections = $$('section[id]');
  if (!sections.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$('.nav__link').forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin: '-50% 0px -50% 0px' });

  sections.forEach(s => io.observe(s));
}

// -- MARQUEE pause on hover --
document.addEventListener('DOMContentLoaded', () => {
  $$('.marquee-inner').forEach(el => {
    el.addEventListener('mouseenter', () => el.style.animationPlayState = 'paused');
    el.addEventListener('mouseleave', () => el.style.animationPlayState = 'running');
  });
});

// -- CINEMATIC ENHANCEMENTS: Parallax, Spotlight, Filters, Forms --
document.addEventListener('DOMContentLoaded', () => {
  initHeroParallax();
  initSpotlightCards();
  initFilters();
  initForms();
  addCinematicGrain();
});

function addCinematicGrain() {
  if ($('.cinematic-grain')) return;
  const grain = document.createElement('div');
  grain.className = 'cinematic-grain';
  grain.setAttribute('aria-hidden', 'true');
  document.body.appendChild(grain);
}

function initHeroParallax() {
  const hero = $('.hero');
  const canvasWrap = $('.hero__canvas-wrap');
  const orbs = $$('.hero__orb');
  if (!hero || (!canvasWrap && !orbs.length) || window.innerWidth < 1024) return;

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    if (canvasWrap) {
      canvasWrap.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    }
    orbs.forEach((orb, idx) => {
      const factor = (idx + 1) * 18;
      orb.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
    });
  });

  hero.addEventListener('mouseleave', () => {
    if (canvasWrap) canvasWrap.style.transform = 'rotateY(0deg) rotateX(0deg)';
  });
}

function initSpotlightCards() {
  $$('.service-cell, .why-item, .work-card, .blog-card, .testimonial-card').forEach(card => {
    card.classList.add('spotlight-card');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });
}

function initFilters() {
  const filterGroups = $$('.portfolio-filter');
  filterGroups.forEach(group => {
    const buttons = $$('.filter-btn', group);
    const container = group.nextElementSibling;
    if (!container) return;

    const items = $$('[data-category]', container);
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        const filter = (btn.dataset.filter || btn.textContent).trim().toLowerCase();
        items.forEach(item => {
          const cats = (item.dataset.category || '').toLowerCase();
          const match = filter === 'all' || cats.includes(filter);
          item.style.display = match ? '' : 'none';
        });
      });
    });
  });
}

function showToast(message) {
  let toast = $('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span aria-hidden="true">*</span><span>${message}</span>`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

function initForms() {
  $$('form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Thank you! Your message has been received. We will respond within 24 hours.');
      form.reset();
    });
  });

  // Newsletter button outside form if any
  $$('.btn').forEach(btn => {
    if (btn.textContent.trim().startsWith('Subscribe')) {
      btn.addEventListener('click', (e) => {
        const input = btn.parentElement?.querySelector('input[type="email"]');
        if (input && input.value.trim()) {
          e.preventDefault();
          showToast('Subscribed to Social Syndicate Insights!');
          input.value = '';
        }
      });
    }
  });
}

// -- RESPONSIVE UX: Close mobile drawer on Escape or desktop resize --
document.addEventListener('DOMContentLoaded', () => {
  const hamburger = $('.nav__hamburger');
  const mobileMenu = $('.nav__mobile');
  if (!hamburger || !mobileMenu) return;

  const closeMenu = () => {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && mobileMenu.classList.contains('open')) {
      closeMenu();
    }
  }, { passive: true });
});
