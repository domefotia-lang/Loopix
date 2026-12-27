// 🃏 v403 · «Oggi» come un mazzo: una proposta alla volta, grande. Si trascina (destra Sì, sinistra un'altra) o si usano i due pulsanti; toccando la foto si apre il resto.
// Le azioni sono quelle delle schede di sempre (ogCard mette i suoi dati in C.__o): qui cambia solo come si vedono. Prima ciò che aspetta la tua risposta, poi le proposte, tre alla volta.
// window.LX_LISTA = 1 rimette l'elenco di prima (serve alle prove e per confrontare).
var MZ = { busy: false, drag: false, box: null, sig: '', go: 0 };
function mzOn() { return !window.LX_LISTA; }
function mzN() { var o = get('mzn', null); return o && o.d === tkDay() ? +o.n || 0 : 0; }
function mzPut(n) { put('mzn', { d: tkDay(), n: Math.max(0, n) }); }
// 🖼️ la foto: il fotogramma scelto dal server (fr 1–3) o la copertina verticale; poi le riserve
function ogFoto(v) { return 'https://i.ytimg.com/vi/' + v.id + '/' + (v.fr >= 1 && v.fr <= 3 ? 'oar' + v.fr : 'oardefault') + '.jpg'; }
function ogFotoFb(v) { return ['oar2', 'maxresdefault', 'hqdefault'].map(function (z) { return 'https://i.ytimg.com/vi/' + v.id + '/' + z + '.jpg'; }); }
// 💡 perché oggi: solo cose vere (il meteo che abbiamo e il tipo di posto). Se non c'è niente di vero da dire, niente
var MZ_IN = /museu?m|museo|galler|theat|teatr|cinema|restaurant|ristorant|pizzer|trattor|\bbar\b|pub\b|caf[eéf]|bakery|forno|exhibition|mostra|comedy|comic|librar|librer|tea room|afternoon tea|sala da t[eè]|spa\b|bowling|dart|arcade/i;
function mzWhy(v) {
  var w = typeof TITO_WX !== 'undefined' && TITO_WX; if (!w || !v || !v.pl) return ''; var eve = ogEve(), k = eve ? (w.ek || w.k) : w.k, t = eve && typeof w.et === 'number' ? w.et : w.t, ty = (v.pl.t || '') + ' ' + (v.pl.te || ''), out = OG_OUT.test(ty + ' ' + (v.pl.n || '')), al = MZ_IN.test(ty) && !out;
  if (al && (k === 'rain' || k === 'snow')) return '☔ ' + LXT(k === 'snow' ? 'Al coperto: fuori nevica' : 'Al coperto: fuori piove');
  if (al && typeof t === 'number' && t <= 10) return '🧣 ' + LXT('Al caldo: fuori ci sono') + ' ' + Math.round(t) + '°';
  if (out && k === 'sun') return '☀️ ' + LXT('C’è il sole: ideale all’aperto');
  return '';
}
// v408 · regole di YouTube: sulla copertina non si scrive niente e toccandola parte il video. Nome, zona e fonte stanno sotto, in un riquadro nostro: da lì si apre il resto
function mzCard(C, d) {
  var o = C.__o, c = el('article', 'mzc'); c.dataset.k = o.key; c.dataset.d = d; c.__o = o;
  var F = el('div', 'mzf'); F.appendChild(ogCover(o.img, o.emo, '', o.imgFb)); c.appendChild(F);
  if (o.play) { var vd = el('button', 'mzv'); vd.type = 'button'; vd.innerHTML = OG_PLAY; vd.setAttribute('aria-label', LXT('Guarda il video')); if (d) vd.tabIndex = -1; vd.onkeydown = function (e) { e.stopPropagation(); }; vd.onclick = function (e) { if (!e.detail && !MZ.busy) o.play(); }; F.appendChild(vd); } // con il dito ci pensa la carta (così si trascina anche da qui); con la tastiera il click
  var B = el('div', 'mzi'), T = el('div', 'mzit'); if (o.key.charAt(0) !== 'p' && o.badge) T.appendChild(el('span', 'mzb', o.badge)); T.appendChild(el('b', null, o.title)); if (o.where || o.meta) T.appendChild(el('span', null, o.where ? o.where.replace(/^📍 /, '') : o.meta)); if (o.why) T.appendChild(el('em', null, o.why));
  var yt = /ytimg\.com/.test(o.img || ''); if (yt) T.appendChild(el('small', null, '▶ YouTube' + (o.key.charAt(0) === 'p' && o.meta ? ' · ' + o.meta.replace(/^▶ /, '') : ''))); B.appendChild(T); B.appendChild(el('i', 'mzpi', '›'));
  B.appendChild(el('span', 'mzs si', '👍 ' + LXT('SÌ'))); B.appendChild(el('span', 'mzs no', LXT('UN’ALTRA'))); c.appendChild(B);
  mzPosa(c, d); return c;
}
function mzPosa(c, d) { c.style.transform = 'translateY(' + d * -13 + 'px) scale(' + (1 - d * .055) + ')'; c.style.opacity = d > 2 ? 0 : 1; }
// il mazzo vero e proprio. L: schede di ogCard, S: lo spazio dove va messo
function mzBuild(L, info) {
  var sig = L.slice(0, 3).map(function (C) { return C.dataset.k + (C.__o.why || ''); }).join('|') + '#' + info.n + '#' + (MZ.un ? 1 : 0) + '#' + (window.LX_LANG || 'it'); if (MZ.box && MZ.sig === sig) return MZ.box; // niente è cambiato: la foto non sfarfalla
  var W = el('div', 'mz'), K = el('div', 'mzk'); W.id = 'mz'; MZ.box = W; MZ.sig = sig; W.appendChild(K);
  L.slice(0, 3).map(function (C, d) { return mzCard(C, d); }).reverse().forEach(function (c) { K.appendChild(c); });
  var top = K.lastChild, o = top.__o, A = el('div', 'mza'), no = el('button', 'mzno', LXT(o.key.charAt(0) === 'p' ? 'Un’altra' : o.noT || 'Un’altra')), si = el('button', 'mzsi', '👍 ' + LXT('Sì')); no.type = si.type = 'button';
  no.onclick = function () { mzVia(top, -1); }; si.onclick = function () { mzVia(top, 1); }; A.appendChild(no);
  if (o.later) { var lt = el('button', 'mzlt', '📅'); lt.type = 'button'; lt.setAttribute('aria-label', LXT('Altro giorno')); lt.onclick = function () { mzLater(top); }; A.appendChild(lt); }
  A.appendChild(si); W.appendChild(A);
  var H = el('div', 'mzh'); if (o.key.charAt(0) === 'p') { for (var k = 0; k < 3; k++) H.appendChild(el('i', k === info.n % 3 ? 'on' : k < info.n % 3 ? 'ok' : '')); H.appendChild(el('span', null, (info.n % 3 + 1) + ' ' + LXT('di') + ' 3')); } else H.appendChild(el('span', null, LXT('Tocca a te'))); mzUndo(H); W.insertBefore(H, K);
  mzPrendi(top); return W;
}
// ↩️ «Annulla» sta nella riga del contatore: in basso coprirebbe i due pulsanti
function mzUndo(H) { if (!MZ.un) return; var b = el('button', 'mzu', '↩️ ' + annullaT()); b.type = 'button'; b.onclick = function () { var f = MZ.un; MZ.un = null; MZ.sig = ''; if (f) f(); track('oggi-annulla'); oggiRender(); ogTab(); }; H.appendChild(b); }
function mzPrendi(c) {
  var x = 0, y = 0, vx = 0, t = 0, m = 0, p = null, asse = '';
  c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', c.__o.title + ': ' + LXT('tocca per saperne di più'));
  c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mzApri(c); } else if (e.key === 'ArrowRight') mzVia(c, 1); else if (e.key === 'ArrowLeft') mzVia(c, -1); };
  var g = function () { var r = x / Math.max(320, innerWidth), q = Math.min(1, Math.abs(r) * 2.4); c.style.transform = 'translate3d(' + x + 'px,' + y * .35 + 'px,0) rotate(' + r * 18 + 'deg)'; c.querySelector('.si').style.opacity = Math.max(0, Math.min(1, r * 4 - .25)); c.querySelector('.no').style.opacity = Math.max(0, Math.min(1, -r * 4 - .25)); [].forEach.call(c.parentNode ? c.parentNode.children : [], function (z) { var d = +z.dataset.d; if (d) mzPosa(z, d - q); }); };
  c.addEventListener('pointerdown', function (e) { if (MZ.busy || (e.button && e.button > 0)) return; p = { x: e.clientX, y: e.clientY, px: e.clientX, f: !!(e.target.closest && e.target.closest('.mzf')) }; t = e.timeStamp; vx = m = 0; asse = ''; });
  c.addEventListener('pointermove', function (e) { if (!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y; m = Math.max(m, Math.abs(dx) + Math.abs(dy));
    if (!asse && m > 8) { asse = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (asse === 'x') { MZ.drag = true; try { c.setPointerCapture(e.pointerId); } catch (z) {} } } // in verticale scorre la pagina
    if (asse !== 'x') return; vx = vx * .6 + (e.clientX - p.px) / Math.max(1, e.timeStamp - t) * .4; p.px = e.clientX; t = e.timeStamp; x = dx; y = dy; g(); });
  var fine = function (e, annulla) { if (!p) return; var foto = p.f; p = null; MZ.drag = false; if (!annulla && m <= 8) { if (foto && c.__o.play) { track('mazzo-video'); c.__o.play(); } else mzApri(c); return; } if (asse !== 'x') return; if (e.timeStamp - t > 70) vx = 0; var f = x + vx * 180;
    if (!annulla && Math.abs(f) > innerWidth * .32) { mzVia(c, f > 0 ? 1 : -1, x, y); return; } mzTorna(c, function () { return [x, y]; }, function (a, b) { x = a; y = b; g(); }, vx * 16); };
  c.addEventListener('pointerup', function (e) { fine(e); }); c.addEventListener('pointercancel', function (e) { fine(e, true); });
  c.__zero = function () { x = y = 0; g(); };
}
function mzTorna(c, leggi, metti, v) { if (RMO) { metti(0, 0); return; } var w = 0, giro = function () { if (MZ.drag || !c.isConnected) return; var a = leggi(); v += -a[0] * .16; w += -a[1] * .16; v *= .76; w *= .76; metti(a[0] + v, a[1] + w); if (Math.abs(a[0]) + Math.abs(v) + Math.abs(w) > .5) requestAnimationFrame(giro); else metti(0, 0); }; giro(); }
function mzFatto(o, dir) { // quante proposte ho visto oggi (non contano quelle dell'altra persona)
  MZ.un = null; if (o.key.charAt(0) === 'p') mzPut(mzN() + 1); (dir > 0 ? o.yes : o.no)(); track(dir > 0 ? 'mazzo-si' : 'mazzo-altra');
  if (dir < 0 && o.undo) MZ.un = (function () { if (o.key.charAt(0) === 'p') mzPut(mzN() - 1); o.undo(); });
}
function mzVia(c, dir, x, y) {
  if (MZ.busy) return; var o = c.__o; if (dir > 0 && o.limit && ogFull()) { if (c.__zero) c.__zero(); ogFullMsg(); return; }
  MZ.busy = true; try { navigator.vibrate && navigator.vibrate(dir > 0 ? 14 : 6); } catch (e) {} c.querySelector(dir > 0 ? '.si' : '.no').style.opacity = 1;
  c.style.transition = 'transform .32s cubic-bezier(.3,.2,.7,1)'; [].forEach.call(c.parentNode.children, function (z) { var d = +z.dataset.d; if (d) { z.style.transition = 'transform .32s cubic-bezier(.2,.9,.3,1),opacity .3s'; mzPosa(z, d - 1); } }); void c.offsetWidth; c.style.transform = 'translate3d(' + dir * innerWidth * 1.25 + 'px,' + ((y || 0) * .6 - 20) + 'px,0) rotate(' + dir * 26 + 'deg)';
  setTimeout(function () { MZ.busy = false; MZ.sig = ''; mzFatto(o, dir); oggiRender(); ogTab(); }, RMO ? 0 : 300);
}
function mzLater(c) { var o = c.__o; if (MZ.busy || !o.later) return; o.later(function () { MZ.sig = ''; ogSoon(); }); }
// 🔎 il resto: la foto si apre a tutto schermo, sotto ci sono video, mappa, canale e «Per dopo»
function mzApri(c) {
  if (MZ.busy || $('mzD')) return; var o = c.__o, r = c.getBoundingClientRect(), D = el('div', 'mzd'); D.id = 'mzD'; D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); D.setAttribute('aria-label', o.title); track('mazzo-apri');
  var da = 'inset(' + Math.max(0, r.top) + 'px ' + Math.max(0, innerWidth - r.right) + 'px ' + Math.max(0, innerHeight - r.bottom) + 'px ' + Math.max(0, r.left) + 'px round 28px)', tutto = 'inset(0px 0px 0px 0px round 0px)';
  var Z = el('div', 'mzdz'), F = el('div', 'mzdf'); F.appendChild(ogCover(o.img, o.emo, '', o.imgFb)); if (o.play) { var pv = el('span', 'mzv'); pv.innerHTML = OG_PLAY; F.appendChild(pv); F.onclick = function () { chiudi(o.play); }; } D.appendChild(Z); D.appendChild(F);
  var chiudi = function (f) { if (D.__x) return; D.__x = 1; var fin = function () { D.remove(); if (typeof f === 'function') f(); else try { c.focus({ preventScroll: true }); } catch (e) {} }; if (RMO || !D.animate) { fin(); return; } var a = D.animate([{ clipPath: tutto }, { clipPath: da }], { duration: 300, easing: 'cubic-bezier(.5,0,.1,1)' }); a.onfinish = a.oncancel = fin; };
  var X = el('button', 'mzdx', '✕'); X.id = 'mzDx'; X.type = 'button'; X.setAttribute('aria-label', LXT('Chiudi')); X.onclick = function () { chiudi(); }; Z.appendChild(X);
  var T = el('div', 'mzdt'), G = el('div', 'mzdg'), voce = function (e, t, f, href) { var b = el(href ? 'a' : 'button', 'mzdb'); if (href) { b.href = href; b.target = '_blank'; b.rel = 'noopener'; } else b.type = 'button'; b.appendChild(el('span', null, e)); b.appendChild(el('b', null, LXT(t))); b.onclick = f; G.appendChild(b); };
  T.appendChild(el('h2', null, o.title)); if (o.where) T.appendChild(el('p', 'mzdw', o.where)); if (o.why) T.appendChild(el('p', 'mzdy', o.why)); if (o.meta) T.appendChild(el('p', 'mzdm', o.meta));
  if (o.play) voce('▶️', 'Guarda il video', function () { chiudi(o.play); }); if (o.mappa) voce('📍', 'Mappa e prezzi', function () { track('mazzo-mappa'); }, o.mappa);
  if (o.save) voce('🤍', 'Per dopo', function () { chiudi(function () { ogSaveLater(o.save); mzFatto({ key: o.key, no: o.no }, -1); MZ.sig = ''; oggiRender(); }); }); if (o.write && ogDuo()) voce('💬', 'Scrivi', function () { chiudi(function () { ogWrite(o.write); }); }); if (o.more) voce('⋯', 'Altre scelte', function () { chiudi(o.more); }); if (o.later) voce('📅', 'Altro giorno', function () { chiudi(function () { mzLater(c); }); }); T.appendChild(G); D.appendChild(T);
  var A = el('div', 'mza'), no = el('button', 'mzno', LXT(o.noT || 'Un’altra')), si = el('button', 'mzsi', '👍 ' + LXT('Sì')); no.type = si.type = 'button'; no.onclick = function () { chiudi(function () { mzVia(c, -1); }); }; si.onclick = function () { chiudi(function () { mzVia(c, 1); }); }; A.appendChild(no); A.appendChild(si); D.appendChild(A);
  D.onkeydown = function (e) { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } };
  document.body.appendChild(D); try { X.focus({ preventScroll: true }); } catch (e) {} if (!RMO && D.animate) { D.animate([{ clipPath: da }, { clipPath: tutto }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); F.animate([{ transform: 'translateY(7%) scale(1.1)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); [].forEach.call(T.children, function (z, k) { z.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 90 + k * 45, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.2,1)' }); }); }
}
// finite le tre: si decide, oppure altre tre. Niente scorrimento senza fine
function mzFine() {
  var W = el('div', 'mz mzend'); W.id = 'mz'; MZ.box = null; MZ.sig = ''; if (MZ.un) { var H = el('div', 'mzh'); mzUndo(H); W.appendChild(H); } var C = el('div', 'mzfin'); if (titoOn()) C.appendChild(titoSvg('tmini hop')); var ns = vdSolo() ? vdScelti().length : 0, at = !ns && vdMandati().some(function (r) { return !r.si && !r.no; }); C.appendChild(el('h2', null, LXT(at ? 'Mandato! Ora sceglie l’altra persona' : ns ? (ns === 1 ? 'Ne hai scelto uno. Ora tocca all’altra persona' : 'Ora tocca all’altra persona: sceglie tra i tuoi') : 'Tre viste. Vi serve una mano?')));
  if (ns) { var mm = el('button', 'mzsi', '💌 ' + LXT(ns === 1 ? 'Mandalo' : 'Mandali')); mm.type = 'button'; mm.id = 'mzManda'; mm.onclick = vdManda; C.appendChild(mm); C.appendChild(el('p', 'mzp2', LXT('Apre il link, tocca quello che le piace ed è deciso. Niente da scaricare.'))); }
  else if (at) C.appendChild(el('p', 'mzp2', LXT('Appena tocca un posto, lo vedi qui. Intanto puoi chiudere.')));
  else if (isLon(cityGet() || 'Londra') && typeof decidiOpen === 'function') { var d = el('button', 'mzsi', '🎲 ' + LXT(ogDecLbl())); d.type = 'button'; d.onclick = decidiOpen; C.appendChild(d); }
  var a = el('button', 'mzno', LXT('Altre tre')); a.type = 'button'; a.id = 'mzAltre'; a.onclick = function () { MZ.go = mzN(); track('mazzo-altre-tre'); oggiRender(); }; C.appendChild(a); W.appendChild(C); return W;
}
function mzAlto(W) { var P = $('oggi'); if (!W || !P) return; requestAnimationFrame(function () { if (!W.isConnected) return; var a = P.getBoundingClientRect(), n = $('tabs') ? $('tabs').getBoundingClientRect().top : a.bottom, sopra = W.getBoundingClientRect().top - a.top + P.scrollTop, h = Math.min(a.bottom, n) - a.top - sopra - 10; W.style.setProperty('--mh', Math.max(330, Math.min(720, h)) + 'px'); }); }
// l'intestazione corta: la domanda, il meteo e una lente
function mzTesta(H, cerca) {
  var R = el('div', 'mzt'), T = el('div'); T.appendChild(el('h2', 'ogq', ogQuestion())); var cx = ogCtxLine(); if (cx) { var b = el('button', 'ogcx', cx.split(' · ')[0] + ' · ' + LXT('cambia')); b.type = 'button'; b.onclick = function () { track('citta-cambia-oggi'); cityPick(function () { oggiRender(); }); }; T.appendChild(b); }
  var al = ogS().data && ogS().data.altro; if (al) { var pa = el('p', 'mzal', al === '-' ? LXT('Per ora le proposte pronte sono a Londra.') : LXT('Proposte pronte solo per Londra: per') + ' ' + LXT(al) + ' ' + LXT('usa la lente.')); T.appendChild(pa); if (T.querySelector('.ogcx')) T.querySelector('.ogcx').textContent = '📍 ' + LXT('Londra') + ' · ' + LXT('cambia'); }
  var l = el('button', 'mzq'); l.type = 'button'; l.id = 'mzQ'; l.setAttribute('aria-label', LXT('Cerca')); l.appendChild(icoEl('search')); l.onclick = cerca; R.appendChild(T); R.appendChild(l); H.appendChild(R);
  // 🔍 v425 · la ricerca vera, in cima, come nelle app dei negozi (la lente resta per chi la cerca lì)
  var qa = el('button', 'mzask'); qa.type = 'button'; qa.id = 'mzAsk'; qa.appendChild(icoEl('search')); qa.appendChild(el('span', null, LXT(typeof ogIoSolo === 'function' && ogIoSolo() ? 'Cosa ti va? Scrivilo qui' : 'Cosa vi va? Scrivilo qui'))); qa.onclick = function () { track('oggi-cerca-barra'); cerca(); }; H.appendChild(qa); l.hidden = true;
}
