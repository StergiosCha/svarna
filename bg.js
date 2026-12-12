// Drifting particle graph behind the page (same as stergioschatzikyriakidis.org). Decorative only.
(function () {
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function start() {
    var c = document.createElement('canvas'); c.id = 'hx-bg'; c.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(c, document.body.firstChild);
    var ctx = c.getContext('2d'); if (!ctx) return;
    var s = 7; function rng() { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    var W = 0, H = 0, dpr = 1, raf = 0, pts = [];
    function init() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr;
      var n = Math.round(Math.min(90, innerWidth / 16)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: rng() * W, y: rng() * H, vx: (rng() - .5) * .25, vy: (rng() - .5) * .25 });
    }
    function col(x, a) {
      var t = Math.max(0, Math.min(1, x / W)), light = document.documentElement.getAttribute('data-theme') !== 'dark';
      var A = light ? [153, 96, 0] : [245, 185, 66], B = light ? [10, 116, 152] : [56, 217, 245];
      return 'rgba(' + Math.round(A[0] * (1 - t) + B[0] * t) + ',' + Math.round(A[1] * (1 - t) + B[1] * t) + ',' + Math.round(A[2] * (1 - t) + B[2] * t) + ',' + a + ')';
    }
    function frame() {
      ctx.clearRect(0, 0, W, H); var R = 140 * dpr;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < R) { ctx.strokeStyle = col((p.x + q.x) / 2, .22 * (1 - d / R)); ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        ctx.fillStyle = col(p.x, .7); ctx.beginPath(); ctx.arc(p.x, p.y, 1.8 * dpr, 0, 7); ctx.fill();
      }
      if (!document.hidden) raf = requestAnimationFrame(frame);
    }
    init(); frame();
    addEventListener('resize', init);
    document.addEventListener('visibilitychange', function () { cancelAnimationFrame(raf); if (!document.hidden) frame(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
