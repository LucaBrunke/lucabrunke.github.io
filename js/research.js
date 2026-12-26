// Research: sidebar menu highlights the section currently in view.
(function () {
  var links = document.querySelectorAll('.toc a');
  if (!links.length) return;
  var sections = [];
  links.forEach(function (a) {
    var sec = document.getElementById(a.getAttribute('href').slice(1));
    if (sec) sections.push({ link: a, el: sec });
  });
  if (!sections.length) return;

  // Current = last section whose top has passed a line near the top of the viewport.
  // The final sections may never reach that line, so at the page end it is the one
  // just picked from the menu if that is in view, otherwise the last one.
  function update() {
    var current = sections[0];
    var root = document.documentElement;
    sections.forEach(function (s) {
      if (s.el.getBoundingClientRect().top <= 100) current = s;
    });
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
      current = sections[sections.length - 1];
      sections.forEach(function (s) {
        if (s.link.hash === location.hash && s.el.getBoundingClientRect().top >= 0) current = s;
      });
    }
    links.forEach(function (a) { a.setAttribute('aria-current', String(a === current.link)); });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('hashchange', update);
  update();
})();

// Research: per-entry "Copy" buttons for publication citations.
(function () {
  var pubs = document.querySelector('.pubs');
  if (!pubs) return;
  var timer;

  // Citation text with any labelled link replaced by its URL
  function citationText(src) {
    var copy = src.cloneNode(true);
    copy.querySelectorAll('a[href]').forEach(function (a) {
      if (a.textContent.trim() !== a.href) a.textContent = a.href;
    });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }

  pubs.querySelectorAll('.pub').forEach(function (pub) {
    var btn = pub.querySelector('.copy-btn');
    btn.addEventListener('click', function () {
      var text = citationText(pub.querySelector('.pub-cite'));
      var done = function () {
        pubs.querySelectorAll('.copy-btn').forEach(function (c) { c.textContent = 'Copy'; });
        btn.textContent = 'Copied ✓';
        clearTimeout(timer);
        timer = setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
      else done();
    });
  });
})();
