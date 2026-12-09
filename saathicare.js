/**
 * SAATHICARE CASE STUDY — interactions
 * Scroll reveals, sticky sub-nav progress/active state, palette click-to-copy
 * and a simple screen gallery lightbox. No dependencies.
 * Loaded with defer after site-ui.js.
 */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ------------------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------------------ */
  function initReveals() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.sc-reveal'));
    if (!items.length) return;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------------
     Sticky sub-nav: reading progress + active section
     ------------------------------------------------------------------------ */
  function initSubNav() {
    var bar = document.getElementById('scProgressBar');
    var links = document.querySelectorAll('.sc-subnav-link');
    if (!bar && !links.length) return;

    var ticking = false;
    function updateProgress() {
      ticking = false;
      if (!bar) return;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct + '%';
    }
    function requestProgress() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    }
    window.addEventListener('scroll', requestProgress, { passive: true });
    window.addEventListener('resize', requestProgress);
    updateProgress();

    if (!('IntersectionObserver' in window)) return;
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        links.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('data-sc-section') === id);
        });
      });
    }, { rootMargin: '-38% 0px -52% 0px' });
    ['overview', 'problem', 'solution', 'records', 'family', 'system', 'screens', 'reflection'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Palette click-to-copy
     ------------------------------------------------------------------------ */
  function initSwatches() {
    var swatches = document.querySelectorAll('[data-sc-hex]');
    var feedback = document.getElementById('scSwatchFeedback');
    if (!swatches.length) return;
    var timer = null;
    var defaultText = feedback ? feedback.textContent : '';

    function say(text) {
      if (!feedback) return;
      feedback.textContent = text;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { feedback.textContent = defaultText; }, 2600);
    }
    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          say('Copied ' + text + ' to your clipboard.');
        }, function () { say('SaathiCare blue family — ' + text); });
        return;
      }
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        say('Copied ' + text + ' to your clipboard.');
      } catch (e) {
        say('SaathiCare blue family — ' + text);
      }
      document.body.removeChild(ta);
    }
    swatches.forEach(function (sw) {
      sw.addEventListener('click', function () { copyText(sw.getAttribute('data-sc-hex')); });
    });
  }

  /* ------------------------------------------------------------------------
     Screen gallery lightbox
     ------------------------------------------------------------------------ */
  function initLightbox() {
    var triggers = document.querySelectorAll('[data-sc-lightbox]');
    var box = document.getElementById('scLightbox');
    if (!triggers.length || !box) return;
    var img = box.querySelector('.sc-lightbox-img');
    var caption = box.querySelector('.sc-lightbox-caption');
    var closeBtn = box.querySelector('.sc-lightbox-close');
    var lastFocus = null;

    function open(trigger) {
      var full = trigger.getAttribute('data-sc-lightbox');
      if (full) img.src = full;
      img.alt = trigger.alt || '';
      var cap = trigger.closest('figure') ? trigger.closest('figure').querySelector('figcaption') : null;
      caption.textContent = cap ? cap.textContent.replace(/\s+/g, ' ').trim() : (trigger.alt || '');
      lastFocus = document.activeElement;
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }
    function close() {
      box.hidden = true;
      document.body.style.overflow = '';
      if (img) img.removeAttribute('src');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    triggers.forEach(function (t) {
      t.addEventListener('click', function () { open(t); });
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    box.addEventListener('click', function (ev) { if (ev.target === box) close(); });
    document.addEventListener('keydown', function (ev) {
      if (!box.hidden && ev.key === 'Escape') close();
    });
  }

  function init() {
    initReveals();
    initSubNav();
    initSwatches();
    initLightbox();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
