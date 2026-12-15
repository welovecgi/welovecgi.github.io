/* Website wording that lives in Google Sheets ("CGI Website Text" in Drive).
   Any element with data-text="key" gets the text from the sheet's "Text" tab.
   The Pioneer trips page builds its trips from the "Pioneer trips" tab.
   If the sheet can't be reached, the wording already on the page stays. */
(function () {
  var URL = 'https://script.google.com/macros/s/AKfycbz0IsIvt_JkuWv48n_OxKDeyMULELWmsLHb-IwyACWfm-UBnc_n_jO1dK3372ruw0Yb/exec';

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var FORMS = { sixflags: ['sixflags-form.html', 'Six Flags trip form'], getaway: ['getaway-form.html', 'Club Getaway form'] };

  function tripHtml(t) {
    var facts = [['Leave camp', t.leave], ['Pick-up / return', t.pickup], ['', t.back]].filter(function (f) { return f[1]; });
    var info = facts.length ? '<div class="info-grid">' + facts.map(function (f) {
      var label = f[0] || (/fee|\$/i.test(f[1]) ? 'Trip fee' : 'Back to camp');
      return '<div class="info"><span class="eyebrow">' + esc(label) + '</span><strong>' + esc(f[1]) + '</strong></div>';
    }).join('') + '</div>' : '';
    var form = FORMS[t.form];
    return '<div class="prose-block"><h2>' + esc(t.name) + '</h2>' + info +
      (t.about ? '<p>' + esc(t.about) + '</p>' : '') +
      (t.more ? '<p>' + esc(t.more) + '</p>' : '') +
      (t.bring ? '<p><strong>What to bring:</strong> ' + esc(t.bring) + '</p>' : '') +
      (form ? '<p><a class="btn btn-lake press" href="' + form[0] + '">' + form[1] + '</a></p>' : '') + '</div>';
  }

  fetch(URL + '?action=content')
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d || !d.ok) return;
      var text = d.text || {};
      document.querySelectorAll('[data-text]').forEach(function (el) {
        var v = text[el.getAttribute('data-text')];
        if (v && String(v).trim()) el.textContent = v;
      });
      // Announcement bar at the top of every page (empty = hidden)
      var a = text.announcement && String(text.announcement).trim();
      if (a) {
        var bar = document.createElement('div');
        bar.className = 'strip';
        bar.style.background = 'var(--sun)'; bar.style.color = 'var(--ink)';
        bar.textContent = a;
        document.body.insertBefore(bar, document.body.firstChild);
      }
      // Pioneer trips
      var box = document.getElementById('pioneer-trips');
      if (box && d.trips) {
        box.innerHTML = d.trips.length ? d.trips.map(tripHtml).join('')
          : '<div class="prose-block"><h2>Trips coming soon</h2><p>This summer\'s Pioneer trips will be posted here.</p></div>';
      }
    })
    .catch(function () {});
})();
