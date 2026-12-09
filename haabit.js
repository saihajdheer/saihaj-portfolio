/**
 * HAABIT CASE STUDY — interactions
 * Persona tabs, journey explorer, user-flow explorer, screen showcase,
 * sticky sub-nav progress/active state, scroll reveals and swatch copy.
 * No dependencies. Loaded with defer after site-ui.js.
 */
(function () {
  'use strict';

  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ------------------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------------------ */
  function initReveals() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.hb-reveal'));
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
    var bar = document.getElementById('hbProgressBar');
    var links = document.querySelectorAll('.hb-subnav-link');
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
          link.classList.toggle('is-active', link.getAttribute('data-hb-section') === id);
        });
      });
    }, { rootMargin: '-38% 0px -52% 0px' });
    ['overview', 'problem', 'research', 'personas', 'journey', 'opportunity', 'ideation', 'architecture', 'wireframes', 'system', 'final-ui', 'reflection'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Persona tabs
     ------------------------------------------------------------------------ */
  function initPersonaTabs() {
    var tabs = document.querySelectorAll('[data-hb-tab]');
    var panels = document.querySelectorAll('[data-hb-panel]');
    if (!tabs.length || !panels.length) return;
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-hb-tab');
        tabs.forEach(function (t) {
          var on = t.getAttribute('data-hb-tab') === key;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach(function (panel) {
          var show = panel.getAttribute('data-hb-panel') === key;
          panel.classList.toggle('is-active', show);
          if (show) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', '');
          if (show) {
            panel.querySelectorAll('.hb-reveal').forEach(function (el) {
              if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible');
            });
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Journey explorer
     ------------------------------------------------------------------------ */
  var JOURNEY = {
    awareness: {
      action: 'Discovers the app via a friend or social media.',
      feel: 'Curious — warm and inviting, but still skeptical.',
      pain: 'Skeptical from past failed attempts; expects another app to abandon.',
      opp: 'A warm, low-pressure onboarding that promises flexibility from the first screen.'
    },
    onboarding: {
      action: 'Signs up, sets goals, logs a mood check-in.',
      feel: 'Hopeful — motivated, but wary of complexity.',
      pain: 'Set-up complexity; goal-setting can feel like homework.',
      opp: 'AI-generated personalized roadmap — goals become micro-tasks automatically.'
    },
    active: {
      action: 'Tracks habits, completes tasks, earns badges.',
      feel: 'Engaged — motivated by visible small progress.',
      pain: 'Notification fatigue starts creeping in.',
      opp: 'Smart notification timing & tone — encouraging, never robotic.'
    },
    disruption: {
      action: 'Misses days due to exams or a mood dip.',
      feel: 'Frustrated — feels guilt and wants to quit.',
      pain: 'Rigid streaks reset to zero; frustration turns into abandonment.',
      opp: 'Recovery mode with empathetic messaging and AI re-planning.'
    },
    discovery: {
      action: 'Uses flexible streak mode, joins the community.',
      feel: 'Relieved — supported, with momentum returning.',
      pain: 'Needs an extra push to restart after a break.',
      opp: 'Social accountability — community support and AI re-planning pull him back in.'
    }
  };

  function initJourney() {
    var phases = document.querySelectorAll('[data-hb-phase]');
    var dots = document.querySelectorAll('.hb-curve-dot');
    var fields = {
      action: document.getElementById('hbJdAction'),
      feel: document.getElementById('hbJdFeel'),
      pain: document.getElementById('hbJdPain'),
      opp: document.getElementById('hbJdOpp')
    };
    if (!phases.length || !fields.action) return;

    function select(key) {
      var data = JOURNEY[key];
      if (!data) return;
      fields.action.textContent = data.action;
      fields.feel.textContent = data.feel;
      fields.pain.textContent = data.pain;
      fields.opp.textContent = data.opp;
      phases.forEach(function (p) {
        var on = p.getAttribute('data-hb-phase') === key;
        p.classList.toggle('is-active', on);
        if (p.getAttribute('role') === 'tab') p.setAttribute('aria-selected', String(on));
      });
      dots.forEach(function (d) {
        d.classList.toggle('is-active', d.getAttribute('data-hb-phase') === key);
      });
    }
    phases.forEach(function (p) { p.addEventListener('click', function () { select(p.getAttribute('data-hb-phase')); }); });
    dots.forEach(function (d) { d.addEventListener('click', function () { select(d.getAttribute('data-hb-phase')); }); });
  }

  /* ------------------------------------------------------------------------
     User-flow explorer
     ------------------------------------------------------------------------ */
  var FLOW = {
    signup: 'Start — Sign Up / Log In. Low-pressure entry: the promise of flexibility lands before any commitment is asked.',
    goals: 'Set Goals & Preferences — ambitions like a morning routine, daily reading or exercise are captured without demanding a perfect plan.',
    mood: 'Mood Check-in (AI feature) — a two-second daily check-in. Mood becomes an input that shapes today’s plan rather than a private diary entry.',
    roadmap: 'AI Generates Roadmap (AI feature) — goals break down into micro-tasks and a timeline automatically, so starting never means facing a blank page.',
    dashboard: 'Dashboard — today’s habits, the week view and progress at a glance, built to be checked morning and night in seconds.',
    habits: 'Habits List — each habit shows its streak or today’s target, right-sized for the kind of day the user is having.',
    micro: 'Complete Micro-tasks — small, doable units of bigger goals. Finishing one visibly moves the day forward.',
    badge: 'Badge + XP (Reward) — micro-milestones earn badges and XP, celebrating small wins on ordinary days.',
    community: 'Check Community (Social) — feed, groups and challenges add accountability and quietly normalise recovery stories.',
    missed: 'Miss a Habit? (Decision) — the fork in the journey. Rigid apps reset the streak here and lose the user; HAABIT branches into recovery.',
    nudge: 'Empathetic Notification (Support) — a kind, well-timed message acknowledges the missed day instead of scolding about it.',
    flexible: 'Flexible Streak Mode — the streak bends instead of breaking, preserving the progress already made.',
    replan: 'AI Re-plans (AI feature) — the roadmap reshapes itself around the missed days, so restarting feels like continuing.',
    back: 'Back on Track (End) — the user re-engages with momentum intact. On the emotional curve, Frustrated turns into Relieved.'
  };

  function initFlow() {
    var nodes = document.querySelectorAll('[data-hb-flow]');
    var detail = document.getElementById('hbFlowDetail');
    if (!nodes.length || !detail) return;
    nodes.forEach(function (node) {
      node.addEventListener('click', function () {
        var text = FLOW[node.getAttribute('data-hb-flow')];
        if (!text) return;
        nodes.forEach(function (n) { n.classList.remove('is-active'); });
        node.classList.add('is-active');
        detail.textContent = text;
      });
    });
  }

  /* ------------------------------------------------------------------------
     Final UI screen showcase
     ------------------------------------------------------------------------ */
  function initScreenShowcase() {
    var tabs = document.querySelectorAll('[data-hb-screen-tab]');
    var screens = document.querySelectorAll('[data-hb-screen]');
    var notes = document.querySelectorAll('[data-hb-notes]');
    var row = document.getElementById('hbMockupRow');
    if (!tabs.length || !screens.length) return;

    function select(key, scrollToScreen) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-hb-screen-tab') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      screens.forEach(function (s) {
        var on = s.getAttribute('data-hb-screen') === key;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-pressed', String(on));
        if (on && scrollToScreen && row) {
          var target = s.offsetLeft - row.offsetLeft - Math.max(0, (row.clientWidth - s.offsetWidth) / 2);
          row.scrollTo({ left: Math.max(0, target), behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      });
      notes.forEach(function (n) {
        var show = n.getAttribute('data-hb-notes') === key;
        n.classList.toggle('is-active', show);
        if (show) n.removeAttribute('hidden'); else n.setAttribute('hidden', '');
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        select(tab.getAttribute('data-hb-screen-tab'), true);
      });
    });
    screens.forEach(function (screen) {
      screen.addEventListener('click', function () {
        select(screen.getAttribute('data-hb-screen'), false);
      });
      screen.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          select(screen.getAttribute('data-hb-screen'), false);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Palette click-to-copy
     ------------------------------------------------------------------------ */
  function initSwatches() {
    var swatches = document.querySelectorAll('[data-hb-hex]');
    var feedback = document.getElementById('hbSwatchFeedback');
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
          say('Copied ' + text + ' to your clipboard. ♡');
        }, function () { say('HAABIT yellow family — ' + text); });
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
        say('Copied ' + text + ' to your clipboard. ♡');
      } catch (e) {
        say('HAABIT yellow family — ' + text);
      }
      document.body.removeChild(ta);
    }
    swatches.forEach(function (sw) {
      sw.addEventListener('click', function () { copyText(sw.getAttribute('data-hb-hex')); });
    });
  }

  function init() {
    initReveals();
    initSubNav();
    initPersonaTabs();
    initJourney();
    initFlow();
    initScreenShowcase();
    initSwatches();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
