/* ✨ v353 · rifiniture: coda offline per tutti i messaggi, vibrazione che si può spegnere */

// 📶 coda offline: quello che non parte (metropolitana, rete debole) riparte da solo appena torna la rete.
// Ogni azione ha già il suo ID (il piano, il voto): se arriva due volte conta una volta sola.
var HQ_MAX = 60;
function hqAdd(k, m) { try { var q = get('hq', []); if (q.length >= HQ_MAX) q.shift(); q.push({ k: k, m: m }); put('hq', q); } catch (e) {} }
var obBusy = false;
function obFlush() {
  if (obBusy || !me || !srvOn() || navigator.onLine === false) return; obBusy = true;
  try {
    if (me.role !== 'host' && outbox.length && !(hostConn && hostConn.open)) { var ob = outbox; outbox = []; put('outbox', []); ob.forEach(function (o) { gSend(o && o.t ? o : { t: 'reel', r: o }); }); }
    if (me.role === 'host') { var q = get('hq', []); if (q.length) { put('hq', []); q.forEach(function (x) { if (x && x.k && x.m && allowed[x.k]) mbPut(x.k, 'g', x.m, true).then(function (ok) { if (!ok) hqAdd(x.k, x.m); }, function () { hqAdd(x.k, x.m); }); }); } }
  } catch (e) {}
  setTimeout(function () { obBusy = false; }, 3000);
}
window.addEventListener('online', function () { setTimeout(obFlush, 1500); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(obFlush, 2000); });
setInterval(function () { if ((outbox && outbox.length) || (me && me.role === 'host' && get('hq', []).length)) obFlush(); }, 30000);

// 📳 vibrazione leggera: c'è solo dove il telefono la supporta (Android); si spegne nelle Impostazioni e rispetta «Riduci movimento»
(function () {
  var N = navigator, orig = N.vibrate, L = $('buzzL'), T = $('buzzT');
  if (typeof orig !== 'function') { if (L) L.hidden = true; return; }
  var on = function () { return get('buzz', 1) !== 0 && !RMO; };
  try { Object.defineProperty(N, 'vibrate', { configurable: true, writable: true, value: function (p) { return on() ? orig.call(N, p) : false; } }); } catch (e) {}
  if (T) { T.checked = get('buzz', 1) !== 0; T.addEventListener('change', function () { put('buzz', T.checked ? 1 : 0); track('buzz-' + (T.checked ? 'on' : 'off')); }); }
})();

// 💌 v362 · «Consiglia Reelta» anche nella Home, sopra le note in fondo: chi vuole far provare l'app non deve cercarla nel menu
function xShareCard() {
  var b = el('button', 'xshare'); b.id = 'xShare'; b.type = 'button';
  b.appendChild(el('span', null, '💌')); var t = el('div'); t.appendChild(el('b', null, LXT('Consiglia Reelta a un’altra coppia'))); t.appendChild(el('small', null, LXT('Un tocco: arriva con il link giusto'))); b.appendChild(t);
  b.onclick = function () { track('consiglia-home'); $('refGo').click(); };
  return b;
}
