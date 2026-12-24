(function () {
  let lang = 'zh';
  const btn = document.getElementById('langToggle');
  const nodes = document.querySelectorAll('[data-zh][data-en]');

  function applyLang(next) {
    lang = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    btn.textContent = next === 'zh' ? 'EN' : '中文';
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
})();
