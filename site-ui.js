/**
 * SAIHAJ DHEER - SHARED SITE UI
 * Reusable floating navbar, active-page states and multilingual homepage loader.
 * No dependencies. Loaded with defer on every page.
 */

(function () {
  'use strict';

  var SEEN_KEY = 'sd-greeting-seen-v1';
  var root = document.documentElement;
  var fileName = (window.location.pathname.split('/').pop() || '').toLowerCase();
  var isHomePage = fileName === '' || fileName === 'index.html' || fileName === 'saihaj_portfolio_mobile.html';
  // Any case-study page (dyslexai / haabit / saathicare / helpsters /
  // eventastic / asmun, and future ones) highlights "Projects" in the navbar.
  var isCaseStudyPage = fileName.indexOf('_case_study') !== -1;

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ------------------------------------------------------------------------
     Legacy navigation cleanup
     ------------------------------------------------------------------------ */

  function markLegacyNavigation() {
    var selectors = [
      { selector: '.about-nav', className: 'sd-legacy-nav' },
      { selector: '#main > nav', className: 'sd-legacy-nav' },
      { selector: 'body > nav', className: 'sd-legacy-nav' },
      { selector: '#mobileMenuOverlay', className: 'sd-legacy-overlay' }
    ];

    selectors.forEach(function (item) {
      document.querySelectorAll(item.selector).forEach(function (el) {
        if (el.classList.contains('sd-nav') || el.closest('.sd-nav')) return;
        el.classList.add(item.className);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Navbar
     ------------------------------------------------------------------------ */

  function getContactHref() {
    if (document.getElementById('connect')) return '#connect';
    if (document.getElementById('contact')) return '#contact';
    return 'index.html#contact';
  }

  function buildNavbar() {
    if (document.querySelector('.sd-nav')) return;

    document.body.classList.add('sd-has-nav');

    var contactHref = getContactHref();
    var links = [
      { key: 'home', label: 'Home', href: isHomePage ? '#home' : 'index.html' },
      { key: 'projects', label: 'Projects', href: isHomePage ? '#projects' : 'index.html#projects' },
      { key: 'about', label: 'About', href: isHomePage ? '#about' : 'index.html#about' },
      { key: 'playground', label: 'Playground', href: isHomePage ? '#playground' : 'index.html#playground' }
    ];

    var linkMarkup = links.map(function (link) {
      return '<a class="sd-nav-link" data-nav-key="' + link.key + '" href="' + link.href + '">' + link.label + '</a>';
    }).join('');

    var nav = document.createElement('nav');
    nav.className = 'sd-nav';
    nav.setAttribute('aria-label', 'Primary');
    nav.innerHTML =
      '<div class="sd-nav-shell">' +
        '<a class="sd-brand" href="' + (isHomePage ? '#home' : 'index.html') + '" aria-label="Saihaj Dheer - home">' +
          '<span class="sd-brand-mark">' +
            '<picture>' +
              '<source type="image/webp" srcset="assets/Saihaj-logo-128.webp 1x, assets/Saihaj-logo-256.webp 2x">' +
              '<img src="assets/Saihaj%20logo.png" alt="" width="32" height="32">' +
            '</picture>' +
          '</span>' +
        '</a>' +
        '<div class="sd-nav-menu" id="sdNavMenu">' +
          linkMarkup +
          '<a class="sd-cta sd-cta-mobile" href="' + contactHref + '">Get in Touch' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>' +
          '</a>' +
        '</div>' +
        '<div class="sd-nav-actions">' +
          '<a class="sd-cta sd-cta-desktop" href="' + contactHref + '">Get in Touch' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>' +
          '</a>' +
          '<button class="sd-menu-toggle" id="sdMenuToggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="sdNavMenu">' +
            '<span></span><span></span><span></span>' +
          '</button>' +
        '</div>' +
      '</div>';

    var scrim = document.createElement('div');
    scrim.className = 'sd-nav-scrim';
    scrim.id = 'sdNavScrim';
    scrim.setAttribute('aria-hidden', 'true');

    var skipLink = document.querySelector('body > .skip-link');
    var referenceNode = skipLink ? skipLink.nextSibling : document.body.firstChild;
    document.body.insertBefore(scrim, referenceNode);
    document.body.insertBefore(nav, referenceNode);

    var toggle = nav.querySelector('#sdMenuToggle');
    var menu = nav.querySelector('#sdNavMenu');

    function setMenu(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      scrim.classList.toggle('is-visible', open);
      document.body.classList.toggle('sd-menu-open', open);
    }

    function setActive(key) {
      nav.querySelectorAll('.sd-nav-link').forEach(function (link) {
        var active = link.getAttribute('data-nav-key') === key;
        link.classList.toggle('is-active', active);
        if (active) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    toggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    scrim.addEventListener('click', function () {
      setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (window.innerWidth > 900 || !nav.classList.contains('is-open')) return;
      if (!nav.contains(event.target)) setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && nav.classList.contains('is-open')) setMenu(false);
    });

    window.addEventListener('scroll', function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 8);
    }, { passive: true });

    var initialKey = isCaseStudyPage ? 'projects' : 'home';
    if (isHomePage) {
      if (window.location.hash === '#projects') initialKey = 'projects';
      if (window.location.hash === '#about') initialKey = 'about';
      if (window.location.hash === '#playground') initialKey = 'playground';
    }
    setActive(initialKey);

    if (!isHomePage) return;

    var sections = [
      { key: 'home', el: document.getElementById('home') },
      { key: 'projects', el: document.getElementById('projects') },
      { key: 'about', el: document.getElementById('about') },
      { key: 'playground', el: document.getElementById('playground') }
    ].filter(function (item) { return !!item.el; });

    if (!sections.length) return;

    var currentKey = initialKey;
    var scheduled = false;

    function updateActiveSection() {
      var mainEl = document.getElementById('main');
      if (mainEl && window.getComputedStyle(mainEl).display === 'none') return;

      var navLine = window.innerWidth <= 900 ? 84 : 92;
      var key = sections[0].key;

      sections.forEach(function (item) {
        if (item.el.getBoundingClientRect().top <= navLine) key = item.key;
      });

      if (window.scrollY > 2 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
        key = 'playground';
      }

      if (key !== currentKey) {
        currentKey = key;
        setActive(key);
      }
    }

    function requestSectionUpdate() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        updateActiveSection();
      });
    }

    window.addEventListener('scroll', requestSectionUpdate, { passive: true });
    window.addEventListener('resize', requestSectionUpdate);
    window.addEventListener('hashchange', requestSectionUpdate);
    window.addEventListener('load', requestSectionUpdate);
    window.addEventListener('sd-content-ready', requestSectionUpdate);
    window.setTimeout(requestSectionUpdate, 150);
    updateActiveSection();
  }

  /* ------------------------------------------------------------------------
     Multilingual loader
     ------------------------------------------------------------------------ */

  function initLoader() {
    var splash = document.getElementById('splash');
    if (!splash) return;

    var main = document.getElementById('main');
    var seen = false;

    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === '1';
    } catch (error) {
      seen = false;
    }

    function showPage() {
      splash.style.display = 'none';
      splash.setAttribute('aria-hidden', 'true');
      if (main) main.style.display = 'block';
      root.classList.add('sd-loader-skip');
      root.classList.remove('sd-loader-active');
      window.dispatchEvent(new Event('sd-content-ready'));
    }

    if (seen || prefersReducedMotion() || root.classList.contains('sd-loader-skip')) {
      showPage();
      return;
    }

    var stage = document.getElementById('sdLoaderStage');
    var dots = splash.querySelectorAll('.sd-loader-dots i');
    if (!stage) {
      showPage();
      return;
    }

    var greetings = [
      { word: 'Hello!', lang: 'en', language: 'English' },
      { word: '\u0928\u092e\u0938\u094d\u0924\u0947!', lang: 'hi', language: 'Hindi' },
      { word: '\u0a38\u0a24\u0a3f \u0a38\u0a4d\u0a30\u0a40 \u0a05\u0a15\u0a3e\u0a32!', lang: 'pa', language: 'Punjabi' },
      { word: 'Hallo!', lang: 'de', language: 'German' }
    ];

    stage.innerHTML = greetings.map(function (greeting) {
      return '<div class="sd-loader-greeting">' +
        '<span class="sd-loader-word" lang="' + greeting.lang + '">' + greeting.word + '</span>' +
        '<span class="sd-loader-lang">' + greeting.language + '</span>' +
      '</div>';
    }).join('');

    var greetingsNodes = stage.querySelectorAll('.sd-loader-greeting');
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;

      try {
        window.sessionStorage.setItem(SEEN_KEY, '1');
      } catch (error) {
        /* Session storage can be unavailable in strict privacy modes. */
      }

      splash.classList.add('is-leaving');
      if (main) main.style.display = 'block';
      root.classList.remove('sd-loader-active');
      window.dispatchEvent(new Event('sd-content-ready'));

      if (window.location.hash) {
        window.requestAnimationFrame(function () {
          var hashTarget = document.getElementById(window.location.hash.slice(1));
          if (hashTarget) hashTarget.scrollIntoView();
        });
      }

      window.setTimeout(function () {
        splash.style.display = 'none';
        splash.setAttribute('aria-hidden', 'true');
      }, 760);
    }

    function showGreeting(index) {
      if (finished) return;

      if (index >= greetingsNodes.length) {
        finish();
        return;
      }

      if (dots[index]) dots[index].classList.add('is-on');

      var node = greetingsNodes[index];
      node.classList.add('is-in');

      window.setTimeout(function () {
        node.classList.remove('is-in');
        node.classList.add('is-out');

        window.setTimeout(function () {
          showGreeting(index + 1);
        }, 255);
      }, 645);
    }

    root.classList.add('sd-loader-active');
    if (main) main.style.display = 'none';
    window.setTimeout(function () {
      showGreeting(0);
    }, 160);

    /* Safety net: never trap the page behind the loader. */
    window.setTimeout(function () {
      finish();
    }, 6200);
  }

  /* ------------------------------------------------------------------------
     Life-beyond polaroid carousel — shared by the About page and the
     homepage About Me section. Auto-marquee + drag/swipe/keyboard.
     Markup/styles: see life-carousel.css (.lc-viewport > .lc-track > .lc-set x2)
     ------------------------------------------------------------------------ */
  function initLifeCarousels() {
    var viewports = document.querySelectorAll('.lc-viewport');
    if (!viewports.length) return;

    var reduced = prefersReducedMotion();

    viewports.forEach(function (viewport) {
      var track = viewport.querySelector('.lc-track');
      if (!track) return;
      var set = track.querySelector('.lc-set');

      var offset = 0;
      var speed = 45; /* px per second */
      var hover = false;
      var drag = false;
      var lastX = 0;
      var lastT = 0;

      function apply() {
        var w = set ? set.offsetWidth : 0;
        if (w > 0) offset = ((offset % w) + w) % w;
        track.style.transform = 'translate3d(' + (-offset) + 'px,0,0)';
      }

      function tick(ts) {
        if (lastT) {
          var dt = Math.min(100, ts - lastT) / 1000;
          if (!hover && !drag && !reduced && !document.hidden) {
            offset += speed * dt;
          }
          apply();
        }
        lastT = ts;
        window.requestAnimationFrame(tick);
      }
      window.requestAnimationFrame(tick);

      viewport.addEventListener('mouseenter', function () { hover = true; });
      viewport.addEventListener('mouseleave', function () { hover = false; });
      viewport.addEventListener('focusin', function () { hover = true; });
      viewport.addEventListener('focusout', function () { hover = false; });

      viewport.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        drag = true;
        lastX = e.clientX;
        viewport.classList.add('is-dragging');
        try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });
      viewport.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var dx = e.clientX - lastX;
        lastX = e.clientX;
        offset -= dx;
        apply();
      });
      function endDrag() {
        drag = false;
        viewport.classList.remove('is-dragging');
      }
      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);

      viewport.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { offset += 120; apply(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft') { offset -= 120; apply(); e.preventDefault(); }
      });

      window.addEventListener('resize', apply);
    });
  }

  /* ------------------------------------------------------------------------
     Let's Connect — bag tools pop out around the tote on hover/focus.
     CSS handles :hover/:focus-visible; this adds a JS fallback class
     (pointerenter/focus) plus tap-to-toggle for touch, so the badges
     reliably appear everywhere. Markup: .connect-visual > .home-bag-tool
     ------------------------------------------------------------------------ */
  function initConnectBagTools() {
    var visuals = document.querySelectorAll('[data-connect-bag]');
    if (!visuals.length) return;

    visuals.forEach(function (visual) {
      function setOn(on) {
        visual.classList.toggle('is-hovered', on);
        visual.setAttribute('aria-expanded', on ? 'true' : 'false');
      }
      function toggle() {
        setOn(!visual.classList.contains('is-hovered'));
      }

      visual.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return; /* touch uses tap-to-toggle below */
        setOn(true);
      });
      visual.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'touch') return;
        setOn(false);
      });
      visual.addEventListener('focus', function () { setOn(true); });
      visual.addEventListener('blur', function () { setOn(false); });

      /* Tap/click toggles only on devices without a real hover */
      visual.addEventListener('click', function () {
        if (window.matchMedia && window.matchMedia('(hover: none)').matches) toggle();
      });
      visual.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        else if (e.key === 'Escape') setOn(false);
      });
    });
  }

  ready(function () {
    markLegacyNavigation();
    buildNavbar();
    initLoader();
    initLifeCarousels();
    initConnectBagTools();
  });
})();
