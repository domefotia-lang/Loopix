/* ---- 🎁 «Il vostro anno con Reelta» (idea presa da Spotify Wrapped): poche schede, tutto calcolato sul telefono,
   e un'immagine da condividere nelle storie. Niente esce dal telefono finché non sei tu a condividerla. ---- */
function wrapOn() { var d = new Date(window.LX_NOW || Date.now()), m = d.getMonth(), g = d.getDate(); if (window.LX_WRAP !== 1 && (typeof ideas === 'undefined' || ideas.filter(function (i) { return i.d; }).length < 10)) return false; /* v375: con pochi piani fatti sembrerebbe vuoto */ return (m === 11) || (m === 0 && g <= 15); }
function wrapData() {
  var Y = new Date(window.LX_NOW || Date.now()); var yr = Y.getMonth() === 0 ? Y.getFullYear() - 1 : Y.getFullYear();
  var t0 = new Date(yr, 0, 1).getTime(), t1 = new Date(yr + 1, 0, 1).getTime();
  var R = (typeof feed !== 'undefined' ? feed : []).filter(function (r) { return r.ts >= t0 && r.ts < t1; });
  var P = (typeof ideas !== 'undefined' ? ideas : []).filter(function (i) { return i.ts >= t0 && i.ts < t1; });
  var by = {}; R.forEach(function (r) { by[r.n] = (by[r.n] || 0) + 1; });
  var top = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; })[0] || '';
  var sh = []; try { sh = shelvesOf(R).sort(function (a, b) { return b.c - a.c; }); } catch (e) {}
  var hearts = 0; R.forEach(function (r) { hearts += Object.keys(r.x || {}).length; });
  var done = P.filter(function (i) { return i.d; }), fav = P.filter(function (i) { return Object.keys(i.v || {}).length >= 2; })[0];
  return { yr: yr, reels: R.length, top: top, topN: top ? by[top] : 0, shelf: sh[0] || null, hearts: hearts, plans: P.length, done: done.length, fav: fav ? fav.p : '', first: done.length ? done[0].p : '' };
}
function wrapOpen() {
  var D = wrapData(); track('wrapped-apri');
  var S = [
    { e: '🎟️', h: LXT('Il vostro') + ' ' + D.yr + ' ' + LXT('con Reelta'), p: LXT('Tito ha fatto i conti. Pronti?') },
    { e: '🎬', h: D.reels + ' Reel', p: D.top ? LXT('Il più attivo:') + ' ' + D.top + ' (' + D.topN + ')' : LXT('mandati tra voi') },
    D.shelf ? { e: D.shelf.e || '📚', h: D.shelf.n, p: LXT('Il vostro scaffale preferito:') + ' ' + D.shelf.c + ' Reel' } : null,
    { e: '❤️', h: D.hearts + ' ' + LXT('reazioni'), p: LXT('Vi siete detti «mi piace» così tante volte') },
    { e: '💡', h: D.plans + ' ' + LXT('piani'), p: D.done ? D.done + ' ' + LXT('fatti davvero') + (D.first ? ' · ' + LXT('il primo:') + ' ' + D.first : '') : LXT('L’anno prossimo è quello buono per farli!') },
    D.fav ? { e: '💞', h: D.fav, p: LXT('Il piano che vi è piaciuto di più') } : null,
    { e: '✨', h: LXT('Alla prossima uscita!'), p: LXT('Condividi il vostro anno nelle storie.'), last: true }
  ].filter(Boolean);
  var M = el('div', 'wrapm'); M.id = 'wrapM'; var i = 0;
  var card = el('div', 'wrapc'), bar = el('div', 'wrapb'); S.forEach(function () { bar.appendChild(el('i')); });
  M.appendChild(bar); M.appendChild(card);
  var x = el('button', 'wrapx', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = function () { M.remove(); }; M.appendChild(x);
  var show = function () {
    var s = S[i]; card.textContent = ''; card.className = 'wrapc w' + (i % 4);
    bar.querySelectorAll('i').forEach(function (b, k) { b.className = k <= i ? 'on' : ''; });
    if (i === 0 && titoOn()) card.appendChild(titoSvg('tbig hop')); else card.appendChild(el('div', 'wre', s.e));
    card.appendChild(el('h2', null, s.h)); card.appendChild(el('p', null, s.p));
    if (s.last) {
      var sh = el('button', 'btn', '📤 ' + LXT('Condividi')); sh.type = 'button'; sh.onclick = function (e) { e.stopPropagation(); wrapShare(D); }; card.appendChild(sh);
      var cl = el('button', 'btn-o', LXT('Chiudi')); cl.type = 'button'; cl.onclick = function (e) { e.stopPropagation(); M.remove(); }; card.appendChild(cl);
      try { confetti(); } catch (e) {}
    } else card.appendChild(el('small', 'wrapt', LXT('Tocca per andare avanti')));
  };
  M.onclick = function (e) { if (e.target.closest('button')) return; var back = e.clientX < innerWidth * 0.3; if (back) { if (i > 0) i--; } else if (i < S.length - 1) i++; show(); };
  document.body.appendChild(M); show();
}
// l'immagine per le storie: disegnata sul telefono (1080×1920), niente server
function wrapShare(D) {
  track('wrapped-condividi');
  var c = document.createElement('canvas'); c.width = 1080; c.height = 1920; var g = c.getContext('2d');
  g.fillStyle = '#FF5A3C'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = 'rgba(0,0,0,.12)'; for (var yy = 20; yy < 1920; yy += 52) for (var xx = 20; xx < 1080; xx += 52) { g.beginPath(); g.arc(xx, yy, 3, 0, 7); g.fill(); }
  var txt = function (t, y, size, col, w) { g.font = '900 ' + size + 'px -apple-system,Helvetica,Arial,sans-serif'; g.fillStyle = '#16151A'; g.textAlign = 'center'; g.fillText(t, 540 + 6, y + 6, w || 960); g.fillStyle = col || '#fff'; g.fillText(t, 540, y, w || 960); };
  txt(LXT('Il nostro') + ' ' + D.yr, 300, 110); txt(LXT('con Reelta'), 430, 90, '#FFD43B');
  var rows = [['🎬', D.reels + ' Reel'], ['❤️', D.hearts + ' ' + LXT('reazioni')], ['💡', D.plans + ' ' + LXT('piani') + ' · ' + D.done + ' ' + LXT('fatti')]]; if (D.shelf) rows.push([D.shelf.e || '📚', D.shelf.n]);
  rows.forEach(function (r, k) { var y = 700 + k * 230; g.fillStyle = '#16151A'; g.fillRect(118, y - 130 + 10, 860, 180); g.fillStyle = '#FFD43B'; g.fillRect(110, y - 130, 860, 180); g.font = '90px sans-serif'; g.textAlign = 'left'; g.fillText(r[0], 150, y - 10); g.font = '900 72px -apple-system,Helvetica,Arial,sans-serif'; g.fillStyle = '#16151A'; g.fillText(r[1], 280, y - 15, 660); });
  txt('Chiedi. Guarda. Scegli.', 1720, 64); txt('joinreelta.github.io', 1810, 44, '#FFD43B');
  c.toBlob(function (b) {
    if (!b) return; var f = null; try { f = new File([b], 'reelta-' + D.yr + '.png', { type: 'image/png' }); } catch (e) {}
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: LXT('Il nostro anno con Reelta') }).catch(function () {}); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'reelta-' + D.yr + '.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }, 'image/png');
}
