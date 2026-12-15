/* Hot lunch deadline: orders for each camp week close at 11:59 PM on the
   deadline day before that week starts (default: Wednesday).
   The day can be changed WITHOUT touching GitHub: edit "lunch_deadline_day"
   in the "CGI Website Text" Google Sheet (Text tab). Updates within ~5 minutes.
   Each new summer: update CAMP_YEAR (and the week dates in the form labels). */
(function () {
  var CAMP_YEAR = 2027;
  var MONTHS = { january:0, february:1, march:2, april:3, may:4, june:5, july:6, august:7, september:8, october:9, november:10, december:11 };
  // How many days before the week's Monday each deadline day falls.
  var BEFORE = { monday:7, tuesday:6, wednesday:5, thursday:4, friday:3, saturday:2, sunday:1 };

  function deadlineFor(label, daysBefore) {
    var m = /\((\w+)\s+(\d+)/.exec(label || '');
    if (!m || !(m[1].toLowerCase() in MONTHS)) return null;
    var start = new Date(CAMP_YEAR, MONTHS[m[1].toLowerCase()], +m[2]);
    var monday = new Date(start); monday.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    var d = new Date(monday); d.setDate(monday.getDate() - daysBefore); d.setHours(23, 59, 59, 999);
    return d;
  }

  function apply(dayName) {
    var key = String(dayName || 'Wednesday').trim().toLowerCase();
    if (!(key in BEFORE)) key = 'wednesday';
    var Day = key.charAt(0).toUpperCase() + key.slice(1);
    var now = new Date(), open = 0, next = null;
    document.querySelectorAll('input[name="mondayWeeks"], input[name="tuesdayWeeks"]').forEach(function (box) {
      var d = deadlineFor(box.value, BEFORE[key]);
      if (!d) return;
      var label = box.closest('label');
      if (!box.hasAttribute('data-price-orig')) box.setAttribute('data-price-orig', box.getAttribute('data-price') || '8');
      if (label) { label.classList.remove('f-closed'); var old = label.querySelector('.f-due'); if (old) old.remove(); }
      if (now > d) {
        box.disabled = true; box.checked = false; box.removeAttribute('data-price');
        if (label) { label.classList.add('f-closed'); label.title = 'Orders for this week closed on ' + d.toDateString(); }
      } else {
        box.disabled = false; box.setAttribute('data-price', box.getAttribute('data-price-orig'));
        open++;
        if (!next || d < next) next = d;
        if (label) {
          var s = document.createElement('small'); s.className = 'f-due';
          s.textContent = 'Order by ' + Day.slice(0, 3) + ' ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          (label.querySelector('span') || label).appendChild(s);
        }
      }
    });
    var note = document.getElementById('lunch-deadline');
    var btn = document.querySelector('form[data-form="Hot lunch"] button[type=submit]');
    if (note) {
      if (open === 0) {
        note.innerHTML = '<strong>Hot lunch orders are closed for this summer.</strong> Questions? Email <a href="mailto:info@welovecgi.com">info@welovecgi.com</a>.';
        if (btn) btn.disabled = true;
      } else {
        if (btn) btn.disabled = false;
        note.innerHTML = '<strong>Next deadline: ' + next.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ' at 11:59 PM.</strong> Orders close every ' + Day + ' night for the following week. Weeks that have closed are greyed out.';
      }
    }
    var lead = document.querySelector('[data-lunch-day]'); if (lead) lead.textContent = Day;
  }

  apply('Wednesday');  // default right away
  try {                // then use the day from the Google Sheet, if set
    if (typeof FORM_ENDPOINT === 'string' && FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT + '?action=content').then(function (r) { return r.json(); })
        .then(function (d) { var v = d && d.text && d.text.lunch_deadline_day; if (v) apply(v); })
        .catch(function () {});
    }
  } catch (e) {}
})();
