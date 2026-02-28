(() => {
  const SELECTOR = '[data-st4rt-hero]';

  function safeJSON(text) {
    try { return JSON.parse(text); } catch (e) { return null; }
  }

  function setOptionalHTML(el, html) {
    if (!el) return;
    const hasContent = Boolean(html && String(html).trim());
    el.innerHTML = hasContent ? html : '';
    el.classList.toggle('is-hidden', !hasContent);
  }

  function setOptionalButton(btnEl, text, url) {
    if (!btnEl) return;
    const hasContent = Boolean(text && String(text).trim() && url);

    if (!hasContent) {
      btnEl.textContent = '';
      btnEl.removeAttribute('href');
      btnEl.classList.add('is-hidden');
      return;
    }

    btnEl.textContent = text;
    btnEl.href = url;
    btnEl.classList.remove('is-hidden');
  }

  function initHero(root) {
    const id = root.getAttribute('data-section-id');
    const dataEl = document.getElementById(`st4rt-hero-data-${id}`);
    if (!dataEl) return;

    const slides = safeJSON(dataEl.textContent);
    if (!slides || !slides.length) return;

    const kickerEl = root.querySelector('[data-kicker]');
    const titleEl = root.querySelector('[data-title]');
    const subtitleEl = root.querySelector('[data-subtitle]');
    const btnEl = root.querySelector('[data-btn]');

    const autoplay = (root.getAttribute('data-autoplay') || 'true') === 'true';
    const loopSlides = (root.getAttribute('data-loop') || 'true') === 'true';

    let index = 0;
    let timer = null;
    let inView = false;

    const stopTimer = () => {
      if (timer) window.clearTimeout(timer);
      timer = null;
    };

    const scheduleNext = (ms) => {
      stopTimer();
      if (!autoplay || !inView || slides.length <= 1) return;

      let duration = Number(ms || 6000);
      if (duration < 1500) duration = 1500;
      timer = window.setTimeout(next, duration);
    };

    function render(i) {
      const s = slides[i];
      if (!s) return;

      root.classList.remove('is-anim-in');
      window.requestAnimationFrame(() => {
        setOptionalHTML(kickerEl, s.kicker);
        setOptionalHTML(titleEl, s.title);
        setOptionalHTML(subtitleEl, s.subtitle);
        setOptionalButton(btnEl, s.button_text, s.button_url);

        root.classList.add('is-anim-in');
        scheduleNext(s.duration_ms);
      });
    }

    function next() {
      index += 1;
      if (index >= slides.length) {
        if (!loopSlides) {
          stopTimer();
          return;
        }
        index = 0;
      }
      render(index);
    }

    const onEnterView = () => {
      inView = true;
      render(index);
    };

    const onExitView = () => {
      inView = false;
      stopTimer();
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) onEnterView();
          else onExitView();
        });
      }, { root: null, threshold: 0.25 });

      io.observe(root);
    } else {
      onEnterView();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) onExitView();
      else if (inView) onEnterView();
    });
  }

  function boot() {
    document.querySelectorAll(SELECTOR).forEach(initHero);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
