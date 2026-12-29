/* Camp Gan Israel Cherry Hill — shared behavior.
   Countdown to registration: shows "N days until registration opens on Dec 23",
   or "Registration is open" once Dec 23 arrives. */
(function () {
  var REG_OPEN = new Date(2026, 11, 23); // December 23, 2026, local time
  var REG_OPEN_TEXT = 'Dec 23';

  function updateCountdown() {
    var soon = document.getElementById('count-soon');
    var open = document.getElementById('count-open');
    if (!soon || !open) return;
    var days = Math.ceil((REG_OPEN.getTime() - Date.now()) / 86400000);
    if (days > 0) {
      soon.innerHTML = '<strong data-days>' + days + '</strong> ' + (days === 1 ? 'day' : 'days') + ' until registration opens on ' + REG_OPEN_TEXT;
      soon.hidden = false;
      open.hidden = true;
    } else {
      soon.hidden = true;
      open.hidden = true; // "Registration is open" strip turned off (Dec 2026)
    }
  }

  updateCountdown();

  // Sun rays behind the header logo: wrap the logo so the rays center on it.
  function addRays() {
    document.querySelectorAll('.site-header .brand > img').forEach(function (img) {
      var mark = document.createElement('span');
      mark.className = 'brand-mark';
      mark.innerHTML = '<span class="rays" aria-hidden="true"><i></i></span>';
      img.parentNode.insertBefore(mark, img);
      mark.appendChild(img);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addRays);
  } else {
    addRays();
  }
})();

/* ---------- Main menu (one place for every page) ----------
   To add or rename a menu item, edit NAV below. */
(function () {
  var NAV = [
    { label: 'Registration', items: [
      ['register.html', 'Register for 2027'],
      ['rates.html', 'Dates & rates'],
      ['https://www.ultracamp.com/clientlogin.aspx?idCamp=570&campcode=che&lang=en-US', 'Make a payment'],
      ['scholarship.html', 'Scholarships']
    ] },
    ['calendars.html', 'Divisions & Calendars'],
    { label: 'Parent Corner', items: [
      ['parent-info.html', 'Parent Corner home'],
      ['photos.html', 'Weekly photos & memories'],
      ['hours.html', 'Camp hours & pick-up'],
      ['swimming.html', 'Swimming'],
      ['lunch.html', 'Lunch & snacks'],
      ['trips.html', 'Trips & transportation'],
      ['kiddy.html', 'Kiddy & toddlers'],
      ['communication.html', 'Communication'],
      ['lice.html', 'Lice policy'],
      ['parent-info.html#faq', 'FAQs'],
      ['birthday.html', 'Birthday in camp'],
      ['pioneers.html', 'Pioneer trips']
    ] },
    { label: 'Our Team', items: [
      ['leadership.html', 'Our leadership'],
      ['staff-local.html', 'Local staff application'],
      ['staff-apply.html', 'Out-of-town staff application']
      // Hidden from the menu on purpose (send these links to hired staff directly):
      // staff-jobs.html, staff-training.html, staff-signature.html
    ] }
    // No "More" menu: Register is in the Registration menu, and About, Donate and
    // All forms are linked in the footer of every page (see FOOTER_LINKS below).
  ];
  var FOOTER_LINKS = [['donate.html', 'Donate'], ['forms.html', 'All forms']];
  document.querySelectorAll('.site-footer .footer-links').forEach(function (box) {
    var first = box.firstChild;
    FOOTER_LINKS.forEach(function (l) {
      if (box.querySelector('a[href="' + l[0] + '"]')) return;
      var a = document.createElement('a');
      a.href = l[0]; a.textContent = l[1];
      box.insertBefore(a, first);
    });
  });
  var CHEV = '<span class="chev" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span>';

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  function link(item) {
    var cur = item[0].split('#')[0] === here && item[0].indexOf('#') === -1 ? ' aria-current="page"' : '';
    return '<a href="' + esc(item[0]) + '"' + cur + '>' + esc(item[1]) + '</a>';
  }

  function build(nav) {
    nav.innerHTML = NAV.map(function (n) {
      if (Array.isArray(n)) return link(n);
      var active = n.items.some(function (i) { return i[0].split('#')[0] === here; });
      return '<details><summary' + (active ? ' class="active"' : '') + '>' + esc(n.label) + ' ' + CHEV + '</summary>' +
        '<div class="dropdown">' + n.items.map(link).join('') + '</div></details>';
    }).join('');

    // Menu button for narrower screens (shown by CSS below 940px).
    if (!nav.id) nav.id = 'main-nav';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-toggle';
    btn.setAttribute('aria-controls', nav.id);
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><span>Menu</span>';
    nav.parentNode.insertBefore(btn, nav);
    function setOpen(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });

    // Only one menu open at a time; close when clicking elsewhere or pressing Escape.
    var all = nav.querySelectorAll('details');
    all.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (d.open) all.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target)) all.forEach(function (d) { d.open = false; });
      if (!nav.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { all.forEach(function (d) { d.open = false; }); setOpen(false); }
    });
  }

  document.querySelectorAll('nav[data-nav]').forEach(build);
})();

/* ---------- Gentle scroll effects ----------
   Sections fade up as they come into view, and a few pieces (marked data-parallax)
   drift slightly as you scroll. Skipped for visitors who prefer reduced motion. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SEL = '.section-head, .card, details.qa, .bento > *, .gallery > *, .band-lake .wrap, .form-card, .topic, ' +
            '.prose-block, .cal-card, .info, .page-head .wrap > *, #parent-corner .stack, .table-wrap, ol.big-steps li';
  document.documentElement.classList.add('reveal-on');
  var els = Array.prototype.filter.call(document.querySelectorAll(SEL), function (el) {
    return !el.closest('.site-header');
  });
  els.forEach(function (el) {
    el.setAttribute('data-reveal', '');
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.matches(SEL); });
    el.style.setProperty('--i', Math.min(sibs.indexOf(el), 5));
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  els.forEach(function (el) { io.observe(el); });

  var px = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (!px.length) return;
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    px.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var cur = parseFloat(el.getAttribute('data-py') || '0');
      var offset = (r.top - cur + r.height / 2) - vh / 2;
      var v = Math.max(-60, Math.min(60, -offset * parseFloat(el.getAttribute('data-parallax'))));
      el.setAttribute('data-py', v.toFixed(1));
      el.style.setProperty('--py', v.toFixed(1) + 'px');
    });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ---------- Question lists: one answer open at a time ----------
   Clicking another question while one is open just closes the open one.
   Clicking outside an open answer, or pressing Escape, closes it. */
(function () {
  document.querySelectorAll('.qa-list').forEach(function (list) {
    var items = list.querySelectorAll('details.qa');
    items.forEach(function (d) {
      // If another answer is open, the first click only closes it; the next click opens this one.
      d.querySelector('summary').addEventListener('click', function (e) {
        var other = Array.prototype.filter.call(items, function (o) { return o !== d && o.open; });
        if (other.length) {
          e.preventDefault();
          other.forEach(function (o) { o.open = false; });
        }
      });
    });
    document.addEventListener('click', function (e) {
      if (!list.contains(e.target) || !e.target.closest('details.qa')) items.forEach(function (o) { o.open = false; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') items.forEach(function (o) { o.open = false; });
    });
  });
})();

/* ---------- Photo strip "film reel" effect ----------
   Photos are largest at the middle of the screen and smaller toward the edges,
   all centered on the same line. Skipped for reduced motion. */
(function () {
  var reel = document.querySelector('.reel');
  if (!reel) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var imgs = Array.prototype.slice.call(reel.children);
  var running = false, visible = true;

  function frame(t) {
    if (!visible) { running = false; return; }
    var vw = window.innerWidth, half = vw / 2;
    imgs.forEach(function (img) {
      var r = img.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var d = Math.min(1, Math.abs(cx - half) / (half + r.width / 2));
      var s = 0.84 + 0.26 * Math.cos(d * Math.PI / 2);
      img.style.scale = s.toFixed(3);
    });
    window.requestAnimationFrame(frame);
  }
  function start() { if (!running) { running = true; window.requestAnimationFrame(frame); } }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) start();
    }).observe(reel.parentNode);
  }
  start();
})();

/* Every "Register" button on the site goes to the friendly register page first
   (which then links to UltraCamp). "Make a payment" and parent login still go straight to UltraCamp. */
(function () {
  if (/register\.html$|\/register$/.test(location.pathname)) return;
  document.querySelectorAll('a[href*="ultracamp.com"]').forEach(function (a) {
    if (/^\s*register/i.test(a.textContent)) a.setAttribute('href', 'register.html');
  });
})();

/* ---------- Site search ----------
   A small Search button in the blue top bar opens a search box. Results come from
   js/search-index.js (built from the public pages; staff pages are left out). */
(function () {
  var bar = document.querySelector('.topbar .wrap');
  if (!bar) return;
  var ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>';
  var css = document.createElement('style');
  css.textContent =
    '.topbar .search-btn{display:inline-flex;align-items:center;gap:6px;border:0;cursor:pointer;font:inherit;color:#fff;background:rgba(255,255,255,0.16);padding:3px 12px;border-radius:999px;line-height:inherit}' +
    '.topbar .search-btn:hover{background:rgba(255,255,255,0.28)}' +
    '.topbar a[href="communication.html"]{background:rgba(255,255,255,0.16);padding:3px 12px;border-radius:999px}' +
    '.topbar .search-btn svg{width:15px;height:15px}' +
    '@media (max-width:600px){.topbar .search-btn{padding:4px 8px}.topbar .search-btn span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}' +
    '.topbar a,.topbar .search-btn{white-space:nowrap}' +
    '@media (max-width:390px){.topbar .wrap{gap:7px;font-size:13px}.topbar a[href="communication.html"]{padding:3px 10px}}' +
    '.topbar{position:relative}.tb-bh{position:absolute;right:10px;top:50%;transform:translateY(-50%);font:600 13px Arial,"Noto Sans Hebrew",sans-serif;color:rgba(255,255,255,.85);letter-spacing:0;pointer-events:none}' +
    '@media (max-width:600px){.topbar .wrap{padding-right:30px}.tb-bh{right:7px;font-size:10px;opacity:.9}}' +
    '.srch-top input::-webkit-search-cancel-button{display:none}' +
    '.srch{position:fixed;inset:0;z-index:100;display:none;background:rgba(15,40,60,.45);padding:5vh 16px 16px}' +
    '.srch.open{display:block}' +
    '.srch-box{max-width:640px;margin:0 auto;background:#fff;border-radius:24px;box-shadow:0 20px 50px rgba(0,0,0,.25);overflow:hidden;display:flex;flex-direction:column;max-height:88vh}' +
    '.srch-top{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(31,42,48,.1)}' +
    '.srch-top svg{color:var(--lake);flex:none}' +
    '.srch-top input{flex:1;min-width:0;border:0;outline:0;font:500 18px Rubik,system-ui,sans-serif;color:var(--ink);background:none;padding:6px 0}' +
    '.srch-x{border:0;background:#F1F4F6;border-radius:999px;width:36px;height:36px;font-size:20px;line-height:1;color:var(--muted);cursor:pointer;flex:none}' +
    '.srch-list{overflow:auto;padding:6px 8px 10px}' +
    '.srch-list a{display:block;padding:12px 12px;border-radius:14px;text-decoration:none;color:var(--ink)}' +
    '.srch-list a:hover,.srch-list a.sel{background:#FFF4D6}' +
    '.srch-list b{display:block;font:600 17px Fredoka,Rubik,sans-serif;color:var(--lake-dark)}' +
    '.srch-list small{display:block;margin-top:3px;font-size:14.5px;line-height:1.45;color:var(--muted)}' +
    '.srch-list mark{background:#FFE58A;color:inherit;border-radius:3px;padding:0 1px}' +
    '.srch-msg{padding:16px 12px;color:var(--muted);font-size:15.5px}' +
    '.srch-msg a{display:inline;padding:0;color:var(--lake)}' +
    '.srch-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '.srch-tags button{border:1.5px solid rgba(23,113,174,.3);background:#fff;border-radius:999px;padding:6px 12px;font:500 14.5px Rubik,sans-serif;color:var(--lake-dark);cursor:pointer}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'search-btn';
  btn.setAttribute('aria-label', 'Search the website');
  btn.innerHTML = ICON + '<span>Search</span>';
  bar.appendChild(btn);
  // B"H in the top-right corner of the blue bar
  if (!document.querySelector('.tb-bh')) {
    var bh = document.createElement('span');
    bh.className = 'tb-bh'; bh.lang = 'he'; bh.dir = 'rtl'; bh.textContent = '\u05D1\u05F4\u05D4';
    bar.parentNode.appendChild(bh);
  }

  var box = document.createElement('div');
  box.className = 'srch';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Search the website');
  box.innerHTML = '<div class="srch-box"><div class="srch-top">' + ICON +
    '<input type="search" placeholder="Search the website" aria-label="Search the website" autocomplete="off">' +
    '<button type="button" class="srch-x" aria-label="Close search">&times;</button></div><div class="srch-list"></div></div>';
  document.body.appendChild(box);
  var input = box.querySelector('input'), list = box.querySelector('.srch-list');
  var TAGS = ['Dates & rates', 'Hot lunch', 'Camp hours', 'Bus', 'Swimming', 'Scholarship'];
  var SYN = { price: 'rates', prices: 'rates', cost: 'rates', costs: 'rates', tuition: 'rates', fee: 'rates', fees: 'rates', pay: 'payment',
    bus: 'transportation', busing: 'transportation', food: 'lunch', snack: 'snacks', pool: 'swim', swimming: 'swim',
    time: 'hours', times: 'hours', pickup: 'pick-up', dropoff: 'drop-off', phone: 'contact', email: 'contact', job: 'staff', jobs: 'staff', work: 'staff' };
  var data = null, loading = false, sel = -1;

  function load(cb) {
    if (data) return cb();
    if (window.CGI_SEARCH) { data = window.CGI_SEARCH; return cb(); }
    if (loading) return;
    loading = true;
    var s = document.createElement('script');
    s.src = 'js/search-index.js?v=' + (new Date().toISOString().slice(0, 10));
    s.onload = function () { data = window.CGI_SEARCH || []; cb(); };
    s.onerror = function () { list.innerHTML = '<div class="srch-msg">Search isn\u2019t available right now.</div>'; };
    document.head.appendChild(s);
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function norm(s) { return String(s).toLowerCase().replace(/[\u2019']/g, "'"); }
  function words(q) {
    return norm(q).split(/[^a-z0-9\u0590-\u05ff'-]+/).filter(function (w) { return w.length > 1 || /\d/.test(w); });
  }
  function hl(text, ws) {
    var out = esc(text);
    ws.forEach(function (w) {
      var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }
  function snippet(text, w) {
    var i = norm(text).indexOf(w);
    if (i < 0) return text.slice(0, 140) + (text.length > 140 ? '\u2026' : '');
    var a = Math.max(0, i - 60), b = Math.min(text.length, i + 100);
    while (a > 0 && text[a] !== ' ') a--;
    return (a > 0 ? '\u2026' : '') + text.slice(a, b).trim() + (b < text.length ? '\u2026' : '');
  }
  function search(q) {
    var ws = words(q);
    if (!ws.length) return null;
    var res = [];
    data.forEach(function (p) {
      var t = norm(p.t), d = norm(p.d), x = norm(p.x), score = 0, ok = true, first = null;
      ws.forEach(function (w) {
        var alt = SYN[w], hit = 0;
        [w, alt].forEach(function (k) {
          if (!k) return;
          if (t.indexOf(k) > -1) hit += 12;
          if (d.indexOf(k) > -1) hit += 5;
          p.h.forEach(function (h) { if (norm(h[0]).indexOf(k) > -1) hit += 4; });
          var c = x.split(k).length - 1;
          if (c) { hit += Math.min(c, 6); if (first === null) first = k; }
        });
        if (!hit) ok = false; else score += hit;
      });
      if (ok) res.push({ p: p, s: score, f: first || ws[0] });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    return { ws: ws, res: res.slice(0, 8) };
  }
  function render() {
    var q = input.value.trim();
    sel = -1;
    if (!q) {
      list.innerHTML = '<div class="srch-msg">Popular searches<div class="srch-tags">' +
        TAGS.map(function (t) { return '<button type="button">' + esc(t) + '</button>'; }).join('') + '</div></div>';
      list.querySelectorAll('.srch-tags button').forEach(function (b) {
        b.addEventListener('click', function () { input.value = b.textContent; render(); input.focus(); });
      });
      return;
    }
    if (!data) { list.innerHTML = '<div class="srch-msg">Loading\u2026</div>'; return; }
    var r = search(q);
    if (!r || !r.res.length) {
      list.innerHTML = '<div class="srch-msg">Nothing found for \u201c' + esc(q) + '\u201d. Try another word, or <a href="communication.html">ask us</a>.</div>';
      return;
    }
    var allw = r.ws.concat(r.ws.map(function (w) { return SYN[w]; }).filter(Boolean));
    list.innerHTML = r.res.map(function (o) {
      var txt = o.p.d && norm(o.p.d).indexOf(o.f) > -1 ? o.p.d : snippet(o.p.x, o.f);
      return '<a href="' + esc(o.p.u) + '"><b>' + hl(o.p.t, allw) + '</b><small>' + hl(txt, allw) + '</small></a>';
    }).join('');
  }
  function open() {
    box.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    input.value = '';
    render();
    load(render);
    setTimeout(function () { input.focus(); }, 30);
  }
  function close() {
    box.classList.remove('open');
    document.documentElement.style.overflow = '';
    btn.focus();
  }
  btn.addEventListener('click', open);
  box.querySelector('.srch-x').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  input.addEventListener('input', render);
  input.addEventListener('keydown', function (e) {
    var links = list.querySelectorAll('a[href]:not(.srch-msg a)');
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!links.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach(function (a, i) { a.classList.toggle('sel', i === sel); });
    }
    if (e.key === 'Enter') {
      var a = links[sel >= 0 ? sel : 0];
      if (a) { e.preventDefault(); location.href = a.getAttribute('href'); }
    }
  });
})();
