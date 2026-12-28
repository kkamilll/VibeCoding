/* Wspólny wybór języka (PL / EN) dla wszystkich aplikacji. */
(() => {
  const KEY = 'vibecoding_lang';
  const listeners = [];
  let current = (navigator.language || '').toLowerCase().startsWith('pl') ? 'pl' : 'en';
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'pl' || saved === 'en') current = saved;
  } catch { /* pamięć przeglądarki niedostępna */ }

  function render() {
    document.documentElement.lang = current;
    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      btn.textContent = current.toUpperCase();
      btn.title = current === 'pl' ? 'Switch to English' : 'Przełącz na polski';
    });
    document.querySelectorAll('[data-pl]').forEach((el) => { el.textContent = el.dataset[current]; });
    document.querySelectorAll('[data-title-pl]').forEach((el) => {
      el.title = current === 'pl' ? el.dataset.titlePl : el.dataset.titleEn;
      el.setAttribute('aria-label', el.title);
    });
  }

  window.VibeLang = {
    get current() { return current; },
    onChange(fn) { listeners.push(fn); },
  };

  document.addEventListener('DOMContentLoaded', () => {
    render();
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-lang-toggle]')) return;
      const previous = current;
      current = current === 'pl' ? 'en' : 'pl';
      try { localStorage.setItem(KEY, current); } catch { /* jw. */ }
      render();
      listeners.forEach((fn) => fn(current, previous));
    });
  });
})();
