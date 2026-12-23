/* Copy / email a template letter to an MP (campaigns page). */
(function () {
  function letterText(card) {
    var el = card.querySelector('[data-letter-text]');
    if (!el) return '';
    var parts = [];
    el.querySelectorAll('p').forEach(function (p) {
      parts.push(p.innerHTML.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').trim());
    });
    return parts.join('\n\n');
  }
  function copy(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  }
  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
  document.querySelectorAll('[data-letter]').forEach(function (bar) {
    var card = bar.closest('.stu-card') || document;
    var subject = bar.getAttribute('data-letter-subject') || '';
    var btn = bar.querySelector('[data-letter-copy]');
    var mail = bar.querySelector('[data-letter-mail]');
    if (btn) btn.addEventListener('click', function () {
      var label = btn.textContent;
      copy(letterText(card), function () {
        btn.textContent = 'Copied!';
        setTimeout(function () { btn.textContent = label; }, 2200);
      });
    });
    if (mail) mail.addEventListener('click', function (e) {
      e.preventDefault();
      window.location.href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(letterText(card));
    });
  });
})();
