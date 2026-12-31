// Pre-paint theme: saved choice wins, else prefers-color-scheme. External
// file only, so it runs under script-src 'self' with no unsafe-inline.
(function () {
  var key = 'sitevisit-agent:theme';
  var theme = null;
  try { theme = window.localStorage.getItem(key); } catch (e) { theme = null; }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    function sync() {
      var dark = document.documentElement.dataset.theme === 'dark';
      btn.setAttribute('aria-pressed', String(dark));
      btn.textContent = dark ? 'Light theme' : 'Dark theme';
    }
    btn.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
      try { window.localStorage.setItem(key, next); } catch (e) { /* storage unavailable */ }
      sync();
    });
    sync();
  });
})();
