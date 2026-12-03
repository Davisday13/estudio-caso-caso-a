(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const counter = document.getElementById('slideCounter');
  const progressBar = document.getElementById('progressBar');
  const deck = document.getElementById('deck');

  let current = 0;
  let touchStartX = 0;
  let touchStartY = 0;

  const pad = (n) => String(n).padStart(2, '0');

  function showSlide(index, updateHash = true) {
    current = Math.max(0, Math.min(index, slides.length - 1));

    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) {
        slide.scrollTop = 0;
      }
    });

    counter.textContent = `${pad(current + 1)} / ${pad(slides.length)}`;
    progressBar.style.width = `${((current + 1) / slides.length) * 100}%`;

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === slides.length - 1;
    prevBtn.style.opacity = current === 0 ? '0.35' : '1';
    nextBtn.style.opacity = current === slides.length - 1 ? '0.35' : '1';

    if (updateHash) {
      const hash = `#slide-${current + 1}`;
      if (window.location.hash !== hash) {
        history.replaceState(null, '', hash);
      }
    }
  }

  function next() {
    if (current < slides.length - 1) showSlide(current + 1);
  }

  function prev() {
    if (current > 0) showSlide(current - 1);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      const el = document.documentElement;
      const request = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (request) request.call(el);
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
      if (exit) exit.call(document);
    }
  }

  // Buttons
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  fullscreenBtn.addEventListener('click', toggleFullscreen);

  // Keyboard
  document.addEventListener('keydown', (e) => {
    const key = e.key;

    if (key === 'ArrowRight' || key === 'ArrowDown' || key === ' ' || key === 'PageDown') {
      e.preventDefault();
      next();
    } else if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'PageUp') {
      e.preventDefault();
      prev();
    } else if (key === 'Home') {
      e.preventDefault();
      showSlide(0);
    } else if (key === 'End') {
      e.preventDefault();
      showSlide(slides.length - 1);
    } else if (key === 'f' || key === 'F') {
      e.preventDefault();
      toggleFullscreen();
    } else if (key === 'Escape') {
      // Browser handles fullscreen exit; nothing else needed.
    }
  });

  // Touch / swipe
  deck.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStartX = t.screenX;
    touchStartY = t.screenY;
  }, { passive: true });

  deck.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const dx = t.screenX - touchStartX;
    const dy = t.screenY - touchStartY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) next();
      else prev();
    }
  }, { passive: true });

  // Deep link support: #slide-3
  function slideFromHash() {
    const match = window.location.hash.match(/^#slide-(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10) - 1;
      if (!Number.isNaN(n) && n >= 0 && n < slides.length) {
        showSlide(n, false);
        return true;
      }
    }
    return false;
  }

  window.addEventListener('hashchange', () => {
    const match = window.location.hash.match(/^#slide-(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10) - 1;
      if (!Number.isNaN(n) && n >= 0 && n < slides.length && n !== current) {
        showSlide(n, false);
      }
    }
  });

  // Init
  if (!slideFromHash()) {
    showSlide(0, false);
  } else {
    // Ensure progress/counter reflect the deep-linked slide
    showSlide(current, false);
  }
})();
