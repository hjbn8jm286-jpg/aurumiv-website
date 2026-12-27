(function () {
  var stage = document.getElementById('ivInvitationStage');
  var holdBtn = document.getElementById('ivWaxHoldBtn');
  var ringFill = document.getElementById('ivWaxRingFill');
  var letter = document.getElementById('ivLetterSheet');
  var reseal = document.getElementById('ivResealBtn');
  if (!stage || !holdBtn || !ringFill) return;

  var circumference = 2 * Math.PI * 62;
  var durationMs = 820;
  var rafId = null;
  var startTs = 0;
  var unsealed = false;
  var audioCtx = null;

  function ensureAudio() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playWaxCrackAndPaperSound() {
    var ctx = ensureAudio();
    if (!ctx) return;
    var now = ctx.currentTime;
    var sr = ctx.sampleRate;

    // 1. Crisp brittle wax-seal crack (dual transient filtered noise + ceramic ping)
    var crackLen = Math.floor(sr * 0.24);
    var crackBuf = ctx.createBuffer(1, crackLen, sr);
    var cd = crackBuf.getChannelData(0);
    var prev = 0;
    for (var i = 0; i < crackLen; i++) {
      var t = i / sr;
      var raw = Math.random() * 2 - 1;
      var hp = raw - 0.82 * prev;
      prev = raw;
      var e1 = Math.exp(-t * 46);
      var e2 = t > 0.048 ? Math.exp(-(t - 0.048) * 62) * 0.72 : 0;
      var ring = Math.sin(2 * Math.PI * 2480 * t) * Math.exp(-t * 38) * 0.26
               + Math.sin(2 * Math.PI * 4120 * t) * Math.exp(-t * 54) * 0.16;
      var thump = Math.sin(2 * Math.PI * 170 * t) * Math.exp(-t * 32) * 0.30;
      cd[i] = Math.max(-0.95, Math.min(0.95, hp * (e1 * 0.76 + e2 * 0.62) + ring + thump));
    }
    var crackSrc = ctx.createBufferSource();
    crackSrc.buffer = crackBuf;
    var crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.65, now);
    crackSrc.connect(crackGain).connect(ctx.destination);
    crackSrc.start(now);

    // 2. Silky cotton-rag paper slide + subtle warm gold chime (D5 + A5)
    var paperLen = Math.floor(sr * 0.68);
    var paperBuf = ctx.createBuffer(1, paperLen, sr);
    var pd = paperBuf.getChannelData(0);
    var lp = 0, lp2 = 0;
    for (var j = 0; j < paperLen; j++) {
      var tj = j / sr;
      var r = Math.random() * 2 - 1;
      lp += 0.16 * (r - lp);
      lp2 += 0.05 * (lp - lp2);
      var band = lp - lp2;
      var att = Math.min(1, tj / 0.11);
      var dec = Math.exp(-Math.max(0, tj - 0.14) * 5.2);
      var shimmerEnv = tj > 0.18 ? Math.min(1, (tj - 0.18) / 0.09) * Math.exp(-(tj - 0.18) * 4.8) : 0;
      var shimmer = (Math.sin(2 * Math.PI * 587.33 * tj) * 0.11 + Math.sin(2 * Math.PI * 880 * tj) * 0.065) * shimmerEnv;
      pd[j] = Math.max(-0.92, Math.min(0.92, band * att * dec * 1.45 + shimmer));
    }
    var paperSrc = ctx.createBufferSource();
    paperSrc.buffer = paperBuf;
    var paperGain = ctx.createGain();
    paperGain.gain.setValueAtTime(0.62, now + 0.13);
    paperSrc.connect(paperGain).connect(ctx.destination);
    paperSrc.start(now + 0.13);
  }

  function setProgress(p) {
    var clamped = Math.max(0, Math.min(1, p));
    ringFill.style.strokeDashoffset = String(circumference * (1 - clamped));
  }

  function openSeal() {
    unsealed = true;
    holdBtn.classList.remove('is-holding');
    setProgress(1);
    stage.classList.add('is-unsealed');
    if (letter) letter.setAttribute('aria-hidden', 'false');
    playWaxCrackAndPaperSound();
    if (navigator.vibrate) navigator.vibrate([22, 40, 14]);
  }

  function closeSeal() {
    unsealed = false;
    stage.classList.remove('is-unsealed');
    if (letter) letter.setAttribute('aria-hidden', 'true');
    setProgress(0);
  }

  function cancelHold() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    holdBtn.classList.remove('is-holding');
    if (!unsealed) setProgress(0);
  }

  function startHold(e) {
    if (unsealed) return;
    e.preventDefault();
    ensureAudio();
    holdBtn.classList.add('is-holding');
    startTs = performance.now();
    if (navigator.vibrate) navigator.vibrate(10);
    function tick(now) {
      var p = (now - startTs) / durationMs;
      setProgress(p);
      if (p >= 1) {
        rafId = null;
        openSeal();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  holdBtn.addEventListener('pointerdown', startHold);
  holdBtn.addEventListener('pointerup', cancelHold);
  holdBtn.addEventListener('pointerleave', cancelHold);
  holdBtn.addEventListener('pointercancel', cancelHold);
  holdBtn.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ensureAudio();
      openSeal();
    }
  });
  if (reseal) reseal.addEventListener('click', closeSeal);
})();
