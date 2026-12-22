// 🎟️ Percorso pilot «scegli tu tra queste 3» + Giocatore 2 (nessun account, nessuna registrazione).
// Chi propone apre ?pilot=london, sceglie una scheda e manda un link. Il link porta l'idea e una chiave casuale dopo il «#»:
// il «#» non arriva mai a nessun server. Le risposte («Ci sto» / un'altra proposta) viaggiano cifrate nella casella del relay,
// con un indirizzo che solo chi ha il link può calcolare (come le chat). Il server non cambia.
// Statistiche: solo conteggi anonimi a fasce di tempo con track(); nessun dato personale.
var P2_IT = /^it/i.test(navigator.language || '');
function p2t(it, en) { return P2_IT ? it : en; }
var P2_K = LSG + 'p2conv', p2Chiuso = false;
function p2Get() { try { return JSON.parse(localStorage.getItem(P2_K) || 'null'); } catch (e) { return null; } }
function p2Set(c) { try { if (c) localStorage.setItem(P2_K, JSON.stringify(c)); else localStorage.removeItem(P2_K); } catch (e) {} }
function p2Pid(id) { return String(id || '').replace('osm:', '').replace('node/', 'n').replace('way/', 'w').replace('relation/', 'r'); }
function p2Fascia(ms, cuts, nomi) { for (var i = 0; i < cuts.length; i++) if (ms < cuts[i]) return nomi[i]; return nomi[nomi.length - 1]; }
var P2_T1 = [[2000, 5000, 10000], ['sotto2s', '2-5s', '5-10s', 'oltre10s']];
var P2_T2 = [[10000, 30000, 60000, 300000], ['sotto10s', '10-30s', '30-60s', '1-5m', 'oltre5m']];
var P2_T3 = [[60000, 600000, 3600000, 86400000], ['sotto1m', '1-10m', '10-60m', '1-24h', 'oltre24h']];
function p2Pack() { // il pacchetto pubblicato; sul telefono di Domenico, finché non c'è, le schede approvate nella schermata Pilot
  return fetch('pilot-london.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return JSON.parse(plExport(plGet())); })
    .then(function (j) { return (j && j.items || []).filter(function (x) { return x && x.n && x.id; }); });
}
function p2Linea(x) { // una sola riga uguale per tutti: «SABATO · SERA · £15–25 / PERSONA»
  var m = String(x.mom || ''), b = String(x.bud || '');
  if (!P2_IT) m = m.replace('Venerdì', 'Friday').replace('Sabato', 'Saturday').replace('Ogni giorno', 'Any day').replace('Giorno', 'Daytime').replace('Sera', 'Evening').replace('Pranzo', 'Lunch');
  b = /^(gratis|free)$/i.test(b) ? p2t('Gratis', 'Free') : b ? (/\/\s*pers/i.test(b) ? b : b + p2t(' / persona', ' / person')) : ''; // accetta anche il pacchetto già scritto in inglese
  return [m, b].filter(Boolean).join(' · ').toUpperCase();
}
var P2_VK = LSG + 'p2seen'; // 🔁 schede già mostrate: solo su questo telefono
function p2Visti() { try { var v = JSON.parse(localStorage.getItem(P2_VK) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function p2VistiAdd(ids) { var v = p2Visti(); ids.forEach(function (id) { if (v.indexOf(id) < 0) v.push(id); }); try { localStorage.setItem(P2_VK, JSON.stringify(v.slice(-300))); } catch (e) {} }
function p2Mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function p2Scegli(items, n, via) { // ad ogni apertura: n schede mai viste su questo telefono, tipi e zone il più possibile diversi; finito il giro, si riparte da capo rimescolato
  var no = via || [], ok = function (x) { return no.indexOf(x.id) < 0; }, visti = p2Visti();
  var L = items.filter(function (x) { return ok(x) && visti.indexOf(x.id) < 0; });
  if (L.length < n) { try { localStorage.setItem(P2_VK, '[]'); } catch (e) {} L = L.concat(p2Mescola(items.filter(function (x) { return ok(x) && L.indexOf(x) < 0; }))); visti = []; } // giro completo: storico svuotato
  L = p2Mescola(L.slice(0, Math.max(n, L.length)));
  var out = [], k = {}, z = {};
  L.forEach(function (x) { if (out.length < n && !k[x.k] && !z[x.z]) { k[x.k] = 1; z[x.z] = 1; out.push(x); } });
  L.forEach(function (x) { if (out.length < n && out.indexOf(x) < 0 && !k[x.k]) { k[x.k] = 1; out.push(x); } });
  L.forEach(function (x) { if (out.length < n && out.indexOf(x) < 0) out.push(x); });
  return out;
}
function p2Dir(x) { // indicazioni verso le coordinate esatte della scheda (OpenStreetMap); senza coordinate valide, ricerca per nome come ripiego
  var la = +x.lat, lo = +x.lon;
  if (isFinite(la) && isFinite(lo) && la && lo && Math.abs(la) <= 90 && Math.abs(lo) <= 180) return 'https://www.google.com/maps/dir/?api=1&destination=' + la + ',' + lo;
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.n + ' ' + (x.a || x.z || '') + ' London');
}
function p2Sito(x) { // solo un indirizzo web vero (http/https), altrimenti niente tasto
  var w = String(x.w || '').trim(); if (!/^https?:\/\/[^\s"'<>]+$/i.test(w)) return '';
  try { var u = new URL(w); return /^https?:$/.test(u.protocol) && /\./.test(u.hostname) ? u.href : ''; } catch (e) { return ''; }
}
function p2Scheda(x, bt, fin) {
  var C = el('div', 'p2c');
  C.appendChild(el('div', 'p2l', p2Linea(x)));
  C.appendChild(el('h3', 'p2n', x.n)); C.appendChild(el('p', 'refn', x.z || ''));
  var why = P2_IT ? x.why : (x.why_en || x.why); if (why) C.appendChild(el('p', 'p2w', '«' + why + '»'));
  if (x.vid) { var th = el('a', 'plth'); th.href = 'https://www.youtube.com/shorts/' + x.vid; th.target = '_blank'; th.rel = 'noopener'; var im = document.createElement('img'); im.src = 'https://i.ytimg.com/vi/' + x.vid + '/hqdefault.jpg'; im.alt = ''; im.loading = 'lazy'; th.appendChild(im); th.appendChild(el('span', 'plplay', '▶')); C.appendChild(th); }
  var mp = el('a', 'btn-o p2map', '📍 ' + p2t('Mappa', 'Map')); mp.href = fin ? p2Dir(x) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.n + ' ' + (x.a || x.z || '') + ' London'); mp.target = '_blank'; mp.rel = 'noopener';
  if (fin) { // schermata dell'accordo: indicazioni precise e, se c'è, il sito ufficiale; si contano solo i tocchi (accordo → azione)
    mp.onclick = function () { track('p2-azione-mappa'); };
    var su = p2Sito(x), lk = el('div', 'p2r p2lk'); lk.appendChild(mp);
    if (su) { var ws = el('a', 'btn-o', '🌐 ' + p2t('Sito', 'Website')); ws.href = su; ws.target = '_blank'; ws.rel = 'noopener nofollow'; ws.onclick = function () { track('p2-azione-sito'); }; lk.appendChild(ws); }
    C.appendChild(lk);
  } else C.appendChild(mp);
  if (bt) C.appendChild(bt);
  return C;
}
function p2Nome(n) { return String(n || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
function p2Cosa(y) { return /^(cibo|bere|caff[eè]|cultura|aperto|attrazione|esperienza|evento|eventi|sport|viaggio)$/i.test(String(y && y.k || 'cibo')) ? p2t('un’uscita', 'a night out') : p2t('un’idea', 'an idea'); }
function p2Box(c, dir) { return mbBox(c.s, dir); }
function p2Manda(c, m) { m.at = Date.now(); return Promise.all([p2Box(c, c.me), mbSeal(c.s, m)]).then(function (v) { return mbCall({ a: 'put', box: v[0], sender: v[0].slice(0, 16), payload: v[1], notify: false }); }).then(function (x) { if (!x || x.error) throw new Error('put'); return true; }); }
function p2Leggi(c) { // nuove risposte dell'altro (solo lettura, a partire dall'ultima vista)
  var dir = c.me === 'i' ? 'r' : 'i';
  return p2Box(c, dir).then(function (box) { return mbCall({ a: 'get', box: box, after: c.dopo || 0 }); }).then(function (res) {
    var it = (res && res.items) || []; return it.reduce(function (p, x) { return p.then(function (acc) { c.dopo = Math.max(c.dopo || 0, x.id); return mbOpen(c.s, x.payload).then(function (d) { acc.push(d); return acc; }, function () { return acc; }); }); }, Promise.resolve([]));
  });
}
// v390 · la proposta si ricostruisce dal server (le due caselle cifrate): se Safari cancella i dati dopo 7 giorni, o il link si apre su un altro telefono,
// si vede lo stato vero (chi ha proposto cosa, «Siete d'accordo!») e non di nuovo la prima proposta
function p2Rifai(c) {
  var dirs = ['i', 'r'];
  return Promise.all(dirs.map(function (d) { return p2Box(c, d).then(function (box) { return mbCall({ a: 'get', box: box, after: 0 }); }).then(function (res) {
    var it = (res && res.items) || []; return Promise.all(it.map(function (x) { return mbOpen(c.s, x.payload).then(function (m) { return m && typeof m === 'object' ? { m: m, d: d, id: x.id } : null; }, function () { return null; }); }));
  }, function () { return []; }); })).then(function (L) {
    if (c.c0) { c.cur = c.c0; c.by = 'i'; } c.no = 0; // si riparte dalla prima proposta e si rifà tutta la storia
    var all = [].concat(L[0], L[1]).filter(Boolean).sort(function (a, b) { return (+a.m.at || 0) - (+b.m.at || 0) || a.id - b.id; }), oth = c.me === 'i' ? 'r' : 'i';
    all.forEach(function (x) {
      if (x.d === oth) c.dopo = Math.max(c.dopo || 0, x.id);
      if (x.m.t === 'chi' && x.d === oth) { var nm = p2Nome(x.m.n); if (nm) c.nm = nm; return; }
      if (c.fine) return;
      if (x.m.t === 'pro' && x.m.id) { c.cur = String(x.m.id).slice(0, 40); c.by = x.d; c.no = (c.no || 0) + 1; }
      else if (x.m.t === 'si' && String(x.m.id) === c.cur && x.d !== c.by) c.fine = +x.m.at || Date.now();
    });
    return c;
  });
}
// v391 · il nome di chi manda (cifrato, solo tra i due telefoni) e che tipo di proposta è
function p2Condividi(testo, url, fatto) {
  var ok = function () { fatto && fatto(true); };
  if (navigator.share) return navigator.share({ text: testo, url: url }).then(ok, function (e) { if (e && e.name === 'AbortError') return fatto && fatto(false); copia(); });
  copia();
  function copia() { (navigator.clipboard ? navigator.clipboard.writeText(testo + ' ' + url) : Promise.reject()).then(function () { var B = $('p2M') && $('p2M').querySelector('.p2b'); if (B) B.appendChild(el('p', 'refn p2ok', p2t('🔗 Link copiato: incollalo nella vostra chat.', '🔗 Link copied: paste it into your chat.'))); ok(); }, function () { prompt(p2t('Copia questo link:', 'Copy this link:'), url); ok(); }); }
}
function p2Apri() {
  var q = P2_LOC.s, h = P2_LOC.h, m = /#p2=([\w-]{1,40})\.([\w-]{20,64})(\.f)?/.exec(h);
  var aperta = p2Get(); if (!m && !/[?&]pilot=london\b/.test(q) && !(aperta && !aperta.fine)) return; // una proposta in corso si riapre anche dall'app, senza il link
  if (!window.crypto || !crypto.subtle || !srvOn()) return;
  var old = $('p2M'); if (old) old.remove();
  var M = el('div', 'p2m'); M.id = 'p2M'; M.setAttribute('translate', 'no'); M.setAttribute('data-nt', ''); M.setAttribute('role', 'dialog'); M.setAttribute('aria-label', 'Reelta');
  var B = el('div', 'p2b'); M.appendChild(B);
  var H = el('div', 'p2h'); H.appendChild(el('b', null, '🎟️ Reelta'));
  var x = el('button', 'tkx', '✕'); x.type = 'button'; x.setAttribute('aria-label', p2t('Chiudi', 'Close')); x.onclick = function () { p2Chiuso = true; clearInterval(M._t); M.remove(); }; H.appendChild(x); B.appendChild(H);
  var S = el('div', 'p2s'); B.appendChild(S); document.body.appendChild(M);
  var pack = [], c = p2Get(), base = location.origin + location.pathname;
  if (m) { // Giocatore 2: arriva dal link
    var nuovo = !c || c.s !== m[2];
    if (nuovo) { c = { s: m[2], me: 'r', cur: m[1], c0: m[1], by: 'i', t0: Date.now(), dopo: 0 }; p2Set(c); track('p2-apre'); } else track('p2-riapre' + (c.fine ? '-accordo' : ''));
    if (m[3] && nuovo) c.fl = m[1]; // link «Ci sto!»: l'accordo è su questa idea, anche se il server l'ha già dimenticato (14 giorni)
    try { history.replaceState(history.state, '', location.pathname + '?pilot=london'); } catch (e) {} // la chiave non resta nella barra degli indirizzi
  } else if (!c || c.fine) { c = null; track('p1-apre'); }
  var trova = function (pid) { return pack.filter(function (y) { return p2Pid(y.id) === pid; })[0]; };
  var titolo = function (t, sub) { S.textContent = ''; S.appendChild(el('h2', 'p2t', t)); if (sub) S.appendChild(el('p', 'refn', sub)); };
  var btn = function (t, cls, fn) { var b = el('button', cls, t); b.type = 'button'; b.onclick = fn; return b; };
  var visto = false;
  var scegli = function (via, seme) { // «Scegli tu tra queste 3» (chi propone) o «Proponi altro» (2 alternative)
    var alt = !!c, giro3 = alt && (c.no || 0) >= 2, L = p2Scegli(pack, alt && !giro3 ? 2 : 3, via); p2VistiAdd(L.map(function (y) { return y.id; }));
    if (giro3) track('p2-terzo-no'); // v390 · al terzo «no» non si gira a vuoto: tre idee nuove, mai viste
    titolo(giro3 ? p2t('Terzo «no»: ripartiamo da 3 idee nuove', 'Third «no»: let’s start again with 3 new ideas') : alt ? p2t('Proponi un’altra idea', 'Suggest something else') : p2t('Scegli tu tra queste 3', 'Pick one of these 3'), alt ? '' : p2t('Una la mandi, l’altra persona risponde con un tocco.', 'Send one, the other person answers with one tap.'));
    if (!L.length) { S.appendChild(el('p', 'refn', p2t('Le idee non sono ancora pronte.', 'Ideas aren’t ready yet.'))); return; }
    L.forEach(function (y) { S.appendChild(p2Scheda(y, btn(p2t('💌 Proponi questa', '💌 Suggest this'), 'btn wide', function () { proponi(y); }))); });
    S.appendChild(btn(p2t('🔄 Altre idee', '🔄 Other ideas'), 'btn-o wide', function () { scegli(via, String(Date.now())); }));
    if (!visto) { visto = true; track('p2-vede-' + p2Fascia(performance.now(), P2_T1[0], P2_T1[1])); }
  };
  var proponi = function (y) {
    if (!c) { // prima proposta: nasce la chiave e il link
      var sec = mbEnc(crypto.getRandomValues(new Uint8Array(18)));
      c = { s: sec, me: 'i', cur: p2Pid(y.id), c0: p2Pid(y.id), by: 'i', t0: Date.now(), dopo: 0 }; p2Set(c);
      var mio = p2Nome(typeof me !== 'undefined' && me && me.name); if (mio) p2Manda(c, { t: 'chi', n: mio }).catch(function () {});
      p2Condividi(p2t('Ti va? ', 'Fancy this? ') + y.n + ' · ' + p2Linea(y).toLowerCase() + ' →', base + '?pilot=london#p2=' + c.cur + '.' + sec, function (ok) { if (!ok) { p2Set(null); c = null; return scegli(); } track('p1-manda'); attesa(); });
      return;
    }
    risposta(); c.cur = p2Pid(y.id); c.by = c.me; c.no = (c.no || 0) + 1; p2Set(c);
    p2Manda(c, { t: 'pro', id: c.cur }).then(attesa, errore);
  };
  var risposta = function () { if (!c.t1) { c.t1 = Date.now(); if (c.me === 'r') track('p2-risponde-' + p2Fascia(c.t1 - c.t0, P2_T2[0], P2_T2[1])); } }; // T2 solo per chi riceve il link
  var errore = function () { S.appendChild(el('p', 'refn', p2t('⚠️ Non sono riuscito a mandarla: controlla la connessione e riprova.', '⚠️ Couldn’t send it: check your connection and try again.'))); };
  var proposta = function () { // l'altro ha proposto: «Ci sto» / «Proponi altro»
    var y = trova(c.cur); if (!y) return titolo(p2t('Questa idea non c’è più.', 'This idea is no longer available.'));
    var prima = c.me === 'r' && !c.t1 && !c.no, cosa = p2Cosa(y), chi = c.me === 'r' ? p2Nome(c.nm) : '';
    if (prima) titolo(chi ? p2t('💌 ' + chi + ' ti propone ' + cosa, '💌 ' + chi + ' suggests ' + cosa) : p2t('💌 Ti propongono ' + cosa, '💌 Someone suggests ' + cosa), p2t('Rispondi con un tocco: «Ci sto» o proponi altro. Niente da scaricare, niente account.', 'Answer with one tap: «I’m in» or suggest something else. Nothing to download, no account.'));
    else titolo(c.me === 'i' ? p2t('Ti propongono invece:', 'They suggest this instead:') : chi ? p2t(chi + ' ti propone:', chi + ' suggests:') : p2t('Ti hanno proposto:', 'You’ve been invited to:'));
    var row = el('div', 'p2r');
    row.appendChild(btn(p2t('✅ Ci sto', '✅ I’m in'), 'btn', function () { risposta(); p2Manda(c, { t: 'si', id: c.cur }).then(function () { accordo(true); }, errore); }));
    row.appendChild(btn(p2t('🔁 Proponi altro', '🔁 Suggest another'), 'btn-o', function () { scegli([y.id]); }));
    var sc = p2Scheda(y, row), vd = sc.querySelector('.plth'); if (vd) sc.insertBefore(row, vd); S.appendChild(sc); // i pulsanti sopra il video
    if (!visto) { visto = true; track('p2-vede-' + p2Fascia(performance.now(), P2_T1[0], P2_T1[1])); }
  };
  var attesa = function () {
    var y = trova(c.cur), chi = c.me === 'r' ? p2Nome(c.nm) : '';
    if (c.t1 && c.by === c.me) titolo(chi ? p2t('✅ Mandata! ' + chi + ' la vede adesso', '✅ Sent! ' + chi + ' sees it now') : p2t('✅ Mandata! L’altra persona la vede adesso', '✅ Sent! The other person sees it now'), p2t('Hai finito: quando risponde, questa pagina si aggiorna da sola. Puoi anche chiuderla e riaprire il link più tardi.', 'You’re done: when they answer, this page updates by itself. You can also close it and reopen the link later.'));
    else titolo(p2t('⏳ Aspetto la risposta', '⏳ Waiting for an answer'), p2t('Si aggiorna da sola: lascia aperta questa pagina, o riapri Reelta più tardi da questo telefono.', 'It updates by itself: keep this page open, or reopen Reelta later on this phone.'));
    if (y) S.appendChild(p2Scheda(y));
    if (c.me === 'i' && !c.t1) S.appendChild(btn(p2t('🔗 Rimanda il link', '🔗 Send the link again'), 'btn-o wide', function () { p2Condividi(y ? y.n : 'Reelta', base + '?pilot=london#p2=' + c.cur + '.' + c.s); }));
  };
  var accordo = function (chiudo) { // T3 (prima risposta → accordo) lo conta solo chi dice l'ultimo «Ci sto», così non si conta due volte
    if (!c.fine) { c.fine = Date.now(); p2Set(c); if (chiudo) track('p2-accordo-' + p2Fascia(c.fine - ((c.me === 'r' ? c.t1 : c.ta) || c.t1 || c.t0), P2_T3[0], P2_T3[1])); }
    var y = trova(c.cur); titolo(p2t('🎉 Siete d’accordo!', '🎉 It’s a plan!'), y ? p2Linea(y) : '');
    if (y) S.appendChild(p2Scheda(y, null, true));
    // v389 · chi dice l'ultimo «Ci sto» (spesso dal link, senza app né notifiche) avvisa l'altro su WhatsApp: se l'altro ha chiuso la pagina, il «sì» non resta in silenzio
    if (chiudo) { var wa = el('a', 'btn wide p2wa', p2t('📲 Diglielo su WhatsApp', '📲 Tell them on WhatsApp')); wa.href = 'https://wa.me/?text=' + encodeURIComponent(p2t('Ci sto! 🎉 ', 'I’m in! 🎉 ') + (y ? y.n : 'Reelta') + ' → ' + base + '?pilot=london#p2=' + c.cur + '.' + c.s + '.f'); wa.target = '_blank'; wa.rel = 'noopener'; wa.onclick = function () { track('p2-whatsapp'); }; S.appendChild(wa); }
    if (c.q) return fineQ();
    var Q = el('div', 'p2q'); Q.appendChild(el('p', 'p2w', p2t('Hai trovato un’idea che manderesti davvero?', 'Did you find an idea you’d actually send?')));
    var r = el('div', 'p2r'); [['si', p2t('👍 Sì', '👍 Yes')], ['no', p2t('👎 No', '👎 No')]].forEach(function (a) { r.appendChild(btn(a[1], 'btn-o', function () { c.q = a[0]; p2Set(c); track('p2-manderei-' + a[0]); Q.remove(); fineQ(); })); });
    Q.appendChild(r); S.appendChild(Q);
  };
  var fineQ = function () {
    S.appendChild(btn(p2t('💞 Inoltra a un’altra coppia', '💞 Share with another couple'), 'btn wide', function () { p2Condividi(p2t('Decidete la serata in 30 secondi:', 'Decide your night out in 30 seconds:'), base + '?pilot=london', function (ok) { if (ok) track('p2-inoltra'); }); }));
    S.appendChild(btn(p2t('✨ Nuova proposta', '✨ New idea'), 'btn-o wide', function () { p2Set(null); c = null; visto = true; scegli(); }));
  };
  var giro = function () { // controlla le risposte (ogni 8 secondi mentre la pagina è aperta)
    if (!c || c.fine || c.by !== c.me) return;
    p2Leggi(c).then(function (L) {
      var cambia = false; L.forEach(function (d) { if (!d || typeof d !== 'object') return; if (d.t === 'si' && d.id === c.cur) cambia = 'ok'; else if (d.t === 'pro' && d.id) { c.ta = c.ta || +d.at || Date.now(); c.no = (c.no || 0) + 1; c.cur = String(d.id).slice(0, 40); c.by = c.me === 'i' ? 'r' : 'i'; cambia = cambia || 'pro'; } });
      p2Set(c); if (cambia === 'ok') { clearInterval(M._t); accordo(false); } else if (cambia === 'pro') proposta();
    }, function () {});
  };
  titolo(p2t('⏳ Un attimo…', '⏳ One moment…'));
  p2Pack().then(function (L) {
    pack = L;
    return c && !c.fine ? p2Rifai(c).then(function () { if (c.fl && !c.fine) { c.cur = c.fl; c.fine = Date.now(); } delete c.fl; p2Set(c); }, function () {}) : null;
  }).then(function () {
    if (!c) scegli(); else if (c.fine) accordo(); else if (c.by === c.me) attesa(); else proposta();
    M._t = setInterval(giro, 8000); giro();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && $('p2M')) giro(); });
  });
}
[300, 1500, 4000].forEach(function (ms) { setTimeout(function () { if (!$('p2M') && !p2Chiuso) try { p2Apri(); } catch (e) {} }, ms); }); // all'avvio l'app può ridisegnare la pagina: si riprova finché la finestra c'è
