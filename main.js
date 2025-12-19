/* =========================================================
   Kendall Castro, CPA — Sample Website Script
   ========================================================= */

(function () {
  const qs = (s, el=document) => el.querySelector(s);
  const qsa = (s, el=document) => Array.from(el.querySelectorAll(s));

  // Year
  const yearEl = qs('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav
  const navToggle = qs('#navToggle');
  const siteNav = qs('#siteNav');

  if (navToggle && siteNav) {
    const closeNav = () => {
      siteNav.classList.remove('nav--open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('nav--open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close when clicking a link
    qsa('a', siteNav).forEach((a) => a.addEventListener('click', closeNav));

    // Close on ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });
  }

  // Animated counters (for the "example" metrics)
  const counters = qsa('[data-count]');
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function animateCounter(el) {
    const target = Number(el.getAttribute('data-count') || 0);
    const duration = 900;
    const start = performance.now();

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const value = Math.floor(target * easeOut(p));
      el.textContent = String(value);
      if (p < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && counters.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach((c) => io.observe(c));
  } else {
    counters.forEach((c) => (c.textContent = c.getAttribute('data-count')));
  }

  // Testimonial carousel controls
  const carousel = qs('#testimonialCarousel');
  if (carousel) {
    const track = qs('.carousel__track', carousel);
    const items = qsa('.quote', carousel);
    const prev = qs('[data-carousel="prev"]', carousel);
    const next = qs('[data-carousel="next"]', carousel);

    let index = 0;

    function itemsPerView() {
      if (window.matchMedia('(max-width: 720px)').matches) return 1;
      if (window.matchMedia('(max-width: 980px)').matches) return 2;
      return 3;
    }

    function update() {
      const perView = itemsPerView();
      const maxIndex = Math.max(0, items.length - perView);
      index = Math.min(index, maxIndex);

      const itemWidth = items[0].getBoundingClientRect().width;
      const gap = 14; // matches CSS gap
      const x = (itemWidth + gap) * index;
      track.style.transform = `translateX(${-x}px)`;

      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === maxIndex;
    }

    function go(delta) {
      index = Math.max(0, index + delta);
      update();
    }

    prev && prev.addEventListener('click', () => go(-1));
    next && next.addEventListener('click', () => go(1));
    window.addEventListener('resize', update);

    // Initial
    update();
  }

  // Contact form: basic validation + mailto (static site)
  const form = qs('#contactForm');
  const status = qs('#formStatus');

  function setStatus(msg) {
    if (status) status.textContent = msg || '';
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      setStatus('');

      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const topic = String(fd.get('topic') || '').trim();
      const message = String(fd.get('message') || '').trim();

      if (!name || !email || !topic || !message) {
        setStatus('Please complete all fields.');
        return;
      }
      if (!isEmail(email)) {
        setStatus('Please enter a valid email address.');
        return;
      }

      const subject = encodeURIComponent(`Consultation request: ${topic}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`
      );

      // Update this to Kendall's real inbox:
      const to = 'hello@castrocpa.com';
      const mailto = `mailto:${to}?subject=${subject}&body=${body}`;

      setStatus('Opening your email client...');
      window.location.href = mailto;
      form.reset();
      setTimeout(() => setStatus(''), 2500);
    });
  }
})();
