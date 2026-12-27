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
      openSeal();
    }
  });
  if (reseal) reseal.addEventListener('click', closeSeal);
})();
