// 💌 v410 · «Cosa facciamo? Vediamo.» Chi è ancora da solo sceglie qualche posto e manda UN link: l'altra persona lo apre nel browser, tocca quello che le piace ed è deciso.
// Niente app, niente nome, niente codice da incollare (pagine vediamo.html / lets-see.html / a-ver.html, script v.js).
// I posti e le risposte viaggiano cifrati nella casella del relay; la chiave sta dopo il «#» del link e non arriva mai a nessun server. Il server non cambia.
// Memoria: «scelti» = posti a cui ho detto Sì e che non ho ancora mandato; «mandati» = link in attesa di risposta (al massimo 14 giorni, come la casella).
var VD_MS = 14 * 864e5, VD = { t: 0, busy: false };
function vdSolo() { try { return mzOn() && srvOn() && !!me && me.role === 'host' && !ogOthers().length; } catch (e) { return false; } }
function vdScelti() { var L = get('scelti', []); return Array.isArray(L) ? L.filter(function (x) { var i = x && findIdea(x.i); return i && !i.e && !i.d; }) : []; } // un piano cancellato esce anche da qui
function vdMandati() { var L = get('mandati', []); return Array.isArray(L) ? L.filter(function (x) { return x && x.s && Date.now() - (+x.ts || 0) < VD_MS; }) : []; }
function vdMetti(id, v) {
  var p = v.pl || {}, L = vdScelti().filter(function (x) { return x.i !== id; });
  L.push({ i: id, y: /^[\w-]{11}$/.test(v.id || '') ? v.id : '', f: v.fr || 0, n: clean(p.n || v.t, 60), a: clean(p.a || '', 40), t: clean(p.t || '', 30), te: clean(p.te || '', 30), p: clean(p.p || '', 12), g: v.g || mapId([p.n, p.a, vdCitta()].join(' ')) || '', c: clean(v.ch || '', 40), u: v.u || '' });
  put('scelti', L.slice(-5));
}
function vdCitta() { var d = ogS().data; return (d && d.city) || cityGet() || 'Londra'; }
function vdBase() { return location.origin + location.pathname.replace(/[^\/]*$/, ''); }
function vdLink(s) { var l = invLang(); return vdBase() + ({ en: 'lets-see.html', es: 'a-ver.html' }[l] || 'vediamo.html') + '#' + s; }
function vdTesto(n) { var l = invLang(), uno = n === 1; return l === 'en' ? 'What shall we do? Let’s see 👀 ' + (uno ? 'I found a place: fancy it?' : 'I picked ' + n + ' places: which one do you like?') : l === 'es' ? '¿Qué hacemos? A ver 👀 ' + (uno ? 'He encontrado un sitio: ¿te apetece?' : 'He elegido ' + n + ' sitios: ¿cuál te gusta?') : 'Cosa facciamo? Vediamo 👀 ' + (uno ? 'Ho trovato un posto: ti va?' : 'Ho scelto ' + n + ' posti: quale ti piace?'); }
// il pacchetto va nella casella: se la rete cade, resta «da spedire» e riparte da solo
function vdSpedisci(r) { return Promise.all([mbBox(r.s, 'i'), mbSeal(r.s, r.m)]).then(function (v) { return mbCall({ a: 'put', box: v[0], sender: v[0].slice(0, 16), payload: v[1], notify: false }); }).then(function (x) { if (!x || x.error) throw new Error('put'); vdCambia(r.s, function (y) { delete y.m; }); return true; }); }
function vdCambia(s, f) { var L = vdMandati(); L.forEach(function (y) { if (y.s === s) f(y); }); put('mandati', L); }
function vdManda() { nomePoi(vdManda1); }
function vdManda1() {
  var P = vdScelti(); if (!P.length || VD.busy) return; VD.busy = true; setTimeout(function () { VD.busy = false; }, 1500);
  var s = 'v' + mbEnc(crypto.getRandomValues(new Uint8Array(18))), n = P.length, r = { s: s, ids: P.map(function (x) { return x.i; }), n: n, p1: P[0].n, ts: Date.now(), dopo: 0 };
  r.m = { t: 'scelte', v: 1, n: clean(me.name, 24), c: vdCitta(), P: P, j: vdBase() + link(invLang()).slice(homeUrl().length), at: Date.now() };
  put('mandati', vdMandati().concat([r]).slice(-10)); vdMio(s);
  var sped = vdSpedisci(r); sped.catch(function () {});
  vdCondividi(vdTesto(n), vdLink(s), function (ok) {
    if (!ok) { put('mandati', vdMandati().filter(function (y) { return y.s !== s; })); return; } // ha cambiato idea: le scelte restano da mandare
    put('scelti', []); track('vediamo-manda-' + n); sped.then(null, function () { try { bkToast('📶 ' + LXT('Rete debole: finisco di spedire appena torna')); } catch (e) {} });
    MZ.un = null; MZ.sig = ''; oggiRender(); vdAvvisi();
  });
}
function vdMio(s) { try { var L = JSON.parse(localStorage.getItem('reelta-miei') || '[]'); L.push(s.slice(0, 10)); localStorage.setItem('reelta-miei', JSON.stringify(L.slice(-20))); } catch (e) {} } // così la pagina del link riconosce chi l'ha mandato e non lo fa rispondere a se stesso
function vdCondividi(testo, url, fatto) {
  if (navigator.share) { navigator.share({ text: testo, url: url }).then(function () { fatto(true); }, function (e) { if (e && e.name === 'AbortError') fatto(false); else foglio(); }); return; }
  foglio();
  function foglio() { var via = false; sheet('💌 ' + LXT('Come lo mandi?'), LXT('Si apre nel browser: niente da scaricare.'), [
    { t: '💬 WhatsApp', f: function () { via = true; window.open('https://wa.me/?text=' + encodeURIComponent(testo + ' ' + url), '_blank', 'noopener'); fatto(true); } },
    { t: '🔗 ' + LXT('Copia il link'), f: function () { via = true; (navigator.clipboard ? navigator.clipboard.writeText(testo + ' ' + url) : Promise.reject()).then(function () { fatto(true); }, function () { prompt(LXT('Copia questo link:'), url); fatto(true); }); } }]);
    var x = $('actX'), f0 = x.onclick; x.onclick = function () { if (f0) f0(); if (!via) fatto(false); }; }
}
function vdRimanda(r) { vdCondividi(vdTesto(r.n), vdLink(r.s), function (ok) { if (ok) track('vediamo-rimanda'); }); }
// 🔔 dopo l'invio, una volta sola: vuoi un avviso quando risponde? (solo dove il telefono lo permette)
function vdAvvisi() { try { act1(); } catch (e) {} if (!pushOK() && !navigator.webdriver) { try { vdHome(); } catch (e) {} } if (!pushOK() || navigator.webdriver) return; if (Notification.permission === 'granted') { pushSync(); return; } if (Notification.permission !== 'default' || get('vdav', 0)) return; put('vdav', 1); setTimeout(function () { ask('🔔 ' + LXT('Ti avviso quando risponde?'), LXT('Arriva una notifica anche con Reelta chiusa.'), LXT('Sì, avvisami')).then(function (y) { if (y) pushAsk(); }); }, 900); }
// 📲 v414 · su iPhone, dal browser, le notifiche non esistono, e quasi nessuno tornava. Lo chiediamo al primo «Sì», quando non c'è ancora
// niente da perdere: l'icona sulla Home è una copia separata (riparte da capo), quindi dopo aver mandato le scelte sarebbe troppo tardi.
function vdHome() { var sa = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone; if (navigator.webdriver || sa || !/iphone|ipad|ipod/i.test(navigator.userAgent) || get('vdhome', 0) || typeof instGo !== 'function') return false; put('vdhome', 1); track('vediamo-home-chiesto');
  setTimeout(function () { ask('🔔 ' + LXT('Vuoi sapere quando risponde?'), LXT('Su iPhone le notifiche arrivano solo se Reelta è sulla schermata Home. Ci vuole un minuto e ti porti dietro tutto.'), LXT('Mettila sulla Home')).then(function (y) { if (y) { track('vediamo-home-si'); instGo(); } }); }, 900); return true; }
function vdBoxes() { return Promise.all(vdMandati().filter(function (r) { return !r.fine; }).map(function (r) { return mbBox(r.s, 'r'); })); }
// 📬 le risposte: all'apertura, tornando nell'app e ogni 20 secondi mentre «Oggi» è aperta
function vdGiro(ora) {
  var L = vdMandati().filter(function (r) { return !r.fine; }); if (!L.length || !srvOn() || (!ora && Date.now() - VD.t < 15000)) return Promise.resolve(0); VD.t = Date.now();
  return Promise.all(L.map(function (r) {
    if (r.m) vdSpedisci(r).catch(function () {});
    return mbBox(r.s, 'r').then(function (b) { return mbCall({ a: 'get', box: b, after: r.dopo || 0 }); }).then(function (res) {
      return ((res && res.items) || []).reduce(function (p, x) { return p.then(function () { return mbOpen(r.s, x.payload).then(function (m) { vdRisposta(r.s, m); }, function () {}).then(function () { vdCambia(r.s, function (y) { y.dopo = Math.max(y.dopo || 0, x.id); }); }); }); }, Promise.resolve());
    }).catch(function () {});
  })).then(function () { return L.length; });
}
function vdRisposta(s, m) {
  if (!m || typeof m !== 'object') return; var r = vdMandati().filter(function (y) { return y.s === s; })[0]; if (!r) return;
  if (m.t === 'no') { if (r.si) return; vdCambia(s, function (y) { y.no = 1; }); track('vediamo-risposta-no'); try { noteIn('idea', LXT('Risposta'), LXT('Nessuno di questi. Scegline altri?')); } catch (e) {} MZ.sig = ''; ogSoon(); return; }
  if (m.t !== 'si' || r.ids.indexOf(String(m.id)) < 0) return; var i = findIdea(String(m.id)), w = /^\d{4}-\d{2}-\d{2}$/.test(m.w || '') && m.w >= ogIso(new Date()) ? m.w : '';
  if (r.si && r.si !== i && r.si !== String(m.id)) { var v = findIdea(r.si); if (v) { delete v.e; if (v.w && !v.wm) v.w = ''; } } // ha cambiato scelta: vale l'ultima
  vdCambia(s, function (y) { y.si = String(m.id); delete y.no; if (w) y.fine = 1; }); if (!i) return;
  var nuovo = !i.e; i.e = 1; if (w && i.w !== w) { i.w = w; i.wa = Date.now(); } ideasChanged(i.r);
  if (nuovo) { track('vediamo-risposta-si'); actLog('match', '', i.p, i.id); matchIn(i); } else if (w) { try { bkToast('📅 ' + i.p + ' · ' + fmtDay(w)); } catch (e) {} if ($('decM').classList.contains('fest')) $('decM').classList.remove('open', 'fest'); }
  MZ.sig = ''; ogSoon();
}
// il giorno scelto (o cambiato) qui arriva anche sulla pagina del link
function vdGiorno(id) { var i = findIdea(id); if (!i || !i.e) return; vdMandati().forEach(function (r) { if (r.si !== id) return; Promise.all([mbBox(r.s, 'i'), mbSeal(r.s, { t: 'w', id: id, w: i.w || '', at: Date.now() })]).then(function (v) { return mbCall({ a: 'put', box: v[0], sender: v[0].slice(0, 16), payload: v[1], notify: false }); }).catch(function () {}); }); }
// la riga in alto in «Oggi»: prima quello che devi mandare, poi quello che aspetti
function vdRiga() {
  var S = vdScelti(), R = vdMandati().filter(function (r) { return !r.si; }), r = R[R.length - 1], b = el('button', 'mzp'); b.type = 'button';
  if (S.length) { b.id = 'vdM'; b.className = 'mzp vdm'; b.appendChild(el('b', null, '💌 ' + (S.length === 1 ? S[0].n : S.length + ' ' + LXT('posti scelti')))); b.appendChild(el('span', null, LXT(S.length === 1 ? 'Mandalo' : 'Mandali') + ' ›')); b.onclick = vdManda; return b; }
  if (r && r.no) { b.id = 'vdN'; b.appendChild(el('b', null, '🙅 ' + LXT('Nessuno di questi: scegline altri'))); b.appendChild(el('span', null, '✕')); b.onclick = function () { vdCambia(r.s, function (y) { y.fine = 1; y.si = '-'; }); oggiRender(); }; return b; }
  if (r) { b.id = 'vdA'; b.className = 'mzp vda'; b.appendChild(el('b', null, '⏳ ' + LXT('Aspetti la risposta'))); b.appendChild(el('span', null, LXT('Rimanda') + ' ›')); b.onclick = function () { vdRimanda(r); }; return b; }
  return null;
}
(function () {
  if (window.__vd) return; window.__vd = 1; var g = function (ora) { if (typeof me !== 'undefined' && me && !document.hidden) vdGiro(ora); };
  setTimeout(function () { g(true); }, 1800); document.addEventListener('visibilitychange', function () { if (!document.hidden) g(true); }); setInterval(function () { try { if (curPane() === 'oggi' || curPane() === 'ideas') g(); } catch (e) {} }, 20000);
})();
