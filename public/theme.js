// Sets the theme before first paint. External file so the CSP needs no inline allowance.
(function () {
  var t = null;
  try {
    t = localStorage.getItem('lq:theme');
  } catch (e) {
    /* storage blocked: fall back to the system preference */
  }
  if (t !== 'light' && t !== 'dark') {
    t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = t;
})();
