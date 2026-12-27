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
