/* Weekly summer photos, pulled live from Google Drive.
   Photos dropped into "CGI Website > CGI Website Photos > Summer 2027 (weekly photos) > Week N"
   show up here automatically (within about 10 minutes). Uses FORM_ENDPOINT from forms.js. */
(function () {
  if (typeof FORM_ENDPOINT === 'undefined' || !FORM_ENDPOINT) return;
  var weekly = document.getElementById('weekly-photos');   // Photos page
  var bento = document.querySelector('#this-week .bento');  // home page "Latest Photos"
  if (!weekly && !bento) return;

  function src(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w; }

  fetch(FORM_ENDPOINT + '?action=photos')
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var weeks = (d && d.weeks) || [];
      if (!weeks.length) return; // nothing yet: keep last summer's photos

      if (weekly) {
        weekly.innerHTML = weeks.map(function (w) {
          return '<div class="section-head"><div><h2>' + w.title.replace(/</g, '&lt;') + '</h2></div></div>' +
            '<div class="gallery" style="margin-bottom:40px;">' + w.photos.map(function (id) {
              return '<a href="' + src(id, 2000) + '" target="_blank" rel="noopener"><img src="' + src(id, 900) +
                '" alt="Camp photo from ' + w.title.replace(/"/g, '') + '" loading="lazy"></a>';
            }).join('') + '</div>';
        }).join('');
        weekly.hidden = false;
        var last = document.getElementById('last-summer-title');
        if (last) last.textContent = 'From last summer (2026)';
      }

      if (bento) {
        var latest = [];
        weeks.forEach(function (w) { w.photos.slice().reverse().forEach(function (id) { if (latest.length < 5) latest.push(id); }); });
        var imgs = bento.querySelectorAll('img');
        latest.forEach(function (id, i) {
          if (imgs[i]) { imgs[i].src = src(id, 1200); imgs[i].alt = 'Camp photo from this week'; }
        });
      }
    })
    .catch(function () { /* keep the built-in photos if Drive can't be reached */ });
})();
