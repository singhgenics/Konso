/* Menu toggles: "Open all / Close all" per tab, and a #link (e.g. menu.html#m-mains) opens that category. */
(function () {
  function openFromHash() {
    var el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    var d = el.closest('details.menu-sec'); if (!d) return;
    var panel = d.closest('.menu-panel'); var tab = panel && document.querySelector('[role="tab"][aria-controls="' + panel.id + '"]');
    if (tab && panel.hidden) tab.click();
    d.open = true; setTimeout(function () { d.scrollIntoView({ block: 'start' }); }, 60);
  }
  document.querySelectorAll('.menu-panel').forEach(function (p) {
    var bar = document.createElement('div'); bar.className = 'menu-all';
    bar.innerHTML = '<button type="button">Open all</button>';
    var b = bar.firstChild;
    b.addEventListener('click', function () {
      var secs = p.querySelectorAll('details.menu-sec'), any = [].some.call(secs, function (d) { return !d.open; });
      secs.forEach(function (d) { d.open = any; }); b.textContent = any ? 'Close all' : 'Open all';
    });
    p.parentNode.insertBefore(bar, p);
    p.addEventListener('toggle', function () { var s = p.querySelectorAll('details.menu-sec'); b.textContent = [].every.call(s, function (d) { return d.open; }) ? 'Close all' : 'Open all'; }, true);
  });
  // the "Open all" bar belongs to the visible tab only
  var tabs = document.querySelectorAll('[role="tab"]');
  function sync() { document.querySelectorAll('.menu-all').forEach(function (bar) { bar.hidden = bar.nextElementSibling.hidden; }); }
  tabs.forEach(function (t) { t.addEventListener('click', function () { setTimeout(sync, 0); }); }); sync();
  window.addEventListener('hashchange', openFromHash); openFromHash();
})();
/* A table QR code (menu.html?table=12) is passed on to the order links, so the ticket knows the table. */
(function () {
  var t = (new URLSearchParams(location.search).get('table') || '').replace(/[^\w-]/g, '').slice(0, 6);
  if (!t) return;
  document.querySelectorAll('a[data-order]').forEach(function (a) { a.href += (a.href.indexOf('?') < 0 ? '?' : '&') + 'table=' + encodeURIComponent(t); });
})();
