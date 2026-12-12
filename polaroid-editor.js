/* ==========================================================================
   Take a Memory — Polaroid editor (shared by desktop index.html + mobile page)
   Camera capture, Polaroid eject, click-to-add stickers with drag / resize /
   rotate / delete, undo + redo, and canvas export. Positions and sizes are
   stored as percentages of the photo area, so they survive resizing/rotation.
   ========================================================================== */
(function () {
  var $ = function (id) { return document.getElementById(id); };

  var video     = $('pbVideo');
  var canvas    = $('pbCanvas');
  var lensInner = $('pbLensInner');
  var flashEl   = $('pbFlash');
  var polaroid  = $('pbPolaroid');
  var polPhoto  = $('pbPolPhoto');
  var polDate   = $('pbPolDate');
  var polWrap   = $('pbPolImgWrap');
  var actions   = $('pbActions');
  var stripL    = $('pbStripLeft');
  var stripR    = $('pbStripRight');
  var dragTip   = $('pbDragTip');
  var shootHint = $('pbShootHint');
  var undoBtn   = $('pbUndo');
  var redoBtn   = $('pbRedo');

  if (!polaroid || !polWrap) { return; }

  var stream   = null;
  var photoUrl = null;

  /* stickers: { src, x, y, w, rot } — x/y/w are % of the photo area */
  var stickers = [];
  var selected = null;
  var past = [[]];   /* history always starts with the empty photo */
  var future = [];
  var MIN_W = 18;
  var MAX_W = 92;

  /* ── CAMERA ── */
  window.pbStartCamera = function () {
    if (stream) { return; }
    if (location.protocol === 'file:') { alert('Please open via Live Server (http://127.0.0.1:5500) — file:// blocks the camera.'); return; }
    if (!navigator.mediaDevices) { alert('Camera not available.'); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 600 }, height: { ideal: 600 } } })
      .then(function (s) {
        stream = s;
        video.srcObject = s;
        lensInner.classList.add('active');
        shootHint.classList.add('visible');
      })
      .catch(function (e) {
        alert(e.name === 'NotAllowedError' ? 'Camera permission denied — allow it in the address bar, then refresh.' : 'Camera error: ' + e.message);
      });
  };

  /* ── TAKE PHOTO ── */
  window.pbTakePhoto = function () {
    if (location.protocol === 'file:') { alert('Use Live Server!'); return; }
    if (!stream) {
      pbStartCamera();
      setTimeout(function () { if (stream) { pbTakePhoto(); } }, 900);
      return;
    }
    flashEl.classList.add('on');
    setTimeout(function () { flashEl.classList.remove('on'); }, 110);

    var ctx = canvas.getContext('2d');
    var vw  = video.videoWidth  || 600;
    var vh  = video.videoHeight || 600;
    var dim = Math.min(vw, vh) || 600;
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    try { ctx.drawImage(video, (vw - dim) / 2, (vh - dim) / 2, dim, dim, 0, 0, canvas.width, canvas.height); }
    catch (e) { console.error(e); }
    ctx.restore();

    photoUrl = canvas.toDataURL('image/jpeg', 0.92);
    pbEject(photoUrl);
  };

  /* ── EJECT POLAROID ── */
  function pbEject(dataUrl) {
    clearAll();

    polPhoto.src = dataUrl;
    var now = new Date();
    polDate.textContent = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

    shootHint.classList.remove('visible');
    polaroid.classList.remove('ejecting', 'landed');
    polaroid.style.cssText = '';
    void polaroid.offsetWidth;
    polaroid.classList.add('ejecting');

    setTimeout(function () {
      polaroid.classList.remove('ejecting');
      polaroid.classList.add('landed');
      setTimeout(function () {
        stripL.classList.add('visible');
        stripR.classList.add('visible');
        actions.classList.add('visible');
        dragTip.classList.add('visible');
      }, 200);
    }, 1850);
  }

  /* ── STICKER PANEL: click to add at photo centre ── */
  document.querySelectorAll('.pb-sticker-chip').forEach(function (chip) {
    chip.setAttribute('draggable', 'false');
    chip.setAttribute('role', 'button');
    chip.setAttribute('tabindex', '0');
    chip.setAttribute('aria-label', 'Add ' + (chip.getAttribute('alt') || 'sticker') + ' to your photo');

    function add() {
      if (!polaroid.classList.contains('landed')) { return; }
      var src = chip.getAttribute('data-src');
      if (!src) { return; }
      var w = 30;
      var s = {
        src: src,
        x: (100 - w) / 2,
        y: (100 - w) / 2,
        w: w,
        rot: 0
      };
      var diff = Math.min(stickers.length, 3) * 3;
      s.x = clamp(s.x + diff, 0, 100 - w);
      s.y = clamp(s.y + diff, 0, 100 - w);
      stickers.push(s);
      render();
      select(stickers[stickers.length - 1]);
      commit();
      setTip('Sticker added — drag it, resize from the pink dot, or rotate with the round handle.');
      flashChip(chip);
    }

    chip.addEventListener('click', add);
    chip.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); add(); }
    });
  });

  function flashChip(chip) {
    chip.classList.add('sel');
    setTimeout(function () { chip.classList.remove('sel'); }, 450);
  }

  /* ── RENDER ── */
  function clearAll() {
    stickers.forEach(function (s) { if (s.el && s.el.parentNode) { s.el.parentNode.removeChild(s.el); } });
    stickers = [];
    selected = null;
    past = [[]];
    future = [];
    updateHistoryButtons();
  }

  function render() {
    /* remove DOM of stickers no longer in the model */
    Array.prototype.slice.call(polWrap.querySelectorAll('.pb-placed')).forEach(function (el) {
      var keep = stickers.some(function (s) { return s.el === el; });
      if (!keep) { el.parentNode.removeChild(el); }
    });
    stickers.forEach(function (s) {
      if (s.el) {
        apply(s);
      } else {
        s.el = buildEl(s);
        polWrap.appendChild(s.el);
        apply(s);
      }
      s.el.classList.toggle('selected', s === selected);
    });
    updateHistoryButtons();
  }

  function apply(s) {
    s.el.style.left = s.x + '%';
    s.el.style.top = s.y + '%';
    s.el.style.width = s.w + '%';
    s.el.style.height = s.w + '%';
    s.el.style.transform = 'rotate(' + s.rot + 'deg)';
  }

  function buildEl(s) {
    var el = document.createElement('div');
    el.className = 'pb-placed';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', 'Sticker');

    var img = document.createElement('img');
    img.src = s.src;
    img.alt = 'Sticker';
    img.draggable = false;
    el.appendChild(img);

    var chrome = document.createElement('div');
    chrome.className = 'pb-stk-chrome';
    chrome.innerHTML =
      '<button type="button" class="pb-stk-btn pb-stk-del" aria-label="Remove sticker">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
      '</button>' +
      '<button type="button" class="pb-stk-btn pb-stk-rot" aria-label="Rotate sticker">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 1 2.6 5.9M4 12V6m0 6h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</button>' +
      '<span class="pb-stk-resize" role="button" tabindex="0" aria-label="Resize sticker"></span>';
    el.appendChild(chrome);

    bindSticker(el, s);
    return el;
  }

  /* ── selection ── */
  function select(s) {
    selected = s || null;
    stickers.forEach(function (x) { if (x.el) { x.el.classList.toggle('selected', x === selected); } });
  }

  polWrap.addEventListener('pointerdown', function (e) {
    if (e.target === polWrap || e.target === polPhoto) { select(null); }
  });

  /* ── DRAG / RESIZE / ROTATE / DELETE ── */
  function bindSticker(el, s) {
    var mode = null, startX = 0, startY = 0, start = null, rect = null, changed = false;

    el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.pb-stk-btn') || e.target.classList.contains('pb-stk-resize')) { return; }
      if (!polaroid.classList.contains('landed')) { return; }
      e.preventDefault();
      e.stopPropagation();
      select(s);
      mode = 'drag';
      changed = false;
      startX = e.clientX; startY = e.clientY;
      start = { x: s.x, y: s.y };
      rect = polWrap.getBoundingClientRect();
      if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (err) {} }
      setTip('Drag to reposition — release to keep it.');
    });

    el.addEventListener('pointermove', function (e) {
      if (mode !== 'drag') { return; }
      e.preventDefault();
      var dx = (e.clientX - startX) / rect.width * 100;
      var dy = (e.clientY - startY) / rect.width * 100;
      s.x = clamp(start.x + dx, 0, 100 - s.w);
      s.y = clamp(start.y + dy, 0, 100 - s.w);
      apply(s);
      changed = true;
    });

    el.addEventListener('pointerup', function (e) {
      if (mode !== 'drag') { return; }
      mode = null;
      if (el.releasePointerCapture) { try { el.releasePointerCapture(e.pointerId); } catch (err) {} }
      if (changed) { commit(); changed = false; }
    });
    el.addEventListener('pointercancel', function () { mode = null; changed = false; });

    var del = el.querySelector('.pb-stk-del');
    del.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      stickers = stickers.filter(function (x) { return x !== s; });
      if (selected === s) { selected = null; }
      if (s.el && s.el.parentNode) { s.el.parentNode.removeChild(s.el); }
      render();
      commit();
      setTip('Sticker removed.');
    });

    var sizeHandle = el.querySelector('.pb-stk-resize');
    sizeHandle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      select(s);
      mode = 'resize';
      changed = false;
      startX = e.clientX; startY = e.clientY;
      start = { w: s.w };
      rect = polWrap.getBoundingClientRect();
      if (sizeHandle.setPointerCapture) { try { sizeHandle.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    sizeHandle.addEventListener('pointermove', function (e) {
      if (mode !== 'resize') { return; }
      e.preventDefault();
      var d = ((e.clientX - startX) + (e.clientY - startY)) / 2;
      var next = clamp(start.w + d / rect.width * 100, MIN_W, MAX_W);
      s.w = next;
      s.x = clamp(s.x, 0, 100 - s.w);
      s.y = clamp(s.y, 0, 100 - s.w);
      apply(s);
      changed = true;
    });
    sizeHandle.addEventListener('pointerup', function (e) {
      if (mode !== 'resize') { return; }
      mode = null;
      if (sizeHandle.releasePointerCapture) { try { sizeHandle.releasePointerCapture(e.pointerId); } catch (err) {} }
      if (changed) { commit(); changed = false; }
    });

    var rotHandle = el.querySelector('.pb-stk-rot');
    rotHandle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      select(s);
      mode = 'rotate';
      changed = false;
      rect = el.getBoundingClientRect();
      if (rotHandle.setPointerCapture) { try { rotHandle.setPointerCapture(e.pointerId); } catch (err) {} }
      setTip('Drag the round handle to rotate.');
    });
    rotHandle.addEventListener('pointermove', function (e) {
      if (mode !== 'rotate') { return; }
      e.preventDefault();
      rotateTo(e.clientX, e.clientY);
      changed = true;
    });
    rotHandle.addEventListener('pointerup', function (e) {
      if (mode !== 'rotate') { return; }
      mode = null;
      if (rotHandle.releasePointerCapture) { try { rotHandle.releasePointerCapture(e.pointerId); } catch (err) {} }
      if (changed) { commit(); changed = false; }
    });

    function rotateTo(cx, cy) {
      var r = polWrap.getBoundingClientRect();
      var cx0 = r.left + (s.x + s.w / 2) / 100 * r.width;
      var cy0 = r.top + (s.y + s.w / 2) / 100 * r.height;
      var angle = Math.atan2(cy - cy0, cx - cx0) * 180 / Math.PI + 90;
      s.rot = Math.round(angle);
      apply(s);
    }

    /* safety net: if pointer capture fails, end the gesture on any release */
    function endGesture() {
      if (!mode) { return; }
      mode = null;
      if (changed) { commit(); changed = false; }
    }
    window.addEventListener('pointerup', endGesture);
    window.addEventListener('pointercancel', endGesture);
  }

  /* ── HISTORY ── */
  function snapshot() {
    return stickers.map(function (s) { return { src: s.src, x: s.x, y: s.y, w: s.w, rot: s.rot }; });
  }

  function commit() {
    past.push(snapshot());
    if (past.length > 60) { past.shift(); }
    future = [];
    updateHistoryButtons();
  }

  function restore(list) {
    stickers = [];
    selected = null;
    polWrap.querySelectorAll('.pb-placed').forEach(function (el) { el.parentNode.removeChild(el); });
    list.forEach(function (d) {
      var s = { src: d.src, x: d.x, y: d.y, w: d.w, rot: d.rot };
      stickers.push(s);
    });
    render();
    if (stickers.length) { select(stickers[stickers.length - 1]); }
  }

  function undo() {
    if (past.length < 2) { return; }
    future.push(past.pop());
    restore(past[past.length - 1]);
    updateHistoryButtons();
    setTip('Undid the last change.');
  }

  function redo() {
    if (!future.length) { return; }
    var next = future.pop();
    past.push(next);
    restore(next);
    updateHistoryButtons();
    setTip('Redid the change.');
  }

  function updateHistoryButtons() {
    if (undoBtn) { undoBtn.disabled = past.length === 0; }
    if (redoBtn) { redoBtn.disabled = future.length === 0; }
  }

  if (undoBtn) { undoBtn.addEventListener('click', undo); }
  if (redoBtn) { redoBtn.addEventListener('click', redo); }
  document.addEventListener('keydown', function (e) {
    if (!polaroid.classList.contains('landed')) { return; }
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') { return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) { redo(); } else { undo(); }
    }
  });

  /* ── SAVE ── */
  window.pbSavePhoto = function () {
    var btn = document.querySelector('.pb-btn-save');
    if (!photoUrl) { return; }
    var label = btn ? btn.innerHTML : '';
    if (btn) { btn.textContent = 'Saving...'; }

    var SIZE = 900, BORDER = 28, BOTTOM = 130;
    var fc = document.createElement('canvas');
    fc.width = SIZE; fc.height = SIZE + BOTTOM;
    var ctx = fc.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, fc.width, fc.height);

    var p = new Image();
    p.src = photoUrl;
    p.onload = function () {
      var inner = SIZE - BORDER * 2;
      ctx.drawImage(p, BORDER, BORDER, inner, inner);

      var placed = stickers.slice();
      var done = 0;
      function finish() {
        ctx.fillStyle = '#333';
        ctx.font = 'bold 34px Georgia,serif';
        ctx.textAlign = 'center';
        ctx.fillText('\u2736 memory', fc.width / 2, SIZE + 46);
        ctx.fillStyle = '#bbb';
        ctx.font = '22px Georgia,serif';
        ctx.fillText(polDate.textContent, fc.width / 2, SIZE + 80);
        var a = document.createElement('a');
        a.download = 'saihaj-memory-' + Date.now() + '.jpg';
        a.href = fc.toDataURL('image/jpeg', 0.95);
        a.click();
        if (btn) {
          btn.textContent = '\u2713 Saved!';
          setTimeout(function () { btn.innerHTML = label; }, 2500);
        }
      }
      if (!placed.length) { finish(); return; }

      placed.forEach(function (s) {
        var si = new Image();
        si.crossOrigin = 'anonymous';
        si.onload = function () {
          var wPx = s.w / 100 * inner;
          var cx = BORDER + (s.x + s.w / 2) / 100 * inner;
          var cy = BORDER + (s.y + s.w / 2) / 100 * inner;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(s.rot * Math.PI / 180);
          ctx.drawImage(si, -wPx / 2, -wPx / 2, wPx, wPx);
          ctx.restore();
          done++;
          if (done === placed.length) { finish(); }
        };
        si.onerror = function () { done++; if (done === placed.length) { finish(); } };
        si.src = s.src;
      });
    };
  };

  /* ── RETAKE ── */
  window.pbRetake = function () {
    polaroid.classList.remove('ejecting', 'landed');
    polaroid.style.cssText = '';
    stripL.classList.remove('visible');
    stripR.classList.remove('visible');
    actions.classList.remove('visible');
    dragTip.classList.remove('visible');
    setTip('Tap a sticker to add it — then drag, resize or rotate it.');
    clearAll();
    if (stream) { shootHint.classList.add('visible'); }
  };

  /* ── helpers ── */
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function setTip(text) {
    if (!dragTip) { return; }
    dragTip.textContent = text;
  }

  /* keep percentages meaningful if the photo area is re-laid out */
  window.addEventListener('resize', function () {
    stickers.forEach(function (s) { if (s.el) { apply(s); } });
  });

  updateHistoryButtons();
  setTip('Tap a sticker to add it — then drag, resize or rotate it.');
})();
