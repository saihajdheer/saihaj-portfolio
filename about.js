/**
 * SAIHAJ DHEER — ABOUT PAGE SCRIPT
 * - Sticky nav + mobile menu
 * - Scroll reveal
 * - Interactive "What's in my bag?" opening interaction with floating tools
 * - Scrapbook gallery video toggle
 * - Digital guestbook: brush / eraser / multiline text / stamps / undo / clear
 * - Secure submit to /api/send-drawing (no credentials in frontend)
 */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  /* ═══════════════════════════════════════════════════════════════
     NAV
     ═══════════════════════════════════════════════════════════════ */
  var nav = document.getElementById('aboutNav');
  var navToggle = document.getElementById('navToggle');
  var navMenu = document.getElementById('navMenu');

  function setMenu(open) {
    if (!navMenu || !navToggle) return;
    navMenu.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setMenu(!navMenu.classList.contains('is-open'));
    });
  }
  if (navMenu) {
    navMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }
  window.addEventListener('scroll', function () {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 12);
  }, { passive: true });

  /* ═══════════════════════════════════════════════════════════════
     SCROLL REVEAL
     ═══════════════════════════════════════════════════════════════ */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ═══════════════════════════════════════════════════════════════
     BAG — OPEN / CLOSE
     ═══════════════════════════════════════════════════════════════ */
  var bagStage = document.getElementById('bagStage');
  var bagHotspot = document.getElementById('bagHotspot');
  var bagReveal = document.getElementById('bagReveal');
  var bagCloseBtn = document.getElementById('bagCloseBtn');
  var bagOpen = false;

  function openBag() {
    if (!bagStage || bagOpen) return;
    bagOpen = true;
    bagStage.classList.add('is-open');
    if (bagHotspot) bagHotspot.setAttribute('aria-expanded', 'true');
    if (bagReveal) bagReveal.setAttribute('aria-hidden', 'false');
    window.setTimeout(function () {
      if (bagCloseBtn) bagCloseBtn.focus({ preventScroll: true });
    }, 650);
  }

  function closeBag() {
    if (!bagStage || !bagOpen) return;
    bagOpen = false;
    bagStage.classList.remove('is-open');
    if (bagHotspot) bagHotspot.setAttribute('aria-expanded', 'false');
    if (bagReveal) bagReveal.setAttribute('aria-hidden', 'true');
    closeTool();
    if (bagHotspot) bagHotspot.focus({ preventScroll: true });
  }

  if (bagHotspot) bagHotspot.addEventListener('click', openBag);
  if (bagCloseBtn) bagCloseBtn.addEventListener('click', closeBag);

  /* ═══════════════════════════════════════════════════════════════
     TOOL BUBBLES + DETAIL CARD
     ═══════════════════════════════════════════════════════════════ */
  var TOOL_DATA = {
    figma: {
      name: 'Figma',
      purpose: 'UI design · prototyping · design systems',
      desc: 'My home base for almost everything — wireframes, polished interfaces, prototypes and tidy component libraries. If an idea needs to become a screen, it usually starts here.'
    },
    photoshop: {
      name: 'Photoshop',
      purpose: 'Retouching · mockups · image craft',
      desc: 'Where I clean up imagery, build realistic device and print mockups, and add the final layer of texture to case studies and visuals.'
    },
    illustrator: {
      name: 'Illustrator',
      purpose: 'Vector graphics · icons · illustration',
      desc: 'For crisp logos, icons, hand-drawn vector doodles and the little illustrated details that give a project its personality.'
    },
    framer: {
      name: 'Framer',
      purpose: 'Interactive prototypes · motion',
      desc: 'When a prototype needs to feel real, I use Framer to test transitions, micro-interactions and responsive behaviour with actual motion.'
    },
    canva: {
      name: 'Canva',
      purpose: 'Quick social · presentations · moodboards',
      desc: 'My fast lane for social posts, presentation decks and rough moodboards — great for getting ideas in front of people quickly.'
    },
    notion: {
      name: 'Notion',
      purpose: 'Research notes · planning · documentation',
      desc: 'Every project gets a Notion page: user insights, task lists, design decisions and the messy thinking that slowly turns into structure.'
    },
    miro: {
      name: 'Miro',
      purpose: 'Journey maps · ideation · workshops',
      desc: 'Where I spread everything out — journey maps, affinity clusters, crazy-eights and collaborative brainstorms before the pixels begin.'
    },
    ai: {
      name: 'AI tools',
      purpose: 'Research helpers · ideation · efficiency',
      desc: 'I use AI as a thoughtful assistant — for quick research summaries, naming explorations, alt copy and speeding up the repetitive parts so I can focus on the craft.'
    }
  };

  var toolBubbles = document.querySelectorAll('.tool-bubble');
  var toolDetail = document.getElementById('toolDetail');
  var toolDetailClose = document.getElementById('toolDetailClose');
  var toolDetailIcon = document.getElementById('toolDetailIcon');
  var toolDetailName = document.getElementById('toolDetailName');
  var toolDetailPurpose = document.getElementById('toolDetailPurpose');
  var toolDetailDesc = document.getElementById('toolDetailDesc');
  var lastToolTrigger = null;

  function openTool(key, trigger) {
    var data = TOOL_DATA[key];
    if (!data || !toolDetail) return;

    lastToolTrigger = trigger || null;
    if (toolDetailIcon && trigger) {
      var iconWrap = trigger.querySelector('.tool-icon-wrap');
      toolDetailIcon.innerHTML = iconWrap ? iconWrap.innerHTML : '';
    }
    if (toolDetailName) toolDetailName.textContent = data.name;
    if (toolDetailPurpose) toolDetailPurpose.textContent = data.purpose;
    if (toolDetailDesc) toolDetailDesc.textContent = data.desc;

    toolDetail.classList.add('is-visible');
    toolDetail.setAttribute('aria-hidden', 'false');
    if (toolDetailClose) toolDetailClose.focus({ preventScroll: true });
  }

  function closeTool() {
    if (!toolDetail || !toolDetail.classList.contains('is-visible')) return;
    toolDetail.classList.remove('is-visible');
    toolDetail.setAttribute('aria-hidden', 'true');
    if (lastToolTrigger && typeof lastToolTrigger.focus === 'function') {
      lastToolTrigger.focus({ preventScroll: true });
    }
    lastToolTrigger = null;
  }

  toolBubbles.forEach(function (bubble) {
    bubble.addEventListener('click', function () {
      openTool(bubble.getAttribute('data-tool'), bubble);
    });
  });

  if (toolDetailClose) toolDetailClose.addEventListener('click', closeTool);

  document.addEventListener('click', function (e) {
    if (!toolDetail || !toolDetail.classList.contains('is-visible')) return;
    if (toolDetail.contains(e.target)) return;
    if (e.target.closest && e.target.closest('.tool-bubble')) return;
    closeTool();
  });

  /* ═══════════════════════════════════════════════════════════════
     GALLERY VIDEO TOGGLES
     ═══════════════════════════════════════════════════════════════ */
  document.querySelectorAll('[data-video-toggle]').forEach(function (btn) {
    var wrap = btn.closest('.polaroid-photo');
    var video = wrap ? wrap.querySelector('video') : null;
    if (!video) return;
    btn.addEventListener('click', function () {
      if (video.paused) {
        video.play().then(function () {
          btn.setAttribute('aria-label', 'Pause nature video');
        }).catch(function () { /* ignore */ });
      } else {
        video.pause();
        btn.setAttribute('aria-label', 'Play nature video');
      }
    });
    video.addEventListener('pause', function () { btn.setAttribute('aria-label', 'Play nature video'); });
    video.addEventListener('play', function () { btn.setAttribute('aria-label', 'Pause nature video'); });
  });

  /* ═══════════════════════════════════════════════════════════════
     LIFE-BEYOND POLAROID CAROUSEL — auto marquee + drag / swipe
     ═══════════════════════════════════════════════════════════════ */
  var lcViewport = document.getElementById('lcViewport');
  var lcTrack = document.getElementById('lcTrack');
  if (lcViewport && lcTrack) {
    var lcSet = lcTrack.querySelector('.lc-set');
    var lcOffset = 0;
    var lcSpeed = 45; /* px per second */
    var lcHover = false;
    var lcDrag = false;
    var lcLastX = 0;
    var lcLastT = 0;
    var lcReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function lcApply() {
      var w = lcSet ? lcSet.offsetWidth : 0;
      if (w > 0) lcOffset = ((lcOffset % w) + w) % w;
      lcTrack.style.transform = 'translate3d(' + (-lcOffset) + 'px,0,0)';
    }
    function lcTick(ts) {
      if (lcLastT) {
        var dt = Math.min(100, ts - lcLastT) / 1000;
        if (!lcHover && !lcDrag && !lcReduced && !document.hidden) {
          lcOffset += lcSpeed * dt;
        }
        lcApply();
      }
      lcLastT = ts;
      window.requestAnimationFrame(lcTick);
    }
    window.requestAnimationFrame(lcTick);

    lcViewport.addEventListener('mouseenter', function () { lcHover = true; });
    lcViewport.addEventListener('mouseleave', function () { lcHover = false; });
    lcViewport.addEventListener('focusin', function () { lcHover = true; });
    lcViewport.addEventListener('focusout', function () { lcHover = false; });

    lcViewport.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      lcDrag = true;
      lcLastX = e.clientX;
      lcViewport.classList.add('is-dragging');
      try { lcViewport.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    lcViewport.addEventListener('pointermove', function (e) {
      if (!lcDrag) return;
      var dx = e.clientX - lcLastX;
      lcLastX = e.clientX;
      lcOffset -= dx;
      lcApply();
    });
    function lcEndDrag() {
      lcDrag = false;
      lcViewport.classList.remove('is-dragging');
    }
    lcViewport.addEventListener('pointerup', lcEndDrag);
    lcViewport.addEventListener('pointercancel', lcEndDrag);

    lcViewport.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { lcOffset += 120; lcApply(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { lcOffset -= 120; lcApply(); e.preventDefault(); }
    });

    window.addEventListener('resize', lcApply);
  }

  /* ═══════════════════════════════════════════════════════════════
     GLOBAL KEYBOARD
     ═══════════════════════════════════════════════════════════════ */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (toolDetail && toolDetail.classList.contains('is-visible')) {
      closeTool();
      return;
    }
    if (bagOpen) {
      closeBag();
      return;
    }
    if (navMenu && navMenu.classList.contains('is-open')) setMenu(false);
  });

  /* ═══════════════════════════════════════════════════════════════
     GUESTBOOK — DATE
     ═══════════════════════════════════════════════════════════════ */
  var dateEl = document.getElementById('guestbookDate');
  if (dateEl) {
    try {
      dateEl.textContent = new Date().toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
    } catch (err) {
      dateEl.textContent = new Date().toDateString();
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     GUESTBOOK — CANVAS
     ═══════════════════════════════════════════════════════════════ */
  var canvas = document.getElementById('gbCanvas');
  if (!canvas) return;

  var wrap = document.getElementById('gbCanvasWrap');
  var ctx = canvas.getContext('2d', { willReadFrequently: true });
  var textOverlay = document.getElementById('gbTextOverlay');
  var textInput = document.getElementById('gbTextInput');
  var textAdd = document.getElementById('gbTextAdd');
  var textCancel = document.getElementById('gbTextCancel');
  var undoBtn = document.getElementById('gbUndoBtn');
  var clearBtn = document.getElementById('gbClearBtn');

  var PAPER = '#fffdfa';
  var DOTS = 'rgba(176, 156, 140, 0.16)';

  var currentTool = 'brush';   // brush | eraser | text | stamp
  var currentColor = '#1a1a1a';
  var currentSize = 3;
  var activeStamp = '♡';
  var isDrawing = false;
  var lastPoint = null;
  var moved = false;
  var hasContent = false;
  var textX = 0;
  var textY = 0;
  var history = [];
  var MAX_HISTORY = 30;
  var dpr = Math.min(window.devicePixelRatio || 1, 2.5);

  /* --- paper background --- */
  function paintPaper(w, h) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = DOTS;
    for (var y = 18; y < h; y += 24) {
      for (var x = 18; x < w; x += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function setupCanvas(preserve) {
    var rect = canvas.getBoundingClientRect();
    var cssW = Math.max(1, Math.round(rect.width));
    var cssH = Math.max(1, Math.round(rect.height));

    var snap = null;
    if (preserve && canvas.width > 0 && canvas.height > 0) {
      snap = document.createElement('canvas');
      snap.width = canvas.width;
      snap.height = canvas.height;
      snap.getContext('2d').drawImage(canvas, 0, 0);
    }

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    paintPaper(cssW, cssH);
    if (snap) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(snap, 0, 0, cssW, cssH);
      ctx.restore();
    }

    history = [];
    pushHistory();
  }

  function pushHistory() {
    try {
      history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      if (history.length > MAX_HISTORY) history.shift();
    } catch (err) { /* canvas not ready */ }
  }

  function markContent() {
    if (!hasContent) {
      hasContent = true;
      if (wrap) wrap.classList.add('has-drawing');
    }
  }

  function pos(e) {
    var rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  /* --- drawing --- */
  function beginStroke(p) {
    isDrawing = true;
    lastPoint = p;
    moved = false;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = currentTool === 'eraser' ? currentSize * 2.4 : currentSize;
    var paint = currentTool === 'eraser' ? PAPER : currentColor;
    ctx.strokeStyle = paint;
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function extendStroke(p) {
    if (!isDrawing) return;
    moved = true;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    lastPoint = p;
    if (currentTool !== 'eraser') markContent();
  }

  function endStroke() {
    if (!isDrawing) return;
    isDrawing = false;
    ctx.restore();
    pushHistory();
  }

  /* --- stamps --- */
  function stampAt(p) {
    var size = currentSize * 3.4 + 10;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((Math.random() - 0.5) * 0.45);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = currentColor;
    ctx.font = size + 'px "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(activeStamp, 0, 0);
    ctx.restore();
    markContent();
    pushHistory();
  }

  /* --- text tool --- */
  function openTextAt(p) {
    if (!textOverlay) return;
    textX = p.x;
    textY = p.y;
    var overlayW = 250;
    var maxLeft = Math.max(6, canvas.clientWidth - overlayW - 6);
    textOverlay.style.left = Math.min(Math.max(6, p.x), maxLeft) + 'px';
    textOverlay.style.top = Math.min(Math.max(6, p.y), Math.max(6, canvas.clientHeight - 120)) + 'px';
    textOverlay.classList.add('is-visible');
    if (textInput) {
      textInput.value = '';
      textInput.focus();
    }
  }

  function closeTextOverlay() {
    if (textOverlay) textOverlay.classList.remove('is-visible');
    if (textInput) textInput.value = '';
  }

  function drawText() {
    if (!textInput) return;
    var value = textInput.value.replace(/\s+$/, '');
    if (!value) { closeTextOverlay(); return; }

    var lines = value.split(/\r?\n/);
    var fontSize = Math.max(16, currentSize * 2.4 + 10);
    var lineHeight = fontSize * 1.2;

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = currentColor;
    ctx.font = '700 ' + fontSize + 'px Caveat, "Segoe UI", cursive';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    var x = textX;
    var y = textY;
    var maxWidth = canvas.clientWidth - x - 10;
    var lineIndex = 0;

    lines.forEach(function (line) {
      var remaining = line;
      if (!remaining) { lineIndex++; return; }

      if (maxWidth <= 40) {
        ctx.fillText(remaining, x, y + lineIndex * lineHeight);
        lineIndex++;
        return;
      }

      while (remaining.length && lineIndex < 200) {
        var cut = remaining.length;
        while (cut > 1 && ctx.measureText(remaining.slice(0, cut)).width > maxWidth) cut--;
        ctx.fillText(remaining.slice(0, cut), x, y + lineIndex * lineHeight);
        remaining = remaining.slice(cut);
        lineIndex++;
      }
    });

    ctx.restore();
    markContent();
    pushHistory();
    closeTextOverlay();
  }

  if (textAdd) textAdd.addEventListener('click', drawText);
  if (textCancel) textCancel.addEventListener('click', closeTextOverlay);

  if (textInput) {
    textInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeTextOverlay(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); drawText(); }
    });
  }

  /* --- pointer events --- */
  canvas.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    var p = pos(e);
    if (currentTool === 'text') { openTextAt(p); return; }
    if (currentTool === 'stamp') { stampAt(p); return; }
    beginStroke(p);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!isDrawing) return;
    e.preventDefault();
    extendStroke(pos(e));
  });

  function finishPointer(e) {
    if (e && e.pointerId != null) {
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    endStroke();
  }
  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', finishPointer);
  canvas.addEventListener('pointerleave', function () {
    // Keep drawing when the pointer briefly leaves; commit only on up/cancel.
  });

  /* --- undo / clear --- */
  if (undoBtn) {
    undoBtn.addEventListener('click', function () {
      if (history.length > 1) {
        history.pop();
        var img = history[history.length - 1];
        try { ctx.putImageData(img, 0, 0); } catch (err) { /* ignore */ }
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (!window.confirm('Clear the whole page and start fresh?')) return;
      paintPaper(canvas.clientWidth, canvas.clientHeight);
      hasContent = false;
      if (wrap) wrap.classList.remove('has-drawing');
      pushHistory();
    });
  }

  /* --- toolbar --- */
  var toolButtons = document.querySelectorAll('[data-gb-tool]');
  var sizeButtons = document.querySelectorAll('[data-gb-size]');
  var colorButtons = document.querySelectorAll('[data-gb-color]');
  var stampButtons = document.querySelectorAll('[data-gb-stamp]');

  function clearActive(list) {
    list.forEach(function (b) {
      b.classList.remove('active');
      if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', 'false');
    });
  }

  function setTool(tool) {
    currentTool = tool;
    clearActive(toolButtons);
    clearActive(stampButtons);
    toolButtons.forEach(function (b) {
      if (b.getAttribute('data-gb-tool') === tool) {
        b.classList.add('active');
        b.setAttribute('aria-pressed', 'true');
      }
    });
    if (wrap) wrap.classList.toggle('is-text', tool === 'text');
    if (tool !== 'text') closeTextOverlay();
  }

  toolButtons.forEach(function (btn) {
    btn.addEventListener('click', function () { setTool(btn.getAttribute('data-gb-tool')); });
  });

  sizeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentSize = parseInt(btn.getAttribute('data-gb-size'), 10) || 3;
      clearActive(sizeButtons);
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      sizeButtons.forEach(function (b) { if (b !== btn) b.setAttribute('aria-pressed', 'false'); });
    });
  });

  colorButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentColor = btn.getAttribute('data-gb-color') || '#1a1a1a';
      clearActive(colorButtons);
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      colorButtons.forEach(function (b) { if (b !== btn) b.setAttribute('aria-pressed', 'false'); });
    });
  });

  stampButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeStamp = { heart: '♡', star: '✦', flower: '✿', sparkle: '✧' }[btn.getAttribute('data-gb-stamp')] || '♡';
      setTool('stamp');
      clearActive(stampButtons);
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
    });
  });

  /* --- initialise canvas --- */
  setupCanvas(false);

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () { setupCanvas(true); }, 220);
  });

  /* ═══════════════════════════════════════════════════════════════
     GUESTBOOK — SUBMIT
     ═══════════════════════════════════════════════════════════════ */
  var form = document.getElementById('gbForm');
  var notebook = document.getElementById('guestbookNotebook');
  var nameInput = document.getElementById('gbName');
  var noteInput = document.getElementById('gbNote');
  var honeypot = document.getElementById('gbHoneypot');
  var submitBtn = document.getElementById('gbSubmitBtn');
  var submitText = submitBtn ? submitBtn.querySelector('.gb-submit-text') : null;
  var errorEl = document.getElementById('gbError');
  var successEl = document.getElementById('gbSuccess');
  var againBtn = document.getElementById('gbAgainBtn');
  var flyingNote = document.getElementById('gbFlyingNote');

  function showError(msg) {
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.classList.add('is-visible');
  }
  function hideError() {
    if (!errorEl) return;
    errorEl.textContent = '';
    errorEl.classList.remove('is-visible');
  }

  function setSending(sending) {
    if (!submitBtn) return;
    submitBtn.disabled = sending;
    submitBtn.classList.toggle('is-sending', sending);
    if (submitText) submitText.textContent = sending ? 'sending…' : 'Send my little masterpiece';
  }

  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      hideError();

      // Spam honeypot — silently succeed
      if (honeypot && honeypot.value) {
        showSuccess();
        return;
      }

      var name = nameInput ? nameInput.value.trim() : '';
      var note = noteInput ? noteInput.value.trim() : '';

      if (!hasContent && !note) {
        showError('Add a little doodle or a note before sending ♡');
        if (wrap) wrap.classList.add('has-drawing');
        return;
      }
      if (name.length > 80) {
        showError('That name is a little too long — keep it under 80 characters.');
        return;
      }
      if (note.length > 500) {
        showError('That note is a little too long — keep it under 500 characters.');
        return;
      }

      var dataUrl;
      try {
        dataUrl = canvas.toDataURL('image/png');
      } catch (err) {
        showError('Could not capture your drawing. Please try again.');
        return;
      }

      setSending(true);
      try {
        var res = await fetch('/api/send-drawing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            drawing: dataUrl,
            name: name,
            message: note,
            honeypot: honeypot ? honeypot.value : ''
          })
        });

        if (!res.ok) {
          var message = 'Something hiccuped while sending. Please try again in a moment.';
          try {
            var data = await res.json();
            if (data && data.error) message = data.error;
          } catch (err) { /* non-JSON response */ }
          throw new Error(message);
        }

        showSuccess();
      } catch (err) {
        showError(err && err.message ? err.message : 'Something hiccuped while sending. Please try again in a moment.');
      } finally {
        setSending(false);
      }
    });
  }

  function showSuccess() {
    hideError();
    if (notebook) notebook.classList.add('is-sent');
    if (successEl) successEl.classList.add('is-visible');
    if (flyingNote) {
      flyingNote.classList.remove('is-flying');
      void flyingNote.offsetWidth;
      flyingNote.classList.add('is-flying');
    }
    if (successEl) successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function resetGuestbook() {
    if (notebook) notebook.classList.remove('is-sent');
    if (successEl) successEl.classList.remove('is-visible');
    if (nameInput) nameInput.value = '';
    if (noteInput) noteInput.value = '';
    if (honeypot) honeypot.value = '';
    hasContent = false;
    if (wrap) wrap.classList.remove('has-drawing');
    paintPaper(canvas.clientWidth, canvas.clientHeight);
    history = [];
    pushHistory();
    setTool('brush');
    if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  if (againBtn) againBtn.addEventListener('click', resetGuestbook);
});
