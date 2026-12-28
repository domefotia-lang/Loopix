/* ---- gesti, come nelle app social ----
   ← → cambia pagina · doppio tocco = ❤️ · tieni premuto un Reel = menu · tira giù il feed = aggiorna
   nel lettore: ← → Reel dopo / prima, ↓ chiude. (Sopra il video i tocchi vanno al video stesso.) */
var TABS = ['xpl', 'main', 'ideas', 'chat'];
function curPane() { var p = document.querySelector('.pane.show'); return p ? p.id : ''; }
// dentro una fila che scorre di lato (storie, esempi, schermate): lo scorrimento è suo, non cambia scheda
function inHScroll(t) { for (var e = t; e && e !== document.body && e.nodeType === 1; e = e.parentElement) { if (e.scrollWidth > e.clientWidth + 2) { var o = getComputedStyle(e).overflowX; if (o === 'auto' || o === 'scroll') return true; } } return false; }
function gestOk(t) { return !document.querySelector('.mod.open,#dw.open') && !(t && t.closest && t.closest('input,textarea,select,.fview,.retr,#decC,.mz,.mzd')) && !inHScroll(t); }
// ☰ menu laterale: le cose che si usano ogni tanto. Quelle di tutti i giorni restano nelle schede in basso.
// «Annulla» dopo un gesto = Undo; nelle finestre invece = Cancel (dizionario)
function annullaT() { return window.LX_LANG === 'en' ? 'Undo' : window.LX_LANG === 'es' ? 'Deshacer' : 'Annulla'; }
function dwNews() {
  var n = { keep: 0, pin: 0, dec: 0 };
  try { n.keep = Object.keys(keeps).length; } catch (e) {}
  try { n.pin = msgs.filter(function (m) { return m.pin; }).length; } catch (e) {}
  try { n.dec = toDecide().length; } catch (e) {}
  return n;
}
function dwDot() { var d = $('hdDot'); if (d) d.hidden = !dwNews().dec; }
function dwGo(pane, card, f) {
  dwClose(); showPane(pane);
  if (card) setTimeout(function () { var c = $(card); if (!c) return; accOpen(c, true); c.scrollIntoView({ block: 'start', behavior: 'smooth' }); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }, 80);
  if (f) setTimeout(f, 120);
}
// 🎟️ i personaggi negli adesivi del menu: Tito e Zuli con il cuore (i vostri gusti), Tito con la mappa (idee per uscire)
function dwDuo() { var s = el('span', 'dwe dwart dwduo'); if (typeof titoOn === 'function' && !titoOn()) { s.textContent = '❤️'; return s; } s.appendChild(titoSvg('dwa')); s.appendChild(el('span', 'dwh', '❤️')); return s; }
var DW_MAP = '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M3 8 L20 3 L40 9 L57 4 V36 L40 41 L20 35 L3 40Z" fill="#FFF4D6" stroke="#16151A" stroke-width="3" stroke-linejoin="round"/><path d="M20 3 V35 M40 9 V41" stroke="#16151A" stroke-width="2"/><path d="M8 32 Q16 18 26 24 T48 14" fill="none" stroke="#FF5A3C" stroke-width="2.5" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M48 18 C45 14 44 12 44 10 A4 4 0 0 1 52 10 C52 12 51 14 48 18Z" fill="#FF5A3C" stroke="#16151A" stroke-width="2"/></svg>';
function dwMap() { var s = el('span', 'dwe dwart dwmap'); if (typeof titoOn === 'function' && !titoOn()) { s.textContent = '🗺️'; return s; } s.appendChild(titoSvg('dwa')); var m = el('span', 'dwm'); m.innerHTML = DW_MAP; s.appendChild(m); return s; }
function dwOpen() {
  if (!me || !me.name) return; // prima di entrare in un cerchio il menu non ha ancora niente da mostrare
  var P = $('dwP'); P.textContent = ''; var n = dwNews();
  var mb = el('button', 'me'); mb.type = 'button'; mb.appendChild(avatar(me.name)); var tx = el('div'); tx.appendChild(el('b', null, me.name)); tx.appendChild(el('small', null, 'Il tuo profilo ›')); mb.appendChild(tx);
  mb.onclick = function () { dwGo('prof'); }; P.appendChild(mb);
  var rf = el('button', 'dwref'); rf.type = 'button'; rf.appendChild(el('b', null, '💌 Consiglia Reelta')); rf.appendChild(el('small', null, 'Mandala a chi vuoi: arriva con il link giusto'));
  rf.onclick = function () { dwClose(); track('consiglia-menu'); $('refGo').click(); }; // v413: non più in cima: prima si usa l'app, poi la si consiglia (in fondo al menu)
  // 🎟️ adesivi: le cose che si usano davvero, con il contatore quando c'è qualcosa
  var G = el('div', 'dwg'), tile = function (e, t, f, cnt, hot) { var b = el('button', 'dwt'); b.type = 'button'; b.appendChild(typeof e === 'string' ? el('span', 'dwe', e) : e); b.appendChild(el('b', null, LXT(t))); if (cnt) b.appendChild(el('em', hot ? 'hot' : null, String(cnt))); b.onclick = f; G.appendChild(b); };
  var nN = $('bellN').hidden ? 0 : (+$('bellN').textContent || 1); tile('🔔', 'Novità', function () { dwClose(); bellOpen(); }, nN, nN ? 1 : 0); // la campanella vive qui, con il suo numero
  tile('👥', 'Persone e inviti', function () { dwGo('circle'); });
  tile(dwDuo(), 'I vostri gusti', function () { dwGo('xpl', null, function () { inspLoad('§gusti'); }); });
  // v397: niente doppioni della barra in basso (Cerca, Piani, Libreria); le cose rare stanno in «Altro»
  if (n.keep) tile('🔖', 'Reel tenuti', function () { dwGo('main', null, function () { fview = 'keep'; render(); }); }, n.keep);
  if (n.pin) tile('📌', 'Pinned', function () { dwGo('chat', null, pinOpen); }, n.pin);
  if (srvOn() && !OGGI_ON) tile(dwMap(), 'Idee per uscire', function () { dwClose(); inspOpen(); });
  P.appendChild(G);
  if (typeof wrapOn === 'function' && wrapOn() && feed.length >= 3) { var wb = el('button', 'dwplus dwwrap'); wb.type = 'button'; wb.appendChild(el('span', 'wre0', '🎁')); var wx = el('div'); wx.appendChild(el('b', null, LXT('Il vostro anno con Reelta'))); wx.appendChild(el('small', null, LXT('Tito ha fatto i conti: guardate!'))); wb.appendChild(wx); wb.onclick = function () { dwClose(); wrapOpen(); }; P.appendChild(wb); }
  var plusShown = false && srvOn() && smartPlus(); /* v375: niente annunci di un Plus prima del consenso scritto dell'HR */
  if (plusShown) { var tp = el('button', 'dwplus'); tp.type = 'button'; if (titoOn()) tp.appendChild(titoSvg('tmini')); var tpx = el('div'); tpx.appendChild(el('b', null, '✨ Tito Plus')); tpx.appendChild(el('small', null, LXT('In arrivo · scopri cosa farà'))); tp.appendChild(tpx); tp.onclick = function () { dwClose(); plusOpen('menu'); }; P.appendChild(tp); }
  // ⚙️ v397: in vista solo le 5 voci che servono; il resto si apre con «Altro»
  var pills = function (rows, cl) { var w = el('div', 'dwpw' + (cl || '')); rows.forEach(function (r) { var b = el('button', 'dwpl'); b.type = 'button'; b.textContent = r[0] + ' ' + LXT(r[1]); b.onclick = r[2]; w.appendChild(b); }); return w; };
  var SZ = el('div', 'sec dwps'), altro = [];
  if (typeof dropOk === 'function' && dropOk()) altro.push(['📲', 'Condividi da Instagram', function () { dwClose(); dropOpen(); }]);
  if (typeof inBrowser !== 'undefined' && inBrowser && !window.__inst) altro.push(['🏠', 'Mettila sulla Home', function () { dwClose(); instGo(); }]);
  altro.push(['🎯', 'Le tue proposte', function () { try { dwClose(); } catch (e) {} setTimeout(ogPrefOpen, 200); }], ['💾', 'Copia di sicurezza', function () { dwGo('style', 'bkC'); }], ['🔑', 'Privacy e PIN', function () { dwGo('style', 'rsC'); }]);
  if (!plusShown) altro.push(['⭐', 'Reelta Plus · in arrivo', function () { dwClose(); plusAsk(); }]);
  altro.unshift(['🔔', 'Notifiche', function () { dwGo('style', 'ntC'); }], ['🔒', 'Privacy in breve', function () { dwClose(); privOpen('menu'); }]); // v413: in vista solo 3 voci + «Altro»
  var W1 = pills([['❓', 'Come si usa', function () { dwClose(); $('help').click(); }], ['🛠️', 'Segnala un problema', function () { dwClose(); $('bug').click(); }], ['⚙️', 'Tutte le impostazioni', function () { dwGo('style'); }]]), W2 = pills(altro, ' dwalt'); W2.hidden = true; W2.id = 'dwAlt';
  var ba = el('button', 'dwpl dwpiu', '⋯ ' + LXT('Altro')); ba.type = 'button'; ba.setAttribute('aria-expanded', 'false'); ba.setAttribute('aria-controls', 'dwAlt'); ba.onclick = function () { W2.hidden = !W2.hidden; ba.setAttribute('aria-expanded', String(!W2.hidden)); if (!W2.hidden) W2.scrollIntoView({ block: 'nearest' }); }; W1.appendChild(ba);
  SZ.appendChild(W1); SZ.appendChild(W2); P.appendChild(SZ); rf.classList.add('dwrefq'); P.appendChild(rf); // «Consiglia Reelta» in fondo, quieto
  P.appendChild(el('div', 'ft', 'Reelta ' + APP_VER + ' · privata e cifrata'));
  P.appendChild(el('div', 'ft', '© 2026 Reelta. Tutti i diritti riservati.'));
  var D = $('dw'); D.classList.add('open'); D.setAttribute('aria-hidden', 'false'); $('hdSet').setAttribute('aria-expanded', 'true'); $('av').setAttribute('aria-expanded', 'true');
  setTimeout(function () { var f = P.querySelector('button'); if (f) f.focus({ preventScroll: true }); }, 60);
}
function dwClose() {
  var D = $('dw'); if (!D.classList.contains('open')) return;
  D.classList.remove('open'); D.setAttribute('aria-hidden', 'true'); $('hdSet').setAttribute('aria-expanded', 'false'); $('av').setAttribute('aria-expanded', 'false'); try { if (D.contains(document.activeElement)) $('av').focus({ preventScroll: true }); } catch (e) {}
}
function heartAt(item) { var h = el('div', 'bigheart', '❤️'); item.appendChild(h); setTimeout(function () { h.remove(); }, 900); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} }
function rxPress(b, r) {
  var t = null, long = false;
  function start() { long = false; clearTimeout(t); t = setTimeout(function () { long = true; try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} rxPick(b, r); }, 420); }
  function stop() { clearTimeout(t); }
  b.addEventListener('touchstart', start, { passive: true }); b.addEventListener('mousedown', start);
  ['touchend', 'touchmove', 'touchcancel', 'mouseup', 'mouseleave'].forEach(function (ev) { b.addEventListener(ev, stop, { passive: true }); });
  b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  b.onclick = function (e) { if (long) { long = false; e.preventDefault(); return; } var m = (r.x || {})[me.name]; react(r.id, m || '❤️'); if (!m) { var it = b.closest('.item'); if (it) heartAt(it); } rxHint(); };
}
function rxPick(b, r) {
  var old = document.querySelector('.rxpick'); if (old) old.remove();
  var p = el('div', 'rxpick'); p.setAttribute('role', 'menu');
  EMO.forEach(function (e) { var x = el('button', ((r.x || {})[me.name] === e ? 'mine' : ''), e); x.type = 'button'; x.setAttribute('aria-label', 'Reagisci ' + e); x.onclick = function (ev) { ev.stopPropagation(); react(r.id, e); p.remove(); }; p.appendChild(x); });
  document.body.appendChild(p);
  var q = b.getBoundingClientRect(); p.style.left = Math.max(8, Math.min(innerWidth - p.offsetWidth - 8, q.left)) + 'px'; p.style.top = Math.max(8, q.top - p.offsetHeight - 10) + 'px';
  setTimeout(function () { document.addEventListener('click', function off(e) { if (!p.contains(e.target)) { p.remove(); document.removeEventListener('click', off, true); } }, true); }, 50);
}
function rxHint() { if (get('rxtip', 0)) return; put('rxtip', 1); $('mh').textContent = 'Tieni premuto il cuore per 😂 😮 🔥'; }
// cestino: un tocco toglie il Reel dal mio telefono (con «Annulla»); se è mio posso anche eliminarlo per tutti
function reelTrash(r) {
  if (r.n === me.name || me.role === 'host') return sheet('🗑 ' + LXT('Togliere questo Reel?'), '', [
    { t: '🙈 ' + LXT('Solo dal mio telefono'), f: function () { trashHide(r); } },
    { t: '🗑 Elimina per tutti', red: true, f: function () { delReel(r.id); } }
  ]);
  trashHide(r);
}
function trashHide(r) {
  var i = feed.indexOf(r), k = !!keeps[r.id]; hideReel(r.id); track('cestino');
  var old = document.querySelector('.undob'); if (old) old.remove();
  var u = el('div', 'undob'); u.setAttribute('role', 'status'); u.appendChild(el('span', null, LXT('Tolto dal tuo telefono.')));
  var b = el('button', null, annullaT()); b.type = 'button';
  b.onclick = function () { u.remove(); rhid = rhid.filter(function (x) { return x !== r.id; }); put('rhid', rhid); if (!find(r.id)) { feed.splice(Math.max(0, Math.min(i, feed.length)), 0, r); put('feed', feed); } if (k) { keeps[r.id] = keeps[r.id] || 1; put('keep', keeps); } render(); track('cestino-annulla'); $('mh').textContent = LXT('Rimesso.'); };
  u.appendChild(b); document.body.appendChild(u); setTimeout(function () { u.remove(); }, 6000);
}
// 🎟️ il menu del Reel: una griglia di adesivi (le cose che si fanno spesso) e in fondo link piccoli per quelle rare. Niente tendina enorme.
function sheetTk(title, tiles, links) {
  var old = $('tkM'); if (old) old.remove();
  var M = el('div', 'mod tkm open'); M.id = 'tkM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var B = el('div', 'card box'); B.style.maxWidth = '360px'; B.style.width = '100%'; M.appendChild(B);
  var close = function () { M.remove(); }; M.onclick = function (e) { if (e.target === M) close(); };
  var H = el('div', 'tkh'); H.appendChild(titoSvg('tmini')); var h3 = el('h3', null, title); h3.id = 'tkT'; M.setAttribute('aria-labelledby', 'tkT'); H.appendChild(h3);
  var x = el('button', 'tkx', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = close; H.appendChild(x); B.appendChild(H);
  var G = el('div', 'tkg'); tiles.forEach(function (o) { var b = el('button', 'tkt'); b.type = 'button'; b.appendChild(el('span', null, o.e)); b.appendChild(document.createTextNode(o.t)); b.onclick = function () { close(); o.f(); }; G.appendChild(b); }); B.appendChild(G);
  if (links.length) { var L = el('div', 'tkl'); links.forEach(function (o) { var b = el('button', o.red ? 'red' : '', o.t); b.type = 'button'; b.onclick = function () { close(); o.f(); }; L.appendChild(b); }); B.appendChild(L); }
  document.body.appendChild(M); try { G.firstChild.focus({ preventScroll: true }); } catch (e) {}
  return M;
}
// 📺 «Guardiamolo insieme»: se l'altra persona è collegata partite subito (stesso Reel, 3·2·1, pausa per tutti);
// se non c'è, le lascio un invito sul Reel (con l'ora), così lo vede e quando ci siete tutti e due si parte
function watchTogether(r) {
  if (!r) return;
  if (typeof others === 'function' && others()) { goParty(r.id); return; }
  comment(r.id, '📺 ' + LXT('Guardiamolo insieme quando ci sei?'));
  $('mh').textContent = LXT('Ho lasciato un invito sul Reel: quando siete collegati tutti e due, tocca di nuovo «Guardiamolo insieme».');
  track('guardiamo-invito');
}
function reelMenu(r) {
  var src = /tiktok/.test(r.u) ? 'TikTok' : /youtu/.test(r.u) ? 'YouTube' : /instagram/.test(r.u) ? 'Instagram' : '';
  var tiles = [
    { e: '🔖', t: keeps[r.id] ? LXT('Non tenere più') : LXT('Tieni'), f: function () { keepToggle(r.id); } },
    { e: '✨', t: LXT('Fanne un piano'), f: function () { openIdea(r.id); } },
    smartGift(r) ? { e: '🎁', t: LXT('Lista regali'), f: function () { giftAdd({ t: r.c || '', r: r.id }); } } : null,
    { e: '📝', t: LXT('Di cosa parla?'), f: function () { sumOpen(r); } },
    (r.aiX && r.aiX.k === 'ricetta') ? { e: '🛒', t: LXT('Lista della spesa'), f: function () { spesaOpen({ n: r.aiX.p || clean(r.c || '', 80), v: ytIdOf(r.u) }); } } : smartSapere(r) ? { e: '⚠️', t: LXT('Da sapere'), f: function () { saperOpen(saperFromReel(r)); } } : null,
    { e: '📺', t: LXT('Guardiamolo insieme'), f: function () { watchTogether(r); } }
  ].filter(Boolean);
  var links = [{ t: '💬 ' + LXT('Commenti') + (src ? ' ' + src : ''), f: function () { track('leggi-commenti'); window.open(r.u, '_blank', 'noopener'); } }];
  if (r.n !== me.name) links.push({ t: '⋯ ' + LXT('Altre azioni'), f: function () { moreFor('reel', r); } });
  if (r.n !== me.name) links.push({ t: '🙈 ' + LXT('Togli dal mio telefono'), f: function () { hideReel(r.id); } });
  if (r.n === me.name || me.role === 'host') links.push({ t: '🗑 ' + LXT('Elimina per tutti'), red: true, f: function () { delReel(r.id); } });
  sheetTk(r.c ? '“' + r.c.slice(0, 40) + '”' : LXT('Reel di') + ' ' + r.n, tiles, links);
}
(function () {
  var x0 = 0, y0 = 0, t0 = 0, tg = null, lp = null, moved = false, lastTap = { t: 0, x: 0, y: 0 }, pull = 0;
  var ptr = el('div', null, '↓ Tira per aggiornare'); ptr.id = 'ptr';
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { tg = null; return; }
    var iv = $('ideaV'); if (iv && iv.classList.contains('open')) { tg = null; return; } // v395: nel lettore i gesti sono suoi: prima lo stesso dito cambiava anche la pagina sotto
    tg = e.target; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); moved = false; pull = 0;
    clearTimeout(lp);
    var item = tg.closest && tg.closest('#feed .item');
    if (item && gestOk(tg) && (!tg.closest('button,a') || tg.closest('.mtap'))) lp = setTimeout(function () { if (moved) return; var r = find(item.dataset.id); if (r) { try { navigator.vibrate && navigator.vibrate(15); } catch (x) {} reelMenu(r); tg = null; } }, 550);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!tg) return; var dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { moved = true; clearTimeout(lp); }
    var bm = tg.closest && tg.closest('#clog .msg');
    if (bm && dx > 0 && dx > Math.abs(dy) * 1.5) { bm.classList.add('swp'); bm.style.transform = 'translateX(' + Math.min(70, dx * 0.6) + 'px)'; }
    var fd = $('feed');
    if (curPane() === 'main' && fd.scrollTop <= 0 && dy > 0 && dy > Math.abs(dx) * 1.5 && gestOk(tg) && fd.contains(tg)) {
      pull = dy; if (!ptr.parentNode) $('main').appendChild(ptr);
      ptr.textContent = dy > 90 ? '↻ Lascia per aggiornare' : '↓ Tira per aggiornare'; ptr.style.transform = 'translate(-50%,' + Math.min(40, dy / 3 - 20) + 'px)';
    }
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    clearTimeout(lp); if (!tg) return; var t = tg; tg = null;
    var c = e.changedTouches[0], dx = c.clientX - x0, dy = c.clientY - y0, dt = Date.now() - t0;
    if (pull) { var go = pull > 90; pull = 0; if (go) { ptr.textContent = '↻ Aggiorno…'; if (srvOn()) mbPull(true); try { if (me && me.role !== 'host' && !(hostConn && hostConn.open)) again(); } catch (x) {} render(); setTimeout(function () { ptr.style.transform = ''; ptr.textContent = '✓ Aggiornato'; setTimeout(function () { ptr.remove(); }, 400); }, 900); } else { ptr.style.transform = ''; setTimeout(function () { ptr.remove(); }, 200); } return; }
    var bm = t.closest && t.closest('#clog .msg');
    if (bm) { bm.classList.remove('swp'); bm.style.transform = ''; if (Math.abs(dx) > Math.abs(dy) * 1.5 && Math.abs(dx) > 20) { if (dx > 55) startReply(bm.dataset.id); return; } }
    var horiz = Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8 && dt < 700;
    if ($('dw').classList.contains('open')) { if (horiz && dx < 0) dwClose(); return; }
    if (horiz && dx > 0 && x0 < 28 && !inHScroll(t) && !(t.closest && t.closest('.mz,.mzd')) && curPane() !== 'pl' && curPane() !== 'setup' && !document.querySelector('.mod.open')) { dwOpen(); return; }
    if (!gestOk(t)) return;
    var pane = curPane();
    // sul Reel nel feed: verso sinistra = ✨ Piano; sopra i video niente cambio di scheda per sbaglio
    var fit = pane === 'main' && t.closest && t.closest('#feed .item'), onv = fit && t.closest('.mph,.mwrap,.mtap,.igcrop');
    if (onv && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && dt < 700) { if (dx < 0 && find(fit.dataset.id)) { track('swipe-piano'); openIdea(fit.dataset.id); } return; }
    // scorrimento orizzontale
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && dt < 700) {
      if (pane === 'pl') { var b = dx < 0 ? $('pn') : $('pp'); if (b && !b.hidden && !b.disabled) b.click(); return; }
      var i = TABS.indexOf(pane); if (i < 0) return;
      var j = i + (dx < 0 ? 1 : -1); if (j < 0) { dwOpen(); return; } if ( j >= TABS.length) return;
      var tb = document.querySelector('.tabs button[data-p="' + TABS[j] + '"]'); if (!tb) return; tb.click();
      var np = $(TABS[j]); np.classList.remove('swl', 'swr'); void np.offsetWidth; np.classList.add(dx < 0 ? 'swl' : 'swr'); setTimeout(function () { np.classList.remove('swl', 'swr'); }, 250);
      return;
    }
    // doppio tocco su un Reel = ❤️ (come Instagram: mette il cuore, non lo toglie)
    if (!moved && dt < 300) {
      var item = t.closest && t.closest('#feed .item');
      if (item && !t.closest('button,a')) {
        if (Date.now() - lastTap.t < 320 && Math.abs(c.clientX - lastTap.x) < 40 && Math.abs(c.clientY - lastTap.y) < 40) {
          lastTap.t = 0; var r = find(item.dataset.id); if (r && (r.x || {})[me.name] !== '❤️') react(r.id, '❤️'); heartAt(item); return;
        }
        lastTap = { t: Date.now(), x: c.clientX, y: c.clientY };
      }
    }
  }, { passive: true });
})();
var seenIds = null; setTimeout(function () { seenIds = {}; try { feed.forEach(function (r) { seenIds[r.id] = 1; }); } catch (e) {} }, 0);
// 🕓 quando: «oggi 21:40», «ieri 22:14», «lun 09:05», «28 nov»
function whenTxt(ts) {
  ts = +ts || 0; if (!ts) return ''; var d = new Date(ts), n = new Date(), hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  var day = function (x) { return Math.floor((x.getTime() - x.getTimezoneOffset() * 6e4) / 864e5); }, dd = day(n) - day(d);
  var L = window.LX_LANG || 'it', loc = L === 'en' ? 'en-GB' : L === 'es' ? 'es-ES' : 'it-IT';
  if (dd <= 0) return LXT('oggi') + ' ' + hm; if (dd === 1) return LXT('ieri') + ' ' + hm;
  try { if (dd < 7) return d.toLocaleDateString(loc, { weekday: 'short' }) + ' ' + hm; return d.toLocaleDateString(loc, { day: 'numeric', month: 'short' }); } catch (e) { return hm; }
}
function cleanV(v) { var o = {}; if (v && typeof v === 'object') Object.keys(v).slice(0, 12).forEach(function (k) { var n = clean(k, 30), t = +v[k] || 0; if (n && t > 0) o[n] = Math.min(t, Date.now() + 6e4); }); return o; }
// 👀 «Visto»: quando apri un Reel (o i suoi commenti) lo sa chi te l'ha mandato. Segue l'interruttore «Conferme di lettura» (✓✓), come in Messaggi
function reelSeen(r) {
  if (!r) return; var lastK = 0; (r.k || []).forEach(function (c) { if (c.n !== me.name && +c.ts > lastK) lastK = +c.ts; });
  var need = Math.max(r.n !== me.name ? +r.ts || 0 : 0, lastK); if (r.n !== me.name && !seen[r.id]) { seen[r.id] = 1; put('seen', seen); }
  r.v = r.v || {}; if (!need || (r.v[me.name] || 0) >= need) return;
  var now = Date.now(); r.v[me.name] = now; put('feed', feed); refresh(r);
  if (rcptOn()) sendEv({ t: 'rseen', id: r.id, ts: now, n: me.name });
}
function seenBy(r, ts) { if (!rcptOn()) return []; var v = r.v || {}; return Object.keys(v).filter(function (n) { return n !== me.name && v[n] >= ts; }); }
function build(r) {
  var d = el('div', 'item'), nd = { el: d, open: false }; d.dataset.id = r.id;
  if (seenIds && !seenIds[r.id] && Date.now() - (+r.ts || 0) < 120000) d.classList.add('fresh'); if (seenIds) seenIds[r.id] = 1; // appena arrivato: entra con un'animazione
  var f = el('div', 'from'); f.appendChild(avatar(r.n)); f.appendChild(el('span', null, r.n)); var tm = el('time', null, ago(r.ts)); f.appendChild(tm); nd.sb = el('button', 'sumb'); nd.sb.hidden = true; nd.sb.onclick = function () { sumOpen(r); }; f.appendChild(nd.sb);
  nd.kb = el('button', 'keepb'); nd.kb.onclick = function () { keepToggle(r.id); }; f.appendChild(nd.kb); d.appendChild(f);
  if (r.c) d.appendChild(el('div', 'cm', r.c));
  d.appendChild(lazyMedia(r));
  nd.sl = el('button', 'suml'); nd.sl.type = 'button'; nd.sl.onclick = function () { track('riassunto-riga'); sumOpen(r); }; d.appendChild(nd.sl);
  nd.ac = el('div', 'aic'); nd.ac.hidden = true; d.appendChild(nd.ac);
  nd.bar = el('div', 'bar'); d.appendChild(nd.bar);
  nd.rs = el('div', 'rsl'); d.appendChild(nd.rs);
  nd.cp = el('div', 'cpanel'); nd.cp.hidden = true; nd.list = el('div', 'cl'); nd.cp.appendChild(nd.list);
  var row = el('div', 'r'), inp = el('input'), go = el('button', 'btn-o', 'Invia');
  inp.placeholder = 'Rispondi…'; inp.maxLength = 300; inp.setAttribute('aria-label', 'Commento');
  go.onclick = function () { var v = clean(inp.value, 300); if (v) { comment(r.id, v); inp.value = ''; } };
  inp.onkeydown = function (e) { if (e.key === 'Enter') go.click(); };
  // mentre scrivi una risposta il Reel si fa da parte (come i commenti di Instagram): restano nome, pulsanti, risposte e il campo, subito sopra la tastiera
  var it = function () { return nd.cp.parentNode; };
  var show = function () { if (document.activeElement !== inp) return; nd.list.scrollTop = nd.list.scrollHeight; var d0 = it(), fd = d0 && d0.parentNode; if (fd) fd.scrollTop += d0.getBoundingClientRect().top - fd.getBoundingClientRect().top; };
  inp.onfocus = function () { var d0 = it(); if (d0) d0.classList.add('typing'); document.body.classList.add('ctyp'); [0, 120, 350, 700].forEach(function (t) { setTimeout(show, t); }); if (window.visualViewport) visualViewport.addEventListener('resize', show); };
  inp.onblur = function () { if (window.visualViewport) visualViewport.removeEventListener('resize', show); setTimeout(function () { if (document.activeElement === inp) return; var d0 = it(); if (d0) { d0.classList.remove('typing'); var fd = d0.parentNode; if (fd) fd.scrollTop += d0.getBoundingClientRect().top - fd.getBoundingClientRect().top; } document.body.classList.remove('ctyp'); }, 150); };
  go.addEventListener('pointerdown', function (e) { e.preventDefault(); }); // toccare «Invia» non chiude la tastiera
  row.appendChild(inp); row.appendChild(go); nd.cp.appendChild(row); d.appendChild(nd.cp);
  nodes[r.id] = nd; refresh(r); return d;
}
// ✨ la scheda automatica: appena l'AI ha letto il video, sotto compare cosa è, dove, quanto costa e il tasto per andarci
var AIC_IC = { cibo: 'pin', esperienza: 'ticket', viaggio: 'pin', compra: 'share', ricetta: 'spark' };
function aiCard(r, nd) {
  // il piano salvato da voi vince sulla proposta dell'AI (se l'avete cambiato da «ricetta» a «compra», la scheda segue la vostra scelta)
  var pl = typeof ideas !== 'undefined' ? ideas.filter(function (i) { return i.r === r.id && i.p; }).slice(-1)[0] : null;
  var x = pl ? { k: pl.k, p: pl.p, o: pl.o, shop: pl.q || '' } : r.aiX, c = nd.ac; if (!c) return;
  if (!x || !x.p || x.k === 'altro' || x.ask) { c.hidden = true; return; }
  if (c.dataset.k === x.k + x.p + (x.o || '')) { c.hidden = false; return; } c.dataset.k = x.k + x.p + (x.o || ''); c.textContent = ''; c.hidden = false;
  var L = linksFor0({ k: x.k, p: x.p, q: x.shop || '', g: x.go || (r.aiX && r.aiX.p === x.p ? r.aiX.go : null) }), pick = L[0];
  if (x.k === 'compra') pick = L[2] || L[0]; if (x.k === 'viaggio') pick = L.filter(function (l) { return /Hotel/.test(l.t); })[0] || L[0]; if (x.k === 'esperienza') pick = L.filter(function (l) { return /Attivit/.test(l.t); })[0] || L[0]; if (isCruise({ p: x.p, o: x.o }) || (L[0] && L[0].ai)) pick = L[0];
  var lab = { cibo: 'Prenota', esperienza: 'Prenota', viaggio: 'Hotel', compra: 'Dove comprarlo', ricetta: 'Ricetta' }[x.k] || 'Mappa';
  var info = el('button', 'aici'); info.type = 'button'; info.appendChild(icoEl(AIC_IC[x.k] || 'pin'));
  var tx = el('span', 'aict'); tx.appendChild(el('b', null, x.p)); if (x.o && (x.k !== 'compra' || /\d|£|€|\$/.test(x.o) || x.o.length <= 32)) tx.appendChild(el('span', null, x.o)); /* v421: sugli acquisti la riga sotto solo se dice qualcosa di concreto (prezzo, misura): niente frasi dell'AI tipo «Consider alternative ways…» */ info.appendChild(tx);
  info.setAttribute('aria-label', LXT('Fatene un piano') + ': ' + x.p); info.onclick = function () { track('scheda-apri-' + x.k); openIdea(r.id, { auto: true }); };
  c.appendChild(info);
  // «Prenota» solo se c'è un posto o un evento vero da prenotare (l'AI lo dice con book); i vecchi Reel senza book: niente per le esperienze
  var bookable = !!pl || x.k === 'compra' || x.k === 'ricetta' || (x.book === undefined ? x.k !== 'esperienza' : x.book === true); // piano salvato da voi: decidete voi
  if (pick && pick.ai) bookable = true;
  if (pick && bookable) { var a = document.createElement('a'); a.className = 'aicb'; a.href = pick.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = (x.k === 'compra' ? '🛒 ' + LXT('Compralo online') : pick.ai ? pick.t : LXT(lab)) + ' ↗'; /* v417: per gli acquisti l'etichetta è sempre la nostra, tradotta (l'AI scriveva «Shop online», «Buy online», «Compralo online»…) */ a.onclick = function () { track('scheda-link-' + x.k); }; c.appendChild(a); }
}
function sumLabel(r) {
  var has = !!(r.s || r.g), asks = Object.keys(r.q || {}).length;
  if (r.n === me.name) return has ? ['📝 Riassunto', ''] : asks ? ['📝 ' + asks + (asks === 1 ? ' chiede' : ' chiedono'), 'ask'] : null;
  return has ? ['📝 Riassunto', ''] : r.q && r.q[me.name] ? ['📝 Chiesto', ''] : ['📝 Di cosa parla?', ''];
}
function refresh(r) {
  var nd = nodes[r.id]; if (!nd) return; try { aiCard(r, nd); } catch (e) {}
  // 💬 la nota scritta da chi ha mandato il Reel (umana, non AI): la riga c'è solo se c'è una nota o una domanda; se no «Di cosa parla?» resta nel menu …
  if (nd.sl) { var hs = r.s || '', asks0 = Object.keys(r.q || {}).length, show0 = !!hs || asks0 > 0; nd.sl.hidden = !show0; nd.sl.textContent = ''; if (show0) { nd.sl.appendChild(el('b', null, hs ? '💬 ' + LXT('La nota di') + ' ' + r.n : r.n === me.name ? '❓ ' + asks0 + ' ' + LXT(asks0 === 1 ? 'chiede di cosa parla: rispondi' : 'chiedono di cosa parla: rispondi') : '❓ ' + LXT('Hai chiesto di cosa parla'))); if (hs) nd.sl.appendChild(el('span', null, hs)); } nd.sl.classList.toggle('has', !!hs); }
  if (nd.sb) { var sl = sumLabel(r); if (sl && sl[1] !== 'ask') sl = null; nd.sb.hidden = true; /* la domanda ora è nella riga 💬 sotto il video */ if (sl) { nd.sb.textContent = sl[0]; nd.sb.className = 'sumb' + (sl[1] ? ' ' + sl[1] : ''); } }
  if (nd.kb) { var kp = !!keeps[r.id]; nd.kb.hidden = !kp; nd.kb.textContent = ''; nd.kb.appendChild(icoEl('mark')); nd.kb.className = 'keepb' + (kp ? ' on' : ''); nd.kb.setAttribute('aria-label', kp ? 'Tenuto: tocca per non tenerlo più' : 'Tieni questo Reel'); nd.kb.title = kp ? 'Tenuto' : 'Tieni'; }
  nd.bar.textContent = '';
  // reazioni in un solo tasto: un tocco = ❤️, tenuto premuto = 😂 😮 🔥
  var xs = r.x || {}, tot = Object.keys(xs).length, mineE = xs[me.name];
  var kinds = EMO.filter(function (e) { return Object.keys(xs).some(function (k) { return xs[k] === e; }); });
  // icone tutte a linea, stesso stile della barra in basso; il colore solo quando hai già fatto l'azione
  var hb = el('button', 'r-btn rx ic' + (mineE ? ' mine' : ''));
  if (mineE && mineE !== '❤️') hb.appendChild(el('span', 'rxe', mineE)); else { var hi = icoEl('heart'); if (mineE) hi.classList.add('fill'); hb.appendChild(hi); }
  var others = kinds.filter(function (e) { return e !== mineE && e !== '❤️'; }); if (others.length) hb.appendChild(el('span', 'rxo', others.slice(0, 2).join('')));
  if (tot) hb.appendChild(el('span', 'cnt', String(tot)));
  hb.setAttribute('aria-label', (mineE ? LXT('Hai reagito') + ' ' + mineE : LXT('Metti ❤️')) + '. ' + LXT('Tieni premuto per altre reazioni'));
  rxPress(hb, r); nd.bar.appendChild(hb);
  var nk0 = (r.k || []).length, nkN = (r.k || []).filter(function (c) { return c.n !== me.name && +c.ts > ((r.v || {})[me.name] || 0); }).length, cb = el('button', 'r-btn ic' + (nkN ? ' hasnew' : '')); cb.appendChild(icoEl('chat')); if (nk0) cb.appendChild(el('span', 'cnt', String(nk0))); cb.setAttribute('aria-label', LXT('Risposte') + (nk0 ? ': ' + nk0 : ''));
  cb.onclick = function () { nd.open = !nd.open; nd.cp.hidden = !nd.open; if (nd.open) { setTimeout(function () { reelSeen(r); }, 1200); nd.list.scrollTop = nd.list.scrollHeight; setTimeout(function () { nd.list.scrollTop = nd.list.scrollHeight; }, 90); /* v387: il riquadro ora si adatta allo spazio: dopo che ha preso la misura giusta, di nuovo in fondo */ nd.cp.scrollIntoView({ block: 'nearest' }); } }; nd.bar.appendChild(cb);
  var kp0 = !!keeps[r.id], sb0 = el('button', 'r-btn ic' + (kp0 ? ' mine' : '')); var mi = icoEl('mark'); if (kp0) mi.classList.add('fill'); sb0.appendChild(mi); sb0.setAttribute('aria-label', kp0 ? 'Tenuto: tocca per non tenerlo più' : 'Tieni questo Reel'); sb0.setAttribute('aria-pressed', String(kp0)); sb0.onclick = function () { keepToggle(r.id); }; // 🔖 il segnalibro ora vive nel menu «…» e nella Libreria: qui c'è l'etichetta
  var mb = el('button', 'r-btn ic'); mb.appendChild(icoEl('dots')); mb.setAttribute('aria-label', 'Altro: di cosa parla, tieni, elimina…'); mb.onclick = function () { reelMenu(r); }; nd.bar.appendChild(mb);
  var tb = el('button', 'r-btn ic trash'); tb.appendChild(icoEl('trash')); tb.setAttribute('aria-label', 'Cestino: togli questo Reel'); tb.onclick = function () { reelTrash(r); }; nd.bar.appendChild(tb);
  var has = ideas.some(function (i) { return i.r === r.id; });
  var tip = !has && !get('ptip', 0) && !document.querySelector('.r-btn.plan.tip');
  var ib = el('button', 'r-btn plan' + (tip ? ' tip' : '')); ib.appendChild(icoEl(has ? 'check' : 'spark')); ib.appendChild(document.createTextNode(LXT('Piano'))); if (tip) setTimeout(function () { put('ptip', 1); }, 6000); ib.setAttribute('aria-label', has ? 'Piano salvato' : 'Trasforma in piano'); ib.onclick = function () { openIdea(r.id); }; try { var eb = etiBtn(r); eb.classList.add('ebar'); nd.bar.appendChild(eb); } catch (e) {} if (LX_VAULT) { var vb = vaultBtn(r); if (vb) nd.bar.appendChild(vb); } else if (has || (typeof rcat === 'function' ? rcat(r) : '') !== 'compra') nd.bar.appendChild(ib); /* v417: un acquisto non si pianifica come un'uscita: su «Da comprare» resta solo «Compralo online» (la scheda sopra apre comunque il piano) */
  nd.list.textContent = '';
  var myV = (r.v || {})[me.name] || 0;
  (r.k || []).forEach(function (c) {
    var nw = c.n !== me.name && +c.ts > myV, l = el('div', 'cmt' + (nw ? ' new' : '')); l.appendChild(el('b', null, c.n)); l.appendChild(document.createTextNode(' ' + c.t));
    var tt = el('small', 'cmtt', whenTxt(c.ts)); if (c.n === me.name) { var sb = seenBy(r, +c.ts); tt.appendChild(document.createTextNode(sb.length ? ' · 👀' : ' · ✓')); if (sb.length) tt.title = LXT('Visto da') + ' ' + sb.join(', '); } if (nw) tt.appendChild(el('i', 'cnew', LXT('Nuovo'))); l.appendChild(tt); nd.list.appendChild(l);
  });
  // 🕓 chi l'ha mandato e quando, e se l'altra persona l'ha visto (il «record» che serve quando uno dice «te l'avevo mandato ieri sera!»)
  if (nd.rs) {
    nd.rs.textContent = '';
    if (r.n === me.name) { var sv = seenBy(r, +r.ts), vt = 0; sv.forEach(function (n) { vt = Math.max(vt, r.v[n]); }); nd.rs.appendChild(el('span', null, '✓ ' + LXT('Mandato') + ' ' + whenTxt(r.ts))); if (sv.length) nd.rs.appendChild(el('span', 'rsv', '👀 ' + LXT('Visto da') + ' ' + sv.join(', ') + ' · ' + whenTxt(vt))); }
    else { nd.rs.appendChild(el('span', null, '📩 ' + LXT('Da') + ' ' + r.n + ' · ' + whenTxt(r.ts))); if (!seen[r.id]) nd.rs.appendChild(el('span', 'rnew', LXT('Nuovo'))); }
  }
  if (nd.open) nd.list.scrollTop = nd.list.scrollHeight; // l'ultimo messaggio resta in vista
  if (seq && seq.cur === r.id) pbuild(r);
  if (party && party.id === r.id) { pbuild(r); lines(r); }
}
var compOpen = false;
function syncComp() { $('mbox').hidden = !compOpen; }
// il campo per il link compare solo quando serve (il telefono non lascia leggere il link) e sparisce appena hai finito
$('ru').addEventListener('blur', function () { setTimeout(function () { if (!$('ru').value.trim() && document.activeElement !== $('ru')) { compOpen = false; syncComp(); } }, 400); });
// ⭐ tenuti: scelta personale, solo su questo telefono. Si conserva il link del Reel, non il video.
var keeps = get('keep', {}), rhid = get('rhid', []), fview = 'all';
var RCATS = { viaggio: '✈️ Viaggi', cibo: '🍝 Cibo', compra: '🛍️ Da comprare', esperienza: '🎟️ Da fare', ricetta: '👨‍🍳 Ricette' };
function rcat(r) { var k = r && r.aiX && r.aiX.k; if (!RCATS[k]) { try { k = r && r.c ? guessKind(r.c) : ''; } catch (e) { k = ''; } } return RCATS[k] ? k : ''; } // categoria del Reel: quella dell'AI, altrimenti dal commento
function keepToggle(id) {
  if (keeps[id]) delete keeps[id]; else { keeps[id] = Date.now(); $('mh').textContent = '🔖 Tenuto: lo ritrovi in “🔖 Tenuti”.'; }
  put('keep', keeps); var r = find(id); if (r) refresh(r); if (fview === 'keep' || Object.keys(keeps).length <= 1) render();
}
function rkeepDays() { return +get('rkeep', 0) || 0; }
// pulizia scelta dall'utente: i Reel non tenuti più vecchi di N giorni spariscono da questo telefono
function cleanReels() {
  var d = rkeepDays(); if (!d || !feed.length) return;
  var lim = Date.now() - d * 864e5, out = feed.filter(function (r) { return !keeps[r.id] && r.ts < lim && (!seq || seq.cur !== r.id); });
  if (!out.length) return;
  out.forEach(function (r) { rhid.push(r.id); }); if (rhid.length > 2000) rhid = rhid.slice(-2000); put('rhid', rhid);
  var ids = {}; out.forEach(function (r) { ids[r.id] = 1; }); feed = feed.filter(function (r) { return !ids[r.id]; }); put('feed', feed); render();
}
function cleanWarn() {
  var d = rkeepDays(); if (!d || Date.now() - (+get('cwarn', 0)) < 20 * 36e5) return;
  var lo = Date.now() - d * 864e5, hi = lo + 864e5, n = feed.filter(function (r) { return !keeps[r.id] && r.ts >= lo && r.ts < hi; }).length;
  if (!n || document.querySelector('.mod.open')) return; put('cwarn', Date.now());
  ask('🧹 Domani si puliscono ' + (n === 1 ? '1 Reel' : n + ' Reel'), 'Sono quelli senza ⭐. Se ne vuoi conservare qualcuno, tocca ☆ accanto al nome.', 'Vedi i Reel').then(function (y) { if (y) { fview = 'all'; showPane('main'); render(); } });
}
function render() { try { document.body.classList.toggle("calmo", !feed.length); var pt0 = $("pasteTop"); if (pt0) pt0.hidden = !feed.length; } catch (e) {} // v413: anche qui, così la Libreria vuota sparisce subito dalla barra (e torna col primo Reel)
  var bad = feed.filter(function (r) { return isInvite(r.u); });
  if (bad.length) { bad.forEach(function (r) { if (gone.indexOf(r.id) < 0) gone.push(r.id); }); feed = feed.filter(function (r) { return !isInvite(r.u); }); put('feed', feed); put('gone', gone); }
  syncComp();
  var box = $('feed'); box.textContent = ''; nodes = {}; // niente storie in Insieme: qui solo i Reel del cerchio (le idee sono in Cerca)
  try { var sw = $('storW'); if (sw) sw.textContent = ''; } catch (e) {}
  var nk = feed.filter(function (r) { return keeps[r.id]; }).length;
  // filtri: ⭐ tenuti e le categorie che l'AI ha riconosciuto (viaggi, cibo…), solo quelle presenti
  var vis0 = feed.filter(function (r) { return !isMuted(r.n) && !undoHid[r.id]; }), cc = {}; vis0.forEach(function (r) { var c = rcat(r); if (c) cc[c] = (cc[c] || 0) + 1; });
  var cats = Object.keys(RCATS).filter(function (c) { return cc[c]; }), showCats = vis0.length >= 3 && cats.length >= 2;
  if (fview.indexOf('c:') === 0 && !cc[fview.slice(2)]) fview = 'all';
  // 📚 una barra sola: [Libreria] [Tutti] e gli scaffali che hanno almeno un Reel (le tue etichette e le categorie dell'AI sono la stessa cosa)
  if (fview.indexOf('c:') === 0) fview = 'l:' + (shelfFromCat(fview.slice(2)) || ''); // vecchi filtri per categoria → lo scaffale corrispondente
  var shv = []; try { shv = shelvesOf(vis0); } catch (e) {}
  if (fview.indexOf('l:') === 0 && !shv.some(function (x) { return 'l:' + x.id === fview; })) fview = 'all';
  if (feed.length) {
    // v413 · la scheda «Reel» è anche il posto da cui si incolla: un pulsante solo, in cima
    var pt = $('pasteTop'); if (!pt) { pt = el('button', 'btn go wide', '📋 ' + LXT('Incolla un Reel')); pt.type = 'button'; pt.id = 'pasteTop'; pt.onclick = function () { track('incolla-da-reel'); var b = $('paste'); if (b) b.click(); }; var fw = document.querySelector('#main .fw'); if (fw) fw.parentNode.insertBefore(pt, fw); } /* fuori dal feed: il feed scorre a scatti e lo nasconderebbe */
    var fv = el('div', 'fview lbar'); fv.id = 'libBar';
    var lb = el('button', 'chip libb', '📚 ' + LXT('Libreria')); lb.type = 'button'; lb.id = 'libOpen'; lb.onclick = function () { libOpen(vis0, function (v) { fview = v; render(); }); }; fv.appendChild(lb);
    var F = [['all', LXT('Tutti')]];
    if (fview === 'keep') F.push(['keep', '🔖 ' + LXT('Tenuti') + ' · ' + nk + ' ✕']);
    if (fview === 's' && libQ) F.push(['s', '🔎 «' + libQ + '» ✕']);
    shv.forEach(function (x) { F.push(['l:' + x.id, x.e + ' ' + x.n + ' ' + x.c]); });
    F.forEach(function (x) { var b = el('button', 'chip', x[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(fview === x[0])); b.onclick = function () { fview = (fview === x[0] && x[0] !== 'all') || x[0] === 'keep' || x[0] === 's' ? 'all' : x[0]; if (x[0] === 's') libQ = ''; if (fview.indexOf('l:') === 0) track('filtro-scaffale'); render(); }; fv.appendChild(b); });
    var lrow = el('div', 'lrow'); lrow.appendChild(fv); /* «Aiuto» fuori dalla striscia che scorre: sempre a destra, mai sopra «Libreria» */
    try { if (titoOn()) lrow.appendChild(titoHelpBtn('main')); } catch (e) {}
    box.appendChild(lrow);
  }
  if (LX_VAULT && fview === 'all') { try { var rs = vaultRiscopri(vis0); if (rs) box.appendChild(rs); } catch (e) {} }
  var lv = null; try { lv = libFilter(vis0, fview); } catch (e) {} if (lv) { if (!lv.length) box.appendChild(el('div', 'empty', LXT('Nessun Reel qui.'))); lv.slice().reverse().forEach(function (r) { box.appendChild(build(r)); }); box.scrollTop = 0; return; } // v357: i più nuovi in cima
  if (fview.indexOf('c:') === 0) { var cf = fview.slice(2); vis0.filter(function (r) { return rcat(r) === cf; }).reverse().forEach(function (r) { box.appendChild(build(r)); }); box.scrollTop = 0; return; }
  if (fview === 'keep') { var kl = feed.filter(function (r) { return keeps[r.id] && !isMuted(r.n); }); if (!kl.length) box.appendChild(el('div', 'empty', 'Nessun Reel tenuto.\n\nTocca ☆ accanto al nome su un Reel che vuoi conservare: resta qui anche quando gli altri si puliscono.')); kl.slice().reverse().forEach(function (r) { box.appendChild(build(r)); }); return; }
  if (!feed.length) { box.appendChild(emptyFeed()); return; }
  // con tanti Reel si disegnano solo gli ultimi (il telefono resta veloce); quelli prima arrivano con un tocco
  var L = feed.filter(function (r) { return !isMuted(r.n); }), more = L.length - feedWin;
  if (more > 0) L = L.slice(-feedWin);
  L.slice().reverse().forEach(function (r) { box.appendChild(build(r)); }); // v357 (Marianna): i Reel più nuovi in cima, come in ogni libreria di video
  if (more > 0) box.appendChild(olderBtn(more, 'Reel', function () { feedWin += FEED_STEP; render(); }, true));
  if (!keepPos) box.scrollTop = 0;
}
var FEED_STEP = 60, feedWin = FEED_STEP, keepPos = false;
// «Mostra i precedenti»: disegna un blocco in più in cima senza far saltare lo schermo
function olderBtn(n, what, go, down) {
  var b = el('button', 'btn-o wide older', LXT(down ? '↓ Mostra i precedenti' : '↑ Mostra i precedenti') + ' (' + n + ')'); b.type = 'button';
  b.onclick = function () { var box = b.parentNode, h0 = box.scrollHeight, t0 = box.scrollTop; keepPos = true; try { go(); } finally { keepPos = false; } box.scrollTop = down ? t0 : box.scrollHeight - h0 + t0; track('precedenti-' + what); };
  return b;
}
// feed vuoto: non un muro di testo ma il prossimo passo, con i bottoni. Da soli si può già cominciare: chi entra dopo trova tutto.
function emptyFeed() {
  var solo = me && me.role === 'host' && !Object.keys(allowed).length, who = '';
  try { who = me.role === 'host' ? Object.keys(allowed).map(function (k) { return allowed[k]; })[0] || '' : (names || []).filter(function (n) { return n !== me.name; })[0] || ''; } catch (e) {}
  var d = el('div', 'empty e2');
  if (LX_VAULT) { // 🗄️ Vault: una strada sola, incollare il primo Reel
    d.appendChild(el('div', 'ei', '🗄️')); d.appendChild(el('b', null, LXT('La tua libreria di Reel')));
    d.appendChild(el('p', null, LXT('Copia il link di un Reel da Instagram, TikTok o YouTube e incollalo qui. Si mette da solo nello scaffale giusto (Ricette, Posti, Viaggi…) e lo ritrovi scrivendo.')));
    var vp = el('button', 'btn go', '📋 ' + LXT('Incolla un Reel')); vp.type = 'button'; vp.onclick = function () { track('vault-incolla-vuoto'); if (typeof dropOk === 'function' && dropOk() && !get('dropOn', 0)) dropOpen(); else $('paste').click(); }; d.appendChild(vp); return d;
  }
  d.appendChild(el('div', 'ei', solo ? '🎬' : '💌'));
  d.appendChild(el('b', null, solo ? 'Manca solo la tua persona' : 'Manda il primo Reel'));
  d.appendChild(el('p', null, solo ? 'Reelta è fatta per due (o pochi): mandale il link su WhatsApp, entra in 10 secondi. Intanto puoi già mettere qui dei Reel: li trova appena entra.' : who ? 'Copia il link di un Reel da Instagram, TikTok o YouTube: ' + who + ' lo vede qui.' : 'Copia il link di un Reel da Instagram, TikTok o YouTube e incollalo qui.'));
  if (solo && !window.LX_LIBVECCHIA) { // v413 · pagina vuota = una strada sola: incollare il primo Reel. L'invito sta già in alto («Invita»), le idee in Oggi e Cerca
    d.lastChild.textContent = LXT('Qui finiscono i Reel che vi mandate da Instagram, TikTok o YouTube. Copia il link di un video e incollalo: lo ritrovate qui, insieme, quando decidete.');
    d.children[1].textContent = LXT('La vostra libreria di Reel');
    var bp = el('button', 'btn go', '📋 ' + LXT('Incolla un Reel')); bp.type = 'button'; bp.onclick = function () { track('incolla-da-vuoto'); if (typeof dropOk === 'function' && dropOk() && !get('dropOn', 0)) dropOpen(); else $('paste').click(); }; d.appendChild(bp);
    var bd = el('button', 'lnk', '▶ Guarda come funziona · 30 secondi'); bd.type = 'button'; bd.onclick = function () { demoOpen(); }; d.appendChild(bd); return d;
  }
  if (solo) { var bi = el('button', 'btn go', '💌 Invita la tua persona'); bi.type = 'button'; bi.onclick = function () { track('invita-da-vuoto'); invite(); }; d.appendChild(bi); }
  var b1 = el('button', solo ? 'btn-o wide' : 'btn go', '📋 Incolla un Reel');
  if (srvOn()) { var bx = el('button', 'btn-o wide', '✨ Non hai Reel? Guarda le idee per uscire'); bx.type = 'button'; bx.style.marginTop = '8px'; bx.onclick = function () { track('insp-da-vuoto'); inspOpen(); }; setTimeout(function () { if (b1.parentNode) b1.parentNode.insertBefore(bx, b1.nextSibling); }, 0); } b1.type = 'button'; b1.onclick = function () { if (typeof dropOk === 'function' && dropOk() && !get('dropOn', 0)) dropOpen(); else $('paste').click(); }; d.appendChild(b1);
  if (solo) b1.style.marginTop = '8px';
  var bT = el('button', 'lnk xbridge', '🔍 ' + LXT('Devi decidere qualcosa? Chiedi a Tito') + ' →'); bT.type = 'button'; bT.onclick = function () { track('ponte-tito-vuoto'); showPane('xpl'); setTimeout(function () { var q = $('inspQ'); if (q) q.focus(); }, 350); }; d.appendChild(bT);
  var b3 = el('button', 'lnk', '▶ Guarda come funziona · 30 secondi'); b3.type = 'button'; b3.onclick = function () { demoOpen(); }; d.appendChild(b3);
  return d;
}
function atEnd() { var b = $('feed'); return b.scrollHeight - b.scrollTop - b.clientHeight < 80; }
function addReel(r, mine) {
  if (!r || typeof r.id !== 'string' || r.id.length > 40) return false;
  if (gone.indexOf(r.id) >= 0) return false;
  if (rhid.indexOf(r.id) >= 0 && !keeps[r.id]) return false;
  if (isInvite(r.u)) return false;
  var u = safeUrl(r.u); if (!u) return false;
  var old = find(r.id);
  if (old) {
    var x = cleanX(r.x); Object.keys(x).forEach(function (n) { if (!(n in (old.x = old.x || {}))) old.x[n] = x[n]; });
    cleanK(r.k).forEach(function (c) { old.k = old.k || []; if (!old.k.some(function (y) { return y.id === c.id; })) old.k.push(c); });
    var sq = cleanQ(r.q); Object.keys(sq).forEach(function (n) { (old.q = old.q || {})[n] = 1; });
    if (!old.s && !old.g && (r.s || r.g)) { old.s = clean(r.s, 200); old.g = SUMTAG.indexOf(r.g) >= 0 ? r.g : ''; }
    put('feed', feed); refresh(old); return false;
  }
  var n = { id: r.id, u: u, c: clean(r.c, 300), n: clean(r.n, 30) || 'Ospite', ts: +r.ts || Date.now(), x: cleanX(r.x), k: cleanK(r.k), q: cleanQ(r.q), s: clean(r.s, 200), g: SUMTAG.indexOf(r.g) >= 0 ? r.g : '', v: cleanV(r.v) };
  feed.push(n);
  if (seq && !mine) seq.q.push(n.id);
  if (typeof aiPre === 'function') aiPre(n);
  if (feed.length > 200) { var g = feed.shift(); delete nodes[g.id]; }
  put('feed', feed); syncComp();
  var box = $('feed'); if (box.querySelector('.empty')) box.textContent = '';
  if (isMuted(n.n)) { seqLabel(); return true; }
  var node = build(n), lr = box.querySelector(':scope > .lrow'), first = lr ? lr.nextSibling : box.firstChild; box.insertBefore(node, first); // v357: il nuovo arriva in cima
  if (mine) box.scrollTo({ top: 0, behavior: 'smooth' });
  else { if (Date.now() - n.ts < 3 * 864e5) actLog('reel', n.n, n.c, n.id); noteIn('reel', n.n, n.c); if (box.scrollTop > 200 && !(typeof newCount === 'function' && newCount() >= 2)) { unseen++; $('nw').textContent = '↑ ' + unseen + (unseen === 1 ? ' Reel nuovo' : ' Reel nuovi'); $('nw').hidden = false; } }
  seqLabel();
  return true;
}
function sendEv(m) {
  if (me.role === 'host') cast(m);
  else if (hostConn && hostConn.open) { hostConn.send(m); if (srvOn() && MBT[m.t] !== undefined) mbToHost(m, null, true); }
  else if (srvOn() && MBT[m.t] !== undefined) mbToHost(m, function () { outbox.push(m); put('outbox', outbox); });
  else { outbox.push(m); put('outbox', outbox); }
}
function react(id, e) {
  var r = find(id); if (!r) return; r.x = r.x || {};
  var cur = r.x[me.name] === e ? '' : e;
  if (cur) r.x[me.name] = cur; else delete r.x[me.name];
  put('feed', feed); refresh(r); sendEv({ t: 'react', id: id, e: cur, n: me.name }); try { renderSteps(); } catch (x) {}
}
function comment(id, text) {
  var r = find(id); if (!r) return;
  var c = { id: uid(6), n: me.name, t: text, ts: Date.now() };
  r.k = r.k || []; r.k.push(c); if (r.k.length > 50) r.k.shift();
  put('feed', feed); refresh(r); sendEv({ t: 'cmt', id: id, c: c });
}
// chi manda un Reel sa che è piaciuto: un avviso discreto e una voce nelle novità
var RXV = { '❤️': 'ha messo ❤️ al tuo Reel', '😂': 'ha riso 😂 al tuo Reel', '😮': 'è rimasto a bocca aperta 😮 col tuo Reel', '🔥': 'ha messo 🔥 al tuo Reel' };
function rxGot(n, e, r) {
  actLog('rx', n, r.c, r.id, e);
  var L = get('rxNew', []); L = L.filter(function (x) { return !(x.id === r.id && x.n === n); }); L.push({ id: r.id, n: n, e: e, ts: Date.now() }); put('rxNew', L.slice(-20));
  showNote({ kind: 'rx', who: n, text: r.c ? '“' + r.c.slice(0, 40) + '”' : '', e: e, rid: r.id }, Object.assign({}, ntCfg(), { pill: true, sound: false }), false);
  try { renderNov(); } catch (x) {}
}
function applyEv(d, who) {
  var r = find(d.id); if (!r) return null;
  if (d.t === 'react') {
    var n = who || clean(d.n, 30); if (!n) return null; r.x = r.x || {};
    if (d.e === '') delete r.x[n]; else if (EMO.indexOf(d.e) >= 0) r.x[n] = d.e; else return null;
    if (party && party.id === r.id && d.e) floatE(d.e);
    if (d.e && r.n === me.name && n !== me.name) rxGot(n, d.e, r);
    if (d.e === '❤️' && n !== me.name && r.x[me.name] === '❤️' && Date.now() - r.ts < 7 * 864e5 && ritMatch(r)) setTimeout(function () { ritMatchIn(r); }, 400);
    put('feed', feed); refresh(r); return { t: 'react', id: r.id, e: d.e, n: n };
  }
  if (d.t === 'sumq') {
    var aq = who || clean(d.n, 30); if (!aq || aq === r.n || r.s || r.g) return null;
    r.q = r.q || {}; if (r.q[aq]) return null; r.q[aq] = 1; put('feed', feed); refresh(r);
    if (r.n === me.name) actLog('sumq', aq, r.c, r.id);
    if (r.n === me.name) showNote({ kind: 'sumq', who: aq, text: 'Rispondi in una riga', n: 1 }, Object.assign({}, ntCfg(), { pill: true }), true);
    return { t: 'sumq', id: r.id, n: aq };
  }
  if (d.t === 'sum') {
    var as = who || clean(d.n, 30); if (as !== r.n) return null;
    var sx = clean(d.s, 200), sg = SUMTAG.indexOf(d.g) >= 0 ? d.g : ''; if (!sx && !sg) return null;
    r.s = sx; r.g = sg; put('feed', feed); refresh(r); sumRefresh(r);
    if (r.q && r.q[me.name]) showNote({ kind: 'sum', who: r.n, text: (sg ? sg + ' · ' : '') + sx, n: 1 }, Object.assign({}, ntCfg(), { pill: true }), true);
    return { t: 'sum', id: r.id, s: sx, g: sg, n: as };
  }
  if (d.t === 'rseen') {
    var sn = who || clean(d.n, 30), st = Math.min(+d.ts || 0, Date.now() + 6e4); if (!sn || sn === me.name || !st) return null;
    r.v = r.v || {}; if ((r.v[sn] || 0) >= st) return null; r.v[sn] = st; put('feed', feed); refresh(r); return { t: 'rseen', id: r.id, ts: st, n: sn };
  }
  if (d.t === 'cmt' && d.c && typeof d.c.id === 'string') {
    var c = cleanK([{ id: d.c.id, n: who || d.c.n, t: d.c.t, ts: d.c.ts }])[0]; if (!c) return null;
    r.k = r.k || []; if (r.k.some(function (y) { return y.id === c.id; })) return null;
    r.k.push(c); if (r.k.length > 50) r.k.shift();
    if (Date.now() - (+c.ts || Date.now()) < 3 * 864e5) actLog('cmt', c.n, c.t, r.id);
    put('feed', feed); refresh(r); return { t: 'cmt', id: r.id, c: c };
  }
  return null;
}
$('nw').addEventListener('click', function () { var b = $('feed'); b.scrollTo({ top: 0, behavior: 'smooth' }); unseen = 0; $('nw').hidden = true; });
$('feed').addEventListener('scroll', function () { if (unseen && this.scrollTop < 80) { unseen = 0; $('nw').hidden = true; } var sc = this.scrollTop > 40, M = $('main'); if (M.classList.contains('scr') !== sc) M.classList.toggle('scr', sc); }, { passive: true });
