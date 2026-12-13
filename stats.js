/* 访问统计加载器 —— counter.dev
 *
 * 用法：在 https://counter.dev 用 GitHub 登录 → Add website 填
 *       shiyi0616.github.io/yonezu-live-archive → 复制给出的 UUID
 *       粘到下面 SITE_ID 里，提交即可。
 *
 * 没填 ID 时这个文件什么都不做，站点照常运行，不会发任何请求。
 * 数据只在 counter.dev 后台可见（要你的 GitHub 登录），页面本身不显示任何数字。
 */
(function () {
  var SITE_ID = '';            // ← 把 counter.dev 后台里的站点 ID 填这里
  var TZ = '8';                // 你所在时区（+8）

  if (!SITE_ID) return;

  var s = document.createElement('script');
  s.src = 'https://cdn.counter.dev/script.js';
  s.async = true;
  s.defer = true;
  s.setAttribute('data-id', SITE_ID);
  s.setAttribute('data-utcOffset', TZ);
  s.onerror = function () { /* 被墙或加载失败就静默跳过，不影响页面 */ };
  document.head.appendChild(s);
})();
