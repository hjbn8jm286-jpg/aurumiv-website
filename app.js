(function () {
  let lang = 'zh';
  const btn = document.getElementById('langToggle');
  const nodes = document.querySelectorAll('[data-zh][data-en]');

  function applyLang(next) {
    lang = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    if (btn) btn.textContent = next === 'zh' ? 'EN' : '中文';
    nodes.forEach((el) => {
      const val = el.getAttribute('data-' + next);
      if (val) el.innerHTML = val;
    });
  }

  if (btn) {
    btn.addEventListener('click', () => applyLang(lang === 'zh' ? 'en' : 'zh'));
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  // Interactive Golden IV Wax Seal Hold-to-Unseal Preview
  const frame = document.querySelector('.invitation-frame');
  const holdBtn = document.getElementById('waxHoldBtn');
  const ringFill = document.getElementById('waxRingFill');
  const letterEl = document.getElementById('invitationLetter');
  const resealBtn = document.getElementById('resealBtn');

  if (frame && holdBtn && ringFill) {
    const circumference = 2 * Math.PI * 62;
    const holdDurationMs = 820;
    let rafId = null;
    let startTs = 0;
    let unsealed = false;
    let audioCtx = null;

    function ensureAudio() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        return audioCtx;
      } catch (_) { return null; }
    }

    function playUnsealSound() {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime, sr = ctx.sampleRate;
      const crackLen = Math.floor(sr * 0.24);
      const crackBuf = ctx.createBuffer(1, crackLen, sr);
      const cd = crackBuf.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < crackLen; i++) {
        const t = i / sr, raw = Math.random() * 2 - 1, hp = raw - 0.82 * prev;
        prev = raw;
        const e1 = Math.exp(-t * 46), e2 = t > 0.048 ? Math.exp(-(t - 0.048) * 62) * 0.72 : 0;
        const ring = Math.sin(2 * Math.PI * 2480 * t) * Math.exp(-t * 38) * 0.26 + Math.sin(2 * Math.PI * 4120 * t) * Math.exp(-t * 54) * 0.16;
        cd[i] = Math.max(-0.95, Math.min(0.95, hp * (e1 * 0.76 + e2 * 0.62) + ring));
      }
      const s1 = ctx.createBufferSource(); s1.buffer = crackBuf;
      const g1 = ctx.createGain(); g1.gain.setValueAtTime(0.65, now);
      s1.connect(g1).connect(ctx.destination); s1.start(now);

      const paperLen = Math.floor(sr * 0.68);
      const paperBuf = ctx.createBuffer(1, paperLen, sr);
      const pd = paperBuf.getChannelData(0);
      let lp = 0, lp2 = 0;
      for (let j = 0; j < paperLen; j++) {
        const tj = j / sr, r = Math.random() * 2 - 1;
        lp += 0.16 * (r - lp); lp2 += 0.05 * (lp - lp2);
        const att = Math.min(1, tj / 0.11), dec = Math.exp(-Math.max(0, tj - 0.14) * 5.2);
        const sh = tj > 0.18 ? Math.min(1, (tj - 0.18) / 0.09) * Math.exp(-(tj - 0.18) * 4.8) : 0;
        pd[j] = Math.max(-0.92, Math.min(0.92, (lp - lp2) * att * dec * 1.45 + (Math.sin(2 * Math.PI * 587.33 * tj) * 0.11 + Math.sin(2 * Math.PI * 880 * tj) * 0.065) * sh));
      }
      const s2 = ctx.createBufferSource(); s2.buffer = paperBuf;
      const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.62, now + 0.13);
      s2.connect(g2).connect(ctx.destination); s2.start(now + 0.13);
    }

    function setProgress(p) {
      const clamped = Math.max(0, Math.min(1, p));
      ringFill.style.strokeDashoffset = String(circumference * (1 - clamped));
    }

    function openEnvelope() {
      unsealed = true;
      holdBtn.classList.remove('holding');
      setProgress(1);
      frame.classList.add('unsealed');
      if (letterEl) letterEl.setAttribute('aria-hidden', 'false');
      playUnsealSound();
      if (navigator.vibrate) navigator.vibrate([22, 40, 14]);
    }

    function resetSeal() {
      unsealed = false;
      frame.classList.remove('unsealed');
      if (letterEl) letterEl.setAttribute('aria-hidden', 'true');
      setProgress(0);
    }

    function cancelHold() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      holdBtn.classList.remove('holding');
      if (!unsealed) setProgress(0);
    }

    function startHold(e) {
      if (unsealed) return;
      e.preventDefault();
      ensureAudio();
      holdBtn.classList.add('holding');
      startTs = performance.now();
      if (navigator.vibrate) navigator.vibrate(10);

      const tick = (now) => {
        const p = (now - startTs) / holdDurationMs;
        setProgress(p);
        if (p >= 1) {
          rafId = null;
          openEnvelope();
        } else {
          rafId = requestAnimationFrame(tick);
        }
      };
      rafId = requestAnimationFrame(tick);
    }

    holdBtn.addEventListener('pointerdown', startHold);
    holdBtn.addEventListener('pointerup', cancelHold);
    holdBtn.addEventListener('pointerleave', cancelHold);
    holdBtn.addEventListener('pointercancel', cancelHold);
    holdBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openEnvelope();
      }
    });

    if (resealBtn) {
      resealBtn.addEventListener('click', resetSeal);
    }
  }
})();
