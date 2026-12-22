/* V8 — AFTERGLOW ARCHIVE enhancements (progressive, no dependencies) */
(function () {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io = null;

  function observeReveal() {
    const nodes = document.querySelectorAll('.v8-reveal:not(.in)');
    if (!nodes.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach(n => n.classList.add('in'));
      return;
    }
    if (!io) {
      io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    nodes.forEach(n => io.observe(n));
  }

  function init() {
    if (!reduce && 'IntersectionObserver' in window) document.documentElement.classList.add('v8-anim');
    observeReveal();
    const V7 = window.V7;
    if (V7 && typeof V7.render === 'function' && !V7.__v8wrapped) {
      const orig = V7.render;
      V7.render = function () {
        const r = orig.apply(this, arguments);
        requestAnimationFrame(observeReveal);
        return r;
      };
      V7.__v8wrapped = true;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', observeReveal);
})();