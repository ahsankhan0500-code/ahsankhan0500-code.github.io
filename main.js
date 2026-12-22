/* Ahsan Khan theme: work grid filters, video playback, WhatsApp form. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Videos: play only while on screen; show controls instead when motion is reduced. */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (v.preload === 'none') { v.preload = 'auto'; }
        var p = v.play(); if (p && p.catch) { p.catch(function () {}); }
      } else { v.pause(); }
    });
  }, { rootMargin: '200px 0px', threshold: 0.15 }) : null;
  var seen = new WeakSet();
  function observeVideos() {
    document.querySelectorAll('video[data-autoplay]').forEach(function (v) {
      if (seen.has(v)) { return; }
      seen.add(v);
      if (reduce) { v.controls = true; v.preload = 'metadata'; return; }
      if (io) { io.observe(v); } else { v.autoplay = true; v.preload = 'auto'; }
    });
  }
  observeVideos();

  /* Work grids: niche tabs and "Show more". */
  document.querySelectorAll('.ak-grid').forEach(function (grid) {
    var limit = parseInt(grid.getAttribute('data-limit'), 10) || 12;
    var paged = grid.getAttribute('data-more') === '1';
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.wcard'));
    var more = grid.querySelector('.ak-more');
    var tab = 'All';
    var pages = 1;
    function apply() {
      var list = cards.filter(function (c) { return tab === 'All' || c.getAttribute('data-cat') === tab; });
      var n = limit * pages;
      cards.forEach(function (c) { c.hidden = true; });
      list.forEach(function (c, i) { c.hidden = i >= n; });
      if (more) {
        var left = list.length - n;
        more.hidden = left <= 0;
        more.textContent = 'Show more (' + left + ' left)';
      }
      observeVideos();
    }
    grid.querySelectorAll('.ak-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        tab = b.getAttribute('data-tab');
        pages = 1;
        grid.querySelectorAll('.ak-tab').forEach(function (x) {
          var on = x === b;
          x.classList.toggle('on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        apply();
      });
    });
    if (more) { more.addEventListener('click', function () { pages += 1; apply(); }); }
    apply();
  });

  /* Contact form: open WhatsApp with the details filled in. */
  document.querySelectorAll('form.ak-wa-form').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = form.elements;
      var lines = ['Hi Ahsan, I would like ' + (f.service ? f.service.value : 'a free hook audit') + '.'];
      if (f.name && f.name.value) { lines.push('Name: ' + f.name.value); }
      if (f.email && f.email.value) { lines.push('Email: ' + f.email.value); }
      if (f.whatsapp && f.whatsapp.value) { lines.push('WhatsApp: ' + f.whatsapp.value); }
      if (f.link && f.link.value) { lines.push('Ad: ' + f.link.value); }
      if (f.notes && f.notes.value) { lines.push('Notes: ' + f.notes.value); }
      var a = document.createElement('a');
      a.href = form.getAttribute('action') + '?text=' + encodeURIComponent(lines.join('\n'));
      a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Open WhatsApp with your message';
      a.style.cssText = 'display:block;text-align:center;color:#c8f560;margin-top:8px;font-weight:500';
      var old = form.querySelector('.ak-wa-link'); if (old) { old.remove(); }
      a.className = 'ak-wa-link'; form.appendChild(a); a.click();
    });
  });
})();
