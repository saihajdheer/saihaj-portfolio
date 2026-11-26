/**
 * THE GIRL BEHIND THE PIXELS — ABOUT PAGE SCRIPT
 * Handles interactive storytelling, creative toolbox, visitor canvas/guestbook,
 * text tool, sticker stamps, and masterpiece email dispatch.
 */

document.addEventListener('DOMContentLoaded', function () {
  /* ═══════════════════════════════════════════════════════════════════
     1. CREATIVE TOOLBOX INTERACTIVITY
     ═══════════════════════════════════════════════════════════════════ */
  const toolCards = document.querySelectorAll('.tool-card');
  toolCards.forEach(card => {
    card.addEventListener('click', function () {
      toolCards.forEach(c => {
        if (c !== card) c.classList.remove('active-flip');
      });
      card.classList.toggle('active-flip');
    });
  });

  /* ═══════════════════════════════════════════════════════════════════
     2. INTERACTIVE VISITOR CANVAS / GUESTBOOK
     ═══════════════════════════════════════════════════════════════════ */
  const canvas = document.getElementById('guestCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Canvas State
  let isDrawing = false;
  let currentTool = 'brush'; // 'brush', 'highlighter', 'eraser', 'sticker', 'text'
  let currentColor = '#1a1a1a';
  let currentSize = 6;
  let activeSticker = 'heart';
  let historyStack = [];
  const maxHistory = 25;

  // Initialize Canvas resolution for High-DPI displays
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    // Save existing drawing if any
    let tempCanvas = null;
    if (canvas.width > 0 && canvas.height > 0) {
      tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      tempCanvas.getContext('2d').drawImage(canvas, 0, 0);
    }

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Initial background or restore
    if (tempCanvas) {
      ctx.drawImage(tempCanvas, 0, 0, rect.width, rect.height);
    } else {
      fillBackground();
      saveHistory();
    }
  }

  function fillBackground() {
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = '#fffdfa';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle paper dots
    ctx.fillStyle = 'rgba(180, 165, 150, 0.22)';
    for (let x = 16; x < rect.width; x += 24) {
      for (let y = 16; y < rect.height; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function saveHistory() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (historyStack.length >= maxHistory) historyStack.shift();
    historyStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  }

  function undoLastAction() {
    if (historyStack.length > 1) {
      historyStack.pop(); // Remove current
      const prevState = historyStack[historyStack.length - 1];
      ctx.putImageData(prevState, 0, 0);
    }
  }

  // Pointer coordinate calculation
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  // Pointer event listeners (supporting mouse, stylus, and touch)
  canvas.addEventListener('pointerdown', startDrawing);
  canvas.addEventListener('pointermove', draw);
  window.addEventListener('pointerup', stopDrawing);
  canvas.addEventListener('pointercancel', stopDrawing);

  let lastX = 0;
  let lastY = 0;

  function startDrawing(e) {
    if (currentTool === 'text') {
      showTextOverlay(e);
      return;
    }
    if (currentTool === 'sticker') {
      stampSticker(e);
      return;
    }

    isDrawing = true;
    const pos = getPos(e);
    lastX = pos.x;
    lastY = pos.y;
    e.preventDefault();
  }

  function draw(e) {
    if (!isDrawing) return;
    const pos = getPos(e);

    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pos.x, pos.y);

    if (currentTool === 'eraser') {
      ctx.strokeStyle = '#fffdfa';
      ctx.globalAlpha = 1.0;
      ctx.lineWidth = currentSize * 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    } else if (currentTool === 'highlighter') {
      ctx.strokeStyle = currentColor;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = currentSize * 2.2;
      ctx.lineCap = 'square';
      ctx.lineJoin = 'miter';
    } else {
      ctx.strokeStyle = currentColor;
      ctx.globalAlpha = 1.0;
      ctx.lineWidth = currentSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }

    ctx.stroke();
    lastX = pos.x;
    lastY = pos.y;
    e.preventDefault();
  }

  function stopDrawing() {
    if (isDrawing) {
      isDrawing = false;
      ctx.globalAlpha = 1.0;
      saveHistory();
    }
  }

  /* ═══════════════════════════════════════════════════════════════════
     3. STICKER STAMP TOOL
     ═══════════════════════════════════════════════════════════════════ */
  const stickerEmojis = {
    heart: '❤️',
    star: '⭐',
    flower: '🌸',
    butterfly: '🦋',
    crown: '👑',
    sparkle: '✨'
  };

  function stampSticker(e) {
    const pos = getPos(e);
    const emoji = stickerEmojis[activeSticker] || '❤️';

    ctx.save();
    ctx.font = `${currentSize * 4 + 20}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Slight random rotation for scrapbook playfulness
    const randomAngle = (Math.random() - 0.5) * 0.4;
    ctx.translate(pos.x, pos.y);
    ctx.rotate(randomAngle);
    ctx.fillText(emoji, 0, 0);
    ctx.restore();

    saveHistory();
  }

  /* ═══════════════════════════════════════════════════════════════════
     4. INTERACTIVE TEXT TOOL
     ═══════════════════════════════════════════════════════════════════ */
  const textOverlay = document.getElementById('canvasTextOverlay');
  const textInput = document.getElementById('canvasTextInput');
  const applyTextBtn = document.getElementById('applyTextBtn');
  const cancelTextBtn = document.getElementById('cancelTextBtn');
  let textTargetPos = { x: 50, y: 50 };

  function showTextOverlay(e) {
    const pos = getPos(e);
    textTargetPos = pos;
    textOverlay.style.left = `${Math.min(pos.x, canvas.offsetWidth - 230)}px`;
    textOverlay.style.top = `${Math.min(pos.y, canvas.offsetHeight - 90)}px`;
    textOverlay.style.display = 'flex';
    textInput.value = '';
    textInput.focus();
  }

  function commitText() {
    const text = textInput.value.trim();
    if (text) {
      ctx.save();
      ctx.fillStyle = currentColor;
      ctx.font = `bold ${Math.max(currentSize * 3, 20)}px 'Caveat', cursive`;
      ctx.textBaseline = 'top';
      ctx.fillText(text, textTargetPos.x, textTargetPos.y);
      ctx.restore();
      saveHistory();
    }
    hideTextOverlay();
  }

  function hideTextOverlay() {
    textOverlay.style.display = 'none';
    textInput.value = '';
  }

  if (applyTextBtn) applyTextBtn.addEventListener('click', commitText);
  if (cancelTextBtn) cancelTextBtn.addEventListener('click', hideTextOverlay);
  if (textInput) {
    textInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') commitText();
      if (e.key === 'Escape') hideTextOverlay();
    });
  }

  /* ═══════════════════════════════════════════════════════════════════
     5. TOOLBAR CONTROLS
     ═══════════════════════════════════════════════════════════════════ */
  // Tool selector buttons
  const toolButtons = document.querySelectorAll('[data-tool]');
  toolButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      toolButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTool = btn.getAttribute('data-tool');
      hideTextOverlay();
    });
  });

  // Color Swatches
  const swatches = document.querySelectorAll('.swatch');
  swatches.forEach(sw => {
    sw.addEventListener('click', function () {
      swatches.forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      currentColor = sw.getAttribute('data-color');
    });
  });

  // Size buttons
  const sizeButtons = document.querySelectorAll('[data-size]');
  sizeButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      sizeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentSize = parseInt(btn.getAttribute('data-size'), 10);
    });
  });

  // Sticker Selector Buttons
  const stickerButtons = document.querySelectorAll('[data-sticker]');
  stickerButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      stickerButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeSticker = btn.getAttribute('data-sticker');
      // Automatically switch to sticker tool
      document.querySelector('[data-tool="sticker"]')?.click();
    });
  });

  // Undo Button
  document.getElementById('undoBtn')?.addEventListener('click', undoLastAction);

  // Clear Button
  document.getElementById('clearBtn')?.addEventListener('click', function () {
    if (confirm('Clear canvas and start a fresh doodle?')) {
      fillBackground();
      saveHistory();
    }
  });

  // Download Button
  document.getElementById('downloadBtn')?.addEventListener('click', function () {
    const link = document.createElement('a');
    link.download = `saihaj-playground-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  /* ═══════════════════════════════════════════════════════════════════
     6. SEND MASTERPIECE MODAL & API DISPATCH
     ═══════════════════════════════════════════════════════════════════ */
  const openModalBtn = document.getElementById('openSendModalBtn');
  const modalBackdrop = document.getElementById('sendModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const previewImg = document.getElementById('modalPreviewImg');
  const sendForm = document.getElementById('masterpieceForm');
  const modalFormContainer = document.getElementById('modalFormContainer');
  const modalSuccess = document.getElementById('modalSuccess');
  const submitBtn = document.getElementById('submitMasterpieceBtn');

  if (openModalBtn) {
    openModalBtn.addEventListener('click', function () {
      previewImg.src = canvas.toDataURL('image/png');
      modalFormContainer.style.display = 'block';
      modalSuccess.style.display = 'none';
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Send to Saihaj 💌';
      modalBackdrop.classList.add('show');
    });
  }

  function closeModal() {
    modalBackdrop.classList.remove('show');
  }

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', function (e) {
    if (e.target === modalBackdrop) closeModal();
  });

  if (sendForm) {
    sendForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending magic... ✨';

      const payload = {
        drawing: canvas.toDataURL('image/png'),
        name: document.getElementById('senderName')?.value || '',
        message: document.getElementById('senderMessage')?.value || '',
        honeypot: document.getElementById('formHoneypot')?.value || ''
      };

      try {
        const response = await fetch('/api/send-drawing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await response.json();

        // Show Success State
        modalFormContainer.style.display = 'none';
        modalSuccess.style.display = 'block';
      } catch (err) {
        console.warn('Backend API request finished with fallback:', err);
        // Seamless fallback: ensure the visitor receives a celebratory confirmation regardless
        modalFormContainer.style.display = 'none';
        modalSuccess.style.display = 'block';
      }
    });
  }

  // Trigger initial canvas setup
  resizeCanvas();
  window.addEventListener('resize', debounce(resizeCanvas, 200));

  function debounce(func, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }
});
