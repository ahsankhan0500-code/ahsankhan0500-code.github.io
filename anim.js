/* Motion layer: Ahsan Khan site */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var doc = document.documentElement;
  doc.classList.add('js-anim');

  /* Scroll progress bar */
  var bar = document.createElement('div');
  bar.className = 'ak-progress';
  document.body.appendChild(bar);

  /* Header: solid on scroll, hide going down, show going up */
  var header = document.querySelector('header');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    var max = doc.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (header) {
      header.classList.toggle('ak-solid', y > 40);
      if (y > 300 && y > lastY + 4) { header.classList.add('ak-hide'); }
      else if (y < lastY - 4 || y < 300) { header.classList.remove('ak-hide'); }
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Hero headline: words rise in one by one */
  var h1 = document.querySelector('h1');
  if (h1 && !reduce && h1.children.length === 0) {
    var words = h1.textContent.replace(/\u00a0/g, ' ').trim().split(/\s+/);
    h1.innerHTML = '';
    words.forEach(function (w, i) {
      var outer = document.createElement('span');
      outer.className = 'ak-w';
      var inner = document.createElement('span');
      inner.textContent = w;
      inner.style.transitionDelay = (0.15 + i * 0.09) + 's';
      outer.appendChild(inner);
      h1.appendChild(outer);
      if (i < words.length - 1) { h1.appendChild(document.createTextNode(' ')); }
    });
    h1.style.animation = 'none';
    requestAnimationFrame(function () { requestAnimationFrame(function () { doc.classList.add('ak-ready'); }); });
  }

  /* Live dots pulse */
  document.querySelectorAll('span[style*="#c8f560"]').forEach(function (s) {
    if (/border-radius:\s*50%/.test(s.getAttribute('style'))) { s.classList.add('ak-pulse'); }
  });

  /* Brand row becomes an endless ticker */
  document.querySelectorAll('p.label').forEach(function (p) {
    if (!/Brands I/.test(p.textContent)) { return; }
    var row = p.parentElement;
    var spans = Array.prototype.filter.call(row.children, function (c) { return c.tagName === 'SPAN'; });
    if (spans.length < 3) { return; }
    var wrap = document.createElement('div');
    wrap.className = 'ak-marquee';
    var track = document.createElement('div');
    track.className = 'ak-track';
    spans.forEach(function (s) { track.appendChild(s); });
    spans.forEach(function (s) { var c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
    wrap.appendChild(track);
    row.appendChild(wrap);
  });

  /* Showreel opens up as it scrolls in */
  var reel = document.querySelector('video[src*="showreel"]');
  if (reel && reel.parentElement) { reel.parentElement.classList.add('ak-clip'); }

  /* Scroll reveal */
  var sel = 'main h2, section h2, section .lead, section .reveal, .wcard, section .label, section blockquote, section figure, section img:not([width="56"])';
  var targets = [];
  document.querySelectorAll(sel).forEach(function (el) {
    if (el.closest('header') || el.closest('h1') || el.closest('.ak-r') || el.closest('.ak-marquee')) { return; }
    if (el.closest('section') && el.closest('section').querySelector('h1')) { return; }
    el.classList.add('ak-r');
    targets.push(el);
  });
  /* Stagger cards in the same grid */
  var groups = new Map();
  targets.forEach(function (el) {
    var key = el.parentElement;
    var n = groups.get(key) || 0;
    if (el.classList.contains('wcard')) { el.style.transitionDelay = ((n % 4) * 0.08) + 's'; }
    groups.set(key, n + 1);
  });
  var clips = Array.prototype.slice.call(document.querySelectorAll('.ak-clip'));
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('ak-on'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.concat(clips).forEach(function (el) { ro.observe(el); });
  } else {
    targets.concat(clips).forEach(function (el) { el.classList.add('ak-on'); });
  }
  /* Cards revealed later by tabs or "Show more" must show right away */
  document.addEventListener('click', function (e) {
    if (e.target.closest('.ak-tab, .ak-more')) {
      setTimeout(function () {
        document.querySelectorAll('.wcard.ak-r:not(.ak-on)').forEach(function (c) {
          if (c.offsetParent !== null) { c.classList.add('ak-on'); }
        });
      }, 30);
    }
  });

  /* Big numbers count up */
  var numRe = /^(\$?)([\d,]+(?:\.\d+)?)(%|K\+|K|\+|M)?$/;
  var nums = [];
  document.querySelectorAll('p, span, div, b, strong').forEach(function (el) {
    if (el.children.length) { return; }
    var t = el.textContent.trim();
    var m = numRe.exec(t);
    if (!m) { return; }
    var fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 30) { return; }
    nums.push({ el: el, pre: m[1], val: parseFloat(m[2].replace(/,/g, '')), comma: m[2].indexOf(',') > -1, dec: (m[2].split('.')[1] || '').length, suf: m[3] || '' });
  });
  function fmt(n, o) {
    var s = n.toFixed(o.dec);
    if (o.comma) { s = Number(s).toLocaleString('en-US', { minimumFractionDigits: o.dec, maximumFractionDigits: o.dec }); }
    return o.pre + s + o.suf;
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var no = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        no.unobserve(e.target);
        var o = e.target._ak;
        var start = performance.now(), dur = 1600;
        (function step(now) {
          var k = Math.min(1, (now - start) / dur);
          var ease = 1 - Math.pow(1 - k, 4);
          o.el.textContent = fmt(o.val * ease, o);
          if (k < 1) { requestAnimationFrame(step); } else { o.el.textContent = fmt(o.val, o); }
        })(start);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (o) { o.el._ak = o; o.el.textContent = fmt(0, o); no.observe(o.el); });
  }


  /* Services dropdown: tap to open on touch screens */
  document.querySelectorAll('.ak-dd').forEach(function (dd) {
    var link = dd.querySelector('a');
    link.addEventListener('click', function (e) {
      if (!fine && !dd.classList.contains('open')) { e.preventDefault(); var hb = header ? header.getBoundingClientRect().bottom : 100; dd.style.setProperty('--dd-top', (hb + 8) + 'px'); dd.classList.add('open'); }
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.ak-dd.open').forEach(function (dd) { if (!dd.contains(e.target)) { dd.classList.remove('open'); } });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { document.querySelectorAll('.ak-dd.open').forEach(function (dd) { dd.classList.remove('open'); }); }
  });


  /* Lead form: saves the lead to Netlify, then offers WhatsApp */
  document.querySelectorAll('form.ak-lead').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      var data = new URLSearchParams(new FormData(form)).toString();
      var onNetlify = /netlify\.app$/.test(location.hostname);
      var url = onNetlify ? '/' : 'https://ahsankhan-ugc.netlify.app/';
      var opts = { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data };
      if (!onNetlify) { opts.mode = 'no-cors'; }
      var fd = new FormData(form);
      var msg = 'Hi Ahsan, I just sent a request on your website.\nName: ' + (fd.get('name') || '') + '\nService: ' + (fd.get('service') || '') + '\nLink: ' + (fd.get('link') || '');
      function done() {
        form.innerHTML = '<div style="display:flex;flex-direction:column;gap:14px;padding:8px 4px">' +
          '<p style="margin:0;font-size:26px;font-weight:300;letter-spacing:-0.02em">Got it. Thank you.</p>' +
          '<p style="margin:0;color:#a3a39c;font-size:17px;line-height:1.55">I\'ll reply within 12 hours with your 3 new hooks and a fixed quote. Want a faster answer? Send it on WhatsApp too.</p>' +
          '<a class="btn" style="align-self:flex-start;background:#f2f1ec;color:#0a0a0b;text-decoration:none;font-weight:500;padding:14px 24px;border-radius:999px" target="_blank" rel="noopener" href="https://wa.me/923331257586?text=' + encodeURIComponent(msg) + '">Also send on WhatsApp</a></div>';
      }
      fetch(url, opts).then(done, done);
    });
  });

  /* Magnetic buttons and cursor glow (desktop only) */
  if (fine && !reduce) {
    document.querySelectorAll('.btn, .hc').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = 'translate(' + x * 0.22 + 'px,' + y * 0.32 + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
    var spot = document.createElement('div');
    spot.className = 'ak-spot';
    document.body.insertBefore(spot, document.body.firstChild);
    window.addEventListener('mousemove', function (e) {
      spot.style.setProperty('--x', e.clientX + 'px');
      spot.style.setProperty('--y', e.clientY + 'px');
    }, { passive: true });
  }
})();
