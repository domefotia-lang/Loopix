/* 🃏 v329 · «Oggi per voi»: la home è un mazzo solo, un gesto solo (👍 Sì · Proponi altro), una festa sola.
   Ordine del mazzo:
     1. Tocca a te: le proposte a cui l'altra persona ha già detto sì (le più recenti prima), poi i Reel ricevuti negli ultimi 7 giorni.
     2. Le 3 proposte di oggi: di giorno cose da fare (stessa ricerca del vecchio Biglietto), dalle 17 posti per cena (quella di Stasera).
        La ricerca è una al giorno per coppia: stessa richiesta sui due telefoni → stessi video, stessi codici, i voti si incontrano.
        Si tengono fino a 8 video: «Proponi altro» prende il prossimo di riserva, senza un'altra ricerca.
     3. In attesa: quello a cui hai detto sì tu e manca l'altra persona (con un segno vivo, non una scritta ferma).
   Il primo Sì è già la proposta: crea il piano con il tuo voto e all'altra persona arriva in cima al mazzo.
   Quando dite sì tutti e due parte matchIn (festa, mappa, prenota, data). Le vecchie porte restano nel codice, spente da OGGI_ON. */
function ogS() { return window.__OG || (window.__OG = { data: null, eve: null, busy: false, fail: false, keys: {}, t: 0, gone: {} }); }
function ogOthers() { return (typeof names !== 'undefined' ? names : []).filter(function (n) { return n && me && n !== me.name; }); }
// 🙋 v421 · Reelta anche per chi è da solo: ha scelto «Da solo» e nel cerchio non c'è ancora nessuno
function ogIoSolo() { return get('ogwho', get('ogwho1', '')) === 'solo' && !ogOthers().length; }
function ogDecLbl() { return typeof ogIoSolo === 'function' && ogIoSolo() ? 'Decidi per me' : 'Decidi per noi'; }
// 💭 v425 · «Ti era piaciuto…»: riaprendo l'app, in cima, un posto a cui hai detto Sì negli ultimi giorni e che non ha ancora un giorno.
// Una scheda tranquilla nella pagina (niente finestre che si aprono da sole): «Sì, oggi», «Un altro giorno», ✕ e per 3 giorni non torna.
function ogRicordoIdea() {
  var mine = me && me.name, now = Date.now(), no = get('ricordoNo', {});
  return ideas.filter(function (i) { return mine && i.v && i.v[mine] && !i.d && !i.w && i.p && i.k !== 'compra' && i.k !== 'ricetta' && now - (+i.ts || 0) > 12 * 36e5 && now - (+i.ts || 0) < 10 * 864e5 && !(no[i.id] && now - no[i.id] < 3 * 864e5); })
    .sort(function (a, b) { return (+b.ts || 0) - (+a.ts || 0); })[0] || null;
}
function ogRicordo() {
  var i = ogRicordoIdea(); if (!i) return null;
  var sera = new Date().getHours() >= 14, C = el('div', 'ogric'), t = el('p', 'ogrict');
  t.appendChild(document.createTextNode('💭 ' + LXT('Ti era piaciuto') + ' ')); t.appendChild(el('b', null, i.p)); t.appendChild(document.createTextNode('. ' + LXT(sera ? 'Ci vai stasera?' : 'Ci vai oggi?')));
  var R = el('div', 'ogricb'), si = el('button', 'btn go', '📅 ' + LXT('Sì, oggi')), al = el('button', 'btn-o', LXT('Un altro giorno')), x = el('button', 'ogricx', '✕');
  si.type = al.type = x.type = 'button'; x.setAttribute('aria-label', LXT('Non ora'));
  var d = new Date(), iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  si.onclick = function () { ideaAct({ t: 'idea', a: 'when', id: i.id, w: iso }); track('ricordo-oggi'); try { bkToast('✓ ' + LXT('Segnato per oggi, nei Piani')); } catch (e) {} oggiRender(); };
  al.onclick = function () { track('ricordo-altro-giorno'); pickDay(i, function (v) { ideaAct({ t: 'idea', a: 'when', id: i.id, w: v }); oggiRender(); }); };
  x.onclick = function () { var n = get('ricordoNo', {}); n[i.id] = Date.now(); put('ricordoNo', n); track('ricordo-no'); C.remove(); };
  R.appendChild(si); R.appendChild(al); C.appendChild(x); C.appendChild(t); C.appendChild(R); return C;
}
function ogPerMe(t) { try { bkToast('✓ ' + LXT('Nei tuoi Piani: buon divertimento!')); } catch (e) {} track('oggi-si-solo'); }
function ogDuo() { try { return circleSize() > 1; } catch (e) { return false; } }
function ogEve() { return new Date().getHours() >= 17; }
// 🔄 v340 · giri di proposte: mattina (fino alle 13), pomeriggio (13–17), sera. «Altre idee» passa al giro dopo su TUTTI e due i telefoni
// (viaggia come le altre azioni sui piani), così le proposte restano uguali per la coppia e i sì si incontrano.
function ogSlot() { var h = new Date().getHours(); return h < 13 ? 0 : h < 17 ? 1 : 2; }
function ogGiroKey() { return tkDay() + '#' + ogSlot(); }
function ogGiro() { var g = get('ogiro', null); return g && g.k === ogGiroKey() ? +g.n || 0 : 0; }
function ogGiroIn(d, who) {
  var n = Math.max(0, Math.min(20, Math.floor(+d.n || 0))); if (d.k !== ogGiroKey() || n <= ogGiro()) return null;
  put('ogiro', { k: d.k, n: n }); var S = ogS(); if (S.data) oggiLoad(true);
  if (who && me && who !== me.name) { try { $('mh').textContent = '🔄 ' + who + ' ' + LXT('ha chiesto altre idee: sono nuove anche per te'); } catch (e) {} }
  return { t: 'idea', a: 'giro', k: d.k, n: n };
}
function ogGiroNext() { ideaAct({ t: 'idea', a: 'giro', k: ogGiroKey(), n: ogGiro() + 1 }); track('oggi-altre-idee'); }
function ogId(v, eve) { var s = String(v.id), m = /^(ig|tt):(.+)$/.exec(s); return (eve ? 'sm' : 'tk') + (m ? m[1] + m[2].replace(/[^\w]/g, '').slice(-9) : s.replace(/[^\w]/g, '').slice(0, 11)); } // v346: i Reel di Instagram/TikTok scelti a mano (ig:/tt:)
function ogVu(v) { return v.u || 'https://www.youtube.com/shorts/' + v.id; }
function ogYt(u) { var m = String(u || '').match(/youtube\.com\/(?:shorts\/|watch\?v=|embed\/)([\w-]{11})|youtu\.be\/([\w-]{11})/); return m ? m[1] || m[2] : ''; }
function ogAgo(ts) { var h = Math.floor((Date.now() - (+ts || Date.now())) / 36e5), n = h < 24 ? h + ' h' : Math.floor(h / 24) + (window.LX_LANG === 'it' || !window.LX_LANG ? ' g' : ' d'); if (h < 1) return LXT('adesso'); return window.LX_LANG === 'en' ? n + ' ago' : window.LX_LANG === 'es' ? 'hace ' + n : 'da ' + n; }
function ogSoon() { var S = ogS(); clearTimeout(S.t); S.t = setTimeout(function () { oggiRender(); ogTab(); }, 60); }
// 🔴 il numero sul tasto Oggi: solo quello che tocca a te (proposte già con un sì dell'altra persona + Reel ricevuti)
function ogTurnCount() { try { if (!me || !me.name) return 0; var d = oggiDeck(); return d.turn.length + d.reels.length; } catch (e) { return 0; } }
function ogTab() { var t = $('tOggi'); if (!t) return; var n = ogTurnCount(); t.textContent = n ? LXT('Oggi') + ' (' + n + ')' : LXT('Oggi'); try { appBadge(); } catch (e) {} }
function oggiShow() { oggiRender(); ogTab(); oggiLoad(false); setTimeout(function () { try { if (curPane() === 'oggi') { if (!titoWelcome()) titoFirstHint('oggi'); } } catch (e) {} }, 1200); }
// le proposte di oggi: riuso le stesse richieste di prima (Biglietto di giorno, Stasera dalle 17) così i due telefoni restano allineati
function oggiLoad(force) {
  var S = ogS(), eve = ogEve();
  if (S.busy || (!force && S.data && S.eve === eve && S.slot === ogSlot()) || !srvOn()) return;
  S.busy = true; S.fail = false; S.ult = false; S.eve = eve; S.slot = ogSlot(); S.data = null; ogSoon();
  var done = function (c) {
    S.busy = false;
    // v427 (Grok: «il mazzo a volte non arriva»): se il server non risponde, si mostrano le ultime proposte buone (max 7 giorni) invece dell'errore
    if (c && c.items && c.items.length) { try { lsSet(LSG + 'ogUlt' + (eve ? 'S' : 'G'), JSON.stringify({ t: Date.now(), c: c })); } catch (e) {} }
    else if (!(c && c.pool && c.fine)) { try { var u = JSON.parse(lsGet(LSG + 'ogUlt' + (eve ? 'S' : 'G')) || 'null'); if (u && u.c && u.c.items && u.c.items.length && Date.now() - u.t < 7 * 864e5) { c = u.c; S.ult = true; track('oggi-ultime'); } } catch (e) {} }
    if (c && c.items && c.items.length) {
      var all = (c.items || []).concat(c.res || []), seen = {};
      all = all.filter(function (v) { if (!v || !v.id || seen[v.id]) return false; seen[v.id] = 1; return true; });
      S.data = { eve: eve, city: c.city || cityGet() || '', k: eve ? 'cibo' : (KINDS[c.k] ? c.k : 'esperienza'), all: all, altro: c.altro || '', pool: !!c.pool, nIt: (c.items || []).length, full: c.full || [] };
    } else if (c && c.pool && c.fine) { S.data = { eve: eve, city: c.city || cityGet() || '', k: eve ? 'cibo' : 'esperienza', all: [], pool: true, fine: true };
    } else S.fail = true;
    oggiRender();
  };
  // v411: mai «le proposte non sono arrivate» solo perché il telefono è in un'altra città: si mostrano quelle pronte di Londra, dicendolo
  var ko = function () { if (isLon(cityGet())) { done(null); return; } poolLoad(eve, function (c) { c.altro = cityGet() || '-'; done(c); }, function () { done(null); }, 1); };
  var old = function () { try { if (eve) seraLoad(done, ko); else tkLoad(done, ko); } catch (e) { ko(); } };
  poolLoad(eve, done, cityGet() ? old : ko); // v334: prima il serbatoio dei canali locali, se manca o è povero la ricerca di prima
}
// 🪣 v334 · il serbatoio: video recenti dei canali della città, già capiti da Gemini sul server (nessuna ricerca YouTube).
// Stesso ordine sui due telefoni: si mescola con un seme fatto dai nomi del cerchio + giorno + città, così gli id «tk…»/«sm…» combaciano.
// 🍽️ v340 (prova con Marianna: «le coppie non vanno solo a mangiare»): di giorno al massimo 1 posto per mangiare o bere ogni 3 proposte,
// la sera al massimo 2 ogni 3. Se le altre cose finiscono, si riempie comunque (meglio un ristorante in più che una scheda vuota).
function ogFood(v) { return !!v && (v.k === 'cibo' || v.k === 'drink'); }
function ogNight(v) { var t = ((v.pl && v.pl.t) || '') + ' ' + (v.t || ''); return v.k === 'fare' && !/parc|park|zoo|vivai|giardin|garden|mercat|market|giochi|playground|rovin|ruin|passegg|walk|tour|piazza|square|lido|fattoria|farm/i.test(t); }
function ogBal(list, eve, strict) {
  var max = eve ? 2 : 1, rest = list.slice(), out = [];
  while (rest.length) {
    var near = out.slice(-2).filter(ogFood).length, i = 0;
    while (i < rest.length && ogFood(rest[i]) && near + 1 > max) i++;
    if (i >= rest.length && strict) break; // v341: finite le cose da fare, niente valanga di ristoranti: il giro finisce qui
    out.push(rest.splice(i < rest.length ? i : 0, 1)[0]);
  }
  return out;
}
// 🎭🍷 v349 · contenuti «audaci» (comicità per adulti, cabaret) al massimo uno per giro e sempre per ultimo; posti dove si va per bere mai per primi.
// Si decide sul serbatoio, uguale sui due telefoni, così i giri restano allineati.
function ogAuAl(list) {
  var nonAu = list.filter(function (v) { return !v.au; }), au = list.filter(function (v) { return v.au; }), out = [];
  while (nonAu.length) {
    var ch = nonAu.splice(0, 9);
    if (ch[0] && ch[0].al) { var j = -1; for (var q = 1; q < ch.length; q++) if (!ch[q].al) { j = q; break; } if (j > 0) { var t = ch[0]; ch[0] = ch[j]; ch[j] = t; } }
    if (au.length) ch.push(au.shift());
    out = out.concat(ch);
  }
  return out;
}
// ☔ v353 · meteo e giorno: non si toglie niente, si cambia solo l'ordine (a Londra pioviggina quasi sempre)
var OG_OUT = /parc|park|zoo|giardin|garden|mercat|market|playground|rovin|ruin|passegg|walk|tour|piazza|square|lido|fattoria|farm|kayak|canoe|canoa|boat|barca|picnic|rooftop|terrazz|beach|spiaggia|outdoor|all'aperto|open[- ]air|hike|trekking|cycle|bike|bici/i;
var OG_LONG = /day trip|gita|fuori porta|countryside|campagna|seaside|beach|spiaggia|coast|costa|castle|castello|safari|theme park|parco divertimenti|cotswolds|brighton|oxford|cambridge|windsor|bath\b/i;
function ogTxt(v) { return ((v.pl && v.pl.t) || '') + ' ' + ((v.pl && v.pl.n) || '') + ' ' + (v.t || ''); }
function ogOut(v) { return !!v && !ogFood(v) && OG_OUT.test(ogTxt(v)); }
function ogWet(eve) { var w = typeof TITO_WX !== 'undefined' ? TITO_WX : null; if (!w) try { var o = JSON.parse(localStorage.getItem(LSG + 'wx') || 'null'); if (o && Date.now() - o.at < 3 * 36e5) w = o.w; } catch (e) {} if (!w) return false; var k = eve ? (w.ek || w.k) : w.k; return k === 'rain' || k === 'snow'; }
function ogWeekday() { var d = new Date(window.LX_NOW || Date.now()).getDay(); return d >= 1 && d <= 4; } // lun–gio; il venerdì sera conta già come weekend
function ogCtx(o, eve) { // si riordinano solo le cose da fare: i posti per mangiare restano dove li ha messi il limite (1 ogni 3)
  var N = o.filter(function (v) { return !ogFood(v); }), F = o.filter(ogFood);
  if (ogWet(eve)) { var a = N.filter(function (v) { return !ogOut(v); }); if (a.length) N = a.concat(N.filter(ogOut)); }
  if (ogWeekday()) { var b = N.filter(function (v) { return !OG_LONG.test(ogTxt(v)); }); if (b.length) N = b.concat(N.filter(function (v) { return OG_LONG.test(ogTxt(v)); })); }
  var fi = 0, ni = 0; return o.map(function (v) { return ogFood(v) ? F[fi++] : N[ni++]; });
}
// ↩️ v353 · «Annulla» per 4 secondi dopo «Proponi altro»: la scheda torna dov'era
function ogUndo(f) {
  var o = $('bkT'); if (o) o.remove();
  o = el('div', 'bkt ogun'); o.id = 'bkT'; o.setAttribute('role', 'status');
  o.appendChild(el('span', null, LXT('Scartata')));
  var b = el('button', null, '↩️ ' + annullaT()); b.type = 'button'; o.appendChild(b); document.body.appendChild(o);
  var t = setTimeout(function () { if (o.isConnected) o.remove(); }, 4000);
  b.onclick = function () { clearTimeout(t); o.remove(); try { f(); } catch (e) {} ogSoon(); track('oggi-annulla'); };
}
// 🎯 v349 · le scelte di ognuno (solo sul suo telefono): «Non mostrarmelo più», «Meno di questo tipo», niente alcol, niente spettacoli audaci
function ogTaste() { var p = get('ogpref', null) || {}; p.hide = p.hide || {}; p.less = p.less || {}; return p; }
function ogTyKey(v) { return String((v && v.pl && v.pl.t) || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
// v429: un posto dove siete stati e che è andato «così così» non si ripropone più (anche con un altro video)
function ogMese(pub) { var t = Date.parse(pub || ''); if (!t) return ''; try { return ' · ' + LXT('video di') + ' ' + new Date(t).toLocaleDateString(window.LX_LANG === 'en' ? 'en-GB' : window.LX_LANG === 'es' ? 'es-ES' : 'it-IT', { month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
// v429: il permesso per gli avvisi si chiede dopo il primo Sì, con il motivo vero (le idee del venerdì), una volta sola
function ogAvvisiDopoSi() { try { if (navigator.webdriver || typeof pushOK !== 'function' || !pushOK() || !srvOn() || Notification.permission !== 'default' || get('pushAsked', 0)) return; put('pushAsked', 1); track('avvisi-dopo-si'); setTimeout(function () { ask('🔔 ' + LXT('Ogni venerdì 3 idee per il weekend?'), LXT('Una notifica discreta, una volta a settimana. Mai chi sei, né cosa hai scelto.'), LXT('Sì, avvisami')).then(function (y) { if (y) pushAsk(); }); }, 1400); } catch (e) {} }
function ogNk(n) { return String(n || '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]/g, ''); }
function ogBlocked(v, p) { p = p || ogTaste(); if (p.hide[v.id]) return true; if (v.pl && v.pl.n) { var no = p.no || (p.no = get('oNo', {})); if (no[ogNk(v.pl.n)]) return true; } if (p.noal && v.al) return true; if (p.noau && v.au) return true; var k = ogTyKey(v); return !!(k && (p.less[k] || 0) >= 2); }
function ogPrefOpen() {
  var p = ogTaste(), nh = Object.keys(p.hide).length + Object.keys(p.less).length, on = function (b) { return b ? '✓ ' : '○ '; };
  sheet('🎯 ' + LXT('Le tue proposte'), LXT('Valgono solo sul tuo telefono. Nessuno vede cosa togli.'), [
    { t: on(!p.noal) + '🍷 ' + LXT('Posti dove si va soprattutto per bere'), f: function () { var q = ogTaste(); q.noal = !q.noal; put('ogpref', q); track('pref-alcol-' + (q.noal ? 'no' : 'si')); ogSoon(); ogPrefOpen(); } },
    { t: on(!p.noau) + '🎭 ' + LXT('Comicità e spettacoli per adulti'), f: function () { var q = ogTaste(); q.noau = !q.noau; put('ogpref', q); track('pref-audace-' + (q.noau ? 'no' : 'si')); ogSoon(); ogPrefOpen(); } }
  ].concat(nh ? [{ t: '↩️ ' + LXT('Rimetti quello che hai tolto') + ' (' + nh + ')', f: function () { var q = ogTaste(); q.hide = {}; q.less = {}; put('ogpref', q); try { bkToast('↩️ ' + LXT('Rimesso tutto')); } catch (e) {} ogSoon(); } }] : []));
}
function ogMore(v) {
  var k = ogTyKey(v), nm = v.pl && v.pl.n ? v.pl.n : v.t, ty = ogTipo(v.pl);
  sheet('⋯ ' + clean(nm, 40), '', [
    { t: '🙈 ' + LXT('Non mostrarmelo più'), f: function () { var q = ogTaste(); q.hide[v.id] = Date.now(); put('ogpref', q); track('oggi-togli'); try { bkToast('🙈 ' + LXT('Non lo vedrai più')); } catch (e) {} ogSoon(); } }
  ].concat(k && ty ? [{ t: '👎 ' + LXT('Meno di questo tipo') + ' (' + ty + ')', f: function () { var q = ogTaste(); q.less[k] = (q.less[k] || 0) + 1; q.hide[v.id] = Date.now(); put('ogpref', q); track('oggi-meno-tipo');
      try { bkToast(q.less[k] >= 2 ? '👍 ' + LXT('Ok, niente più') + ' ' + ty + '. ' + LXT('Puoi cambiarlo in «Le tue proposte».') : '👍 ' + LXT('Ok, meno') + ' ' + ty); } catch (e) {} ogSoon(); } }] : [])
    .concat([{ t: '🎯 ' + LXT('Le tue proposte'), f: ogPrefOpen }]));
}
function poolSeed(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
// 🧹 v414 · le proposte di «Oggi» devono essere vere oggi:
// - Natale solo dal 1° novembre al 26 dicembre; - niente club privati (non ci entri) né video di ricette (non sono un posto);
// - un solo video per posto (il più visto), così non ritorna lo stesso posto; - «Gratis» solo se verificato: dal serbatoio arriva dall'AI, quindi lo togliamo.
var OG_XMAS = /christmas|xmas|festive|santa|north pole|winter wonderland|natale|navidad|advent|mince pie|grotto|frozen/i, OG_PRIV = /club esclusivo|club privato|private members|members'? club/i, OG_RIC = /how to make|recipe|ricett|receta|market method/i;
function ogNatale(d) { d = d || new Date(typeof window !== 'undefined' && window.LX_NOW ? window.LX_NOW : Date.now()); var m = d.getMonth(), g = d.getDate(); return m === 10 || (m === 11 && g <= 26); }
function ogPulisci(L) {
  var xm = ogNatale(), best = {};
  L = (L || []).filter(function (v) {
    if (!v || !v.pl) return false;
    var tx = (v.t || '') + ' ' + (v.pl.n || '');
    if (!xm && OG_XMAS.test(tx)) return false;
    if (OG_PRIV.test((v.pl.t || '') + ' ' + (v.pl.te || ''))) return false;
    if (OG_RIC.test(v.t || '')) return false;
    return true;
  });
  L.forEach(function (v) { var k = String(v.pl.n || '').toLowerCase().replace(/[^a-z0-9]/g, ''); if (!k) return; if (!best[k] || (+v.vw || 0) > (+best[k].vw || 0) || (v.u && !best[k].u)) best[k] = v; });
  return L.filter(function (v) { var k = String(v.pl.n || '').toLowerCase().replace(/[^a-z0-9]/g, ''); return !k || best[k] === v; }).map(function (v) {
    if (!/^gratis$/i.test(v.pl.p || '') || v.pl.fee === 'no') return v;
    var w = Object.assign({}, v); w.pl = Object.assign({}, v.pl, { p: '' }); return w; });
}
var OG_SOLO_SI = /\bpub\b|sport|bowling|freccette|darts|ping ?pong|arcade|giochi|games|karaoke|comedy|cinema|museo|museum|galleria|gallery|mercato|market|caff|coffee|minigolf|crazy golf|shuffle/i, OG_SOLO_NO = /romantic|romantico|date night|per coppie|couples?\b|\bspa\b/i;
function poolPick(items, eve, city) {
  var a = items.filter(function (v) { return v && v.id && v.pl && v.pl.n && (!eve || ogFood(v) || ogNight(v)); }); // v340: la sera anche cose da fare al chiuso (teatro, comedy, cinema…), non parchi o mercati
  var nm = (typeof names !== 'undefined' ? names : []).slice().sort().join('|'), rnd = poolSeed(nm + '#' + tkDay() + '#' + city + '#' + (eve ? 'e' : 'd'));
  var so = typeof ogIoSolo === 'function' && ogIoSolo(); // v424: da soli prima pub con lo sport, posti dove giocare, comedy, mostre, mercati; le cose romantiche in fondo
  a = a.map(function (v) { var tx = (v.pl.t || '') + ' ' + (v.pl.n || '') + ' ' + (v.t || ''); return { v: v, r: rnd() - 0.15 * Math.log10(1 + (+v.vw || 0)) / 6 - (v.u ? 1 : 0) + (v.fp && v.fp < 3 ? 1 : 0) + (so ? (OG_SOLO_NO.test(tx) ? 0.6 : OG_SOLO_SI.test(tx) ? -0.4 : 0) : 0) }; }) /* v403: chi non ha una foto che fa vedere il posto va in fondo */ /* v346: i Reel scelti a mano dallo sviluppatore vengono prima */.sort(function (x, y) { return x.r - y.r; }).map(function (x) { return x.v; }); // un po' di peso ai più visti, ma ogni giorno cambia
  var st = ogBal(a, eve, true); return ogAuAl(st.length >= 10 ? st : ogBal(a, eve)); // giri da 10 bilanciati; se le cose da fare non bastano nemmeno per il primo giro, si riempie
}
function poolLoad(eve, cb, fallback, forza) {
  var city = forza ? 'Londra' : cityGet() || '';
  if (!isLon(city) || (navigator.webdriver && !window.LX_POOL)) { fallback(); return; } // per ora il serbatoio c'è solo per Londra
  var key = LSG + 'pool', c = null, today = tkDay(), use = function (x) {
    x = Object.assign({}, x, { items: ogPulisci(x.items || []) }); // v414: niente Natale fuori stagione, niente club privati o ricette, un video per posto, «Gratis» solo se verificato
    mapMem(x.items); var it = poolPick(x.items || [], eve, city); // ogni giro (e il pomeriggio) prende i 10 dopo: niente ripetizioni nella giornata
    if (it.length < 10) { fallback(); return; }
    // v343: un ciclo di N giri + «le avete viste tutte»; da lì «Ricominciate» riparte dal primo (non si resta bloccati, anche se arrivano video nuovi)
    var nr = Math.max(1, Math.floor(it.length / 10) + (it.length % 10 >= 3 ? 1 : 0)), ix = ((eve ? 0 : ogSlot()) + ogGiro()) % (nr + 1), rest = it.slice(ix * 10);
    if (ix === nr) { cb({ pool: 1, fine: 1, city: city }); return; } // finite: lo diciamo, senza riproporre le stesse di nascosto
    cb({ d: today, city: city, k: eve ? 'cibo' : 'esperienza', items: rest.slice(0, 10), res: rest.slice(10, 24), full: (x.items || []).filter(function (v) { return v && v.id && v.pl && v.pl.n && ogFood(v); }), pool: 1 }); }; // full: tutti i posti per mangiare del serbatoio (per la cucina detta a Tito)
  try { c = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
  if (c && c.d === today && c.s === ogSlot() && Date.now() - (+c.t || 0) < 30 * 6e4 && c.city === city && c.items) { use(c); return; } // v343: si richiede ogni mezz'ora (e a ogni giro della giornata): entrano i video controllati nel frattempo
  mbCall({ a: 'pool', city: 'london' }, 9000).then(function (x) {
    if (!x || !x.items || !x.items.length) { fallback(); return; }
    var v = { d: today, s: ogSlot(), t: Date.now(), city: city, items: x.items }; try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} use(v);
  }).catch(function () { fallback(); });
}
function oggiDeck() {
  var S = ogS(), sk = get('oskip', {}), isk = get('iskip', {}), mine = me.name, now = Date.now(), byTs = function (a, b) { return (+b.ts || 0) - (+a.ts || 0); };
  var turn = ideas.filter(function (i) { return !i.d && !i.v[mine] && !isk[i.id] && !S.gone[i.id] && Object.keys(i.v || {}).length && !isMatch(i) && now - (+i.ts || 0) < 21 * 864e5; }).sort(byTs).slice(0, 6);
  var reels = (feed || []).filter(function (r) { return r.n !== mine && !isMuted(r.n) && ogPlanable(r) && now - (+r.ts || 0) < 7 * 864e5 && !sk['r:' + r.id] && !S.gone['r:' + r.id] && !ideas.some(function (i) { return i.r === r.id; }); }).sort(byTs).slice(0, 5);
  // 📋 v369 · un mazzo solo: anche i Reel che hai incollato tu (ultimi 30 giorni) entrano qui, prima delle proposte di Reelta.
  // Con un Sì diventano una proposta per l'altra persona: la libreria smette di essere un archivio a parte.
  var mineR = (feed || []).filter(function (r) { return r.n === mine && ogPlanable(r) && now - (+r.ts || 0) < 30 * 864e5 && !sk['r:' + r.id] && !S.gone['r:' + r.id] && !ideas.some(function (i) { return i.r === r.id; }); }).sort(byTs).slice(0, 4);
  var props = [];
  var PF = ogTaste();
  if (S.data) S.data.all.forEach(function (v) {
    if (ogBlocked(v, PF)) return; // v349: tolto da te (o il suo tipo, o alcol / audace se li hai esclusi)
    var id = ogId(v, S.data.eve), ex = findIdea(id);
    if (sk[id] || isk[id] || S.gone[id] || (ex && Object.keys(ex.v || {}).length) || (ex && ex.d)) return; // votata (da me o dall'altra persona) → sta in «Tocca a te» o «In attesa»
    props.push(v);
  });
  var wait = ogDuo() ? ideas.filter(function (i) { return !i.d && i.v[mine] && !isk[i.id] && !isMatch(i) && now - (+i.ts || 0) < 21 * 864e5; }).sort(byTs).slice(0, 8) : [];
  // v334: 10 proposte alternate tra Zuli (le sicure: posti veri, molto visti) e Tito (le pazze: idee insolite), Zuli per prima
  // Zuli (sicure) e Tito (pazze) alternati, ma dentro i posti che il limite del cibo lascia: prima si decide dove va il cibo, poi chi
  var tw = function (L) { var slots = ogBal(L, S.data && S.data.eve).map(ogFood), F = L.filter(ogFood), N = L.filter(function (v) { return !ogFood(v); });
    var AU = L.filter(function (v) { return v.au; }), LL = L.filter(function (v) { return !v.au; }); slots = ogBal(LL, S.data && S.data.eve).map(ogFood); F = LL.filter(ogFood); F = F.filter(cm).concat(F.filter(function (v) { return !cm(v); })); N = LL.filter(function (v) { return !ogFood(v); });
    var o = slots.map(function (f, k) { var Q = f ? F : N, wantW = k % 2 === 1, pick = Q.filter(function (v) { return !!ideaWild(v.t, v.wd) === wantW; })[0] || Q[0]; Q.splice(Q.indexOf(pick), 1); return pick; });
    if (o[0] && o[0].al) { for (var q = 1; q < o.length; q++) if (!o[q].al) { var t = o[0]; o[0] = o[q]; o[q] = t; break; } } // v349: mai per primo un posto dove si va per bere
    var lessK = function (v) { var k = ogTyKey(v); return k && (PF.less[k] || 0) === 1; };
    o = ogCtx(o, S.data && S.data.eve); // v353: con la pioggia le cose all'aperto in fondo; nei giorni feriali le gite lunghe in fondo
    o = o.filter(function (v) { return !lessK(v); }).concat(o.filter(lessK)); // v349: «meno di questo tipo» una volta → in fondo (v362: dopo meteo e giorno, così resta davvero in fondo)
    return o.concat(AU.slice(0, 1)); }; // v349: al massimo un contenuto audace, sempre per ultimo
  // v340: prima le 10 del giro, poi la riserva (per «Proponi altro»): così un giro nuovo non ripesca quelle appena viste
  // 🍝 v352 · la cucina detta a Tito nelle ultime 12 ore: tra i posti per mangiare escono prima quelli di quella cucina (sempre nel limite del cibo)
  var ck = (function () { var c = get('ogcuc', null); return c && Date.now() - (+c.t || 0) < 12 * 36e5 && typeof TALK_CUC_RX !== 'undefined' && TALK_CUC_RX[c.k] ? c.k : ''; })();
  var cm = function (v) { return !!ck && ogFood(v) && TALK_CUC_RX[ck].test(((v.pl && v.pl.t) || '') + ' ' + ((v.pl && v.pl.n) || '') + ' ' + (v.t || '')); };
  var nIt = S.data && S.data.pool ? S.data.nIt : 1e9, ids = S.data ? S.data.all.map(function (v) { return v.id; }) : [];
  var head = props.filter(function (v) { return ids.indexOf(v.id) < nIt; }), tail = props.filter(function (v) { return ids.indexOf(v.id) >= nIt; });
  // v358 · se nella riserva del giro non c'è la cucina detta a Tito, la si prende dal resto del serbatoio (es. «italiano» → pizzerie)
  if (ck && S.data && S.data.full && !tail.some(cm)) { var have = {}; S.data.all.forEach(function (v) { have[v.id] = 1; }); S.data.full.forEach(function (v) { var id = ogId(v, S.data.eve); if (!have[v.id] && cm(v) && !ogBlocked(v, PF) && !sk[id] && !isk[id] && !S.gone[id] && tail.length < 40) { have[v.id] = 1; tail.push(v); } }); }
  if (ck) { var hf = head.filter(function (v) { return ogFood(v) && !cm(v); }), tm = tail.filter(cm); while (hf.length && tm.length) { var a0 = hf.pop(), b0 = tm.shift(); head[head.indexOf(a0)] = b0; tail[tail.indexOf(b0)] = a0; } }
  return { turn: turn, reels: reels, mine: mineR, props: tw(head).concat(tw(tail)).slice(0, 10), wait: wait };
}
// la copertina della scheda: la foto vera se c'è, altrimenti il fondo Reelta con il tipo e chi lo propone
function ogCover(img, emo, who, fb) {
  var c = el('span', 'ogimg');
  if (img) { var im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer'; // v367: le copertine fuori dallo schermo si caricano solo quando ci arrivi
    // v349: copertina in alta definizione (maxres); se YouTube non ce l'ha (dà un'immagine grigia di 120 px o un errore) si torna a quella normale
    // v399: prima il fotogramma verticale grande (oar2), che riempie il riquadro: la copertina larga degli Shorts ha due fasce scure ai lati
    var FB = [].concat(fb || []), poi = function () { if (!FB.length) return false; im.src = FB.shift(); return true; };
    im.onerror = function () { if (poi()) return; im.remove(); c.classList.add('noimg'); }; im.onload = function () { if (im.naturalWidth && im.naturalWidth < 200) poi(); }; im.src = img; c.appendChild(im); }
  else c.classList.add('noimg');
  c.appendChild(el('span', 'ogemo', emo || '🎟️')); if (who) { var a = el('span', 'ogwho'); a.appendChild(avatar(who)); c.appendChild(a); }
  return c;
}
var OG_PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
function ogCard(o) {
  // 📋 v368 · prima le informazioni (nome, zona, prezzo), poi la copertina con «▶ Guarda il video»: il video è la prova, non il protagonista
  var C = el('article', 'ogc info1 ' + (o.cls || '') + (o.write && ogDuo() ? ' hasw' : '')); C.dataset.k = o.key; C.__o = o;
  if (mzOn() && /^[pir]:/.test(o.key)) return C; // v403: nel mazzo serve solo il contenuto
  var cv = el('button', 'ogcv'); cv.type = 'button'; cv.setAttribute('aria-label', LXT('Guarda') + ': ' + o.title);
  cv.appendChild(ogCover(o.img, o.emo, o.who, o.imgFb));
  if (o.badge) { var bg = el('span', 'ogb', o.badge); // v344: sul bollino la faccina vera di Zuli (sicure) o di Tito (pazze), non l'emoji
    var who2 = /\bsafe\b/.test(o.cls || '') ? 'tity' : /\bwild\b/.test(o.cls || '') ? 'tito' : '';
    if (who2 && titoOn()) { try { bg.textContent = o.badge.replace(/^\S+\s/, ''); bg.insertBefore(who2 === 'tity' ? titySvg('ogbf') : titoSvg('ogbf'), bg.firstChild); bg.classList.add('hasf'); } catch (e) {} }
    cv.appendChild(bg); }
  var pl = el('span', 'ogpl'); pl.innerHTML = OG_PLAY; pl.appendChild(el('span', 'ogplt', LXT('Guarda il video'))); cv.appendChild(pl);
  if (o.views) cv.appendChild(el('span', 'ogvw', '👁 ' + o.views));
  cv.onclick = o.play; C.appendChild(cv);
  if (o.write && ogDuo()) { var wr = el('button', 'ogwr', '💬'); wr.type = 'button'; wr.setAttribute('aria-label', ogWriteLbl(o.who)); wr.onclick = function (e) { e.stopPropagation(); ogWrite(o.write); track('oggi-scrivi'); }; C.appendChild(wr); }
  var B = el('div', 'ogcb'); if (o.more) { var md = el('button', 'ogdots', '⋯'); md.type = 'button'; md.setAttribute('aria-label', LXT('Altre scelte')); md.onclick = function (e) { e.stopPropagation(); o.more(); }; B.appendChild(md); } B.appendChild(el('b', 'ogt', o.title)); if (o.where) B.appendChild(el('span', 'ogwh', o.where)); if (o.meta) B.appendChild(el('small', 'ogm', o.meta)); if (o.sig) B.appendChild(o.sig); C.appendChild(B);
  var A = el('div', 'ogca' + (o.later ? ' og3' : '')), si = el('button', 'ogsi', '👍 ' + LXT('Sì')), al = el('button', 'ogal', LXT(o.noT || 'Proponi altro'));
  si.type = al.type = 'button';
  // la scheda vola via (a destra il sì, a sinistra l'altro), poi lo spazio si chiude piano: niente salti
  var go = function (k, f) { if (C.classList.contains('bye')) return; C.style.height = C.offsetHeight + 'px'; C.classList.add('bye', k); try { navigator.vibrate && navigator.vibrate(k === 'yes' ? 14 : 6); } catch (e) {}
    setTimeout(function () { C.classList.add('shut'); }, RMO ? 0 : 300); setTimeout(function () { f(); ogSoon(); if (k === 'no' && o.undo) ogUndo(o.undo); }, RMO ? 0 : 540); };
  si.onclick = function () { if (o.limit && ogFull()) { ogFullMsg(); return; } go('yes', o.yes); };
  al.onclick = function () { go('no', o.no); };
  A.appendChild(si);
  if (o.save) { var sv = el('button', 'ogsave', '🤍 ' + LXT('Per dopo')); sv.type = 'button'; sv.onclick = function () { ogSaveLater(o.save); go('no', o.no); }; /* esce dal mazzo come «Proponi altro», ma resta salvata */ B.appendChild(sv); }
  if (o.later) { var lt = el('button', 'ogld', '📅 ' + LXT('Altro giorno')); lt.type = 'button'; lt.onclick = function () { if (C.classList.contains('bye')) return; o.later(function () { go('yes', function () {}); }); }; A.appendChild(lt); }
  A.appendChild(al); C.appendChild(A);
  return C;
}
// 💬 i messaggi nascono da una cosa precisa: la chat si apre con il nome della proposta già scritto
// v376 · la chat aperta da un piano mostra in alto la scheda di quel piano: si parla di quello, non di «ciao»
var CHAT_PLAN = null;
function chatPlanBar() {
  if (!CHAT_PLAN || Date.now() - CHAT_PLAN.at > 3 * 36e5) return null;
  var i = ideas.filter(function (x) { return x.id === CHAT_PLAN.id; })[0]; if (!i) return null;
  var B = el('div', 'chplan'); B.appendChild(el('span', 'ogpe', (KINDS[i.k] || '🎟️').split(' ')[0]));
  var tx = el('div'); tx.appendChild(el('small', null, LXT('Parliamo di questo piano'))); tx.appendChild(el('b', null, i.p));
  tx.appendChild(el('small', 'chpd', i.w ? '📅 ' + fmtDay(i.w) : (isMatch(i) ? '💞 ' + LXT('manca il giorno') : '⏳ ' + LXT('in attesa di risposta')))); B.appendChild(tx);
  var x = el('button', 'chpx', '×'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = function () { CHAT_PLAN = null; B.remove(); }; B.appendChild(x);
  return B;
}
function ogWrite(t) { var pi = ideas.filter(function (x) { return x.p === t; }).pop(); CHAT_PLAN = pi ? { id: pi.id, at: Date.now() } : null; track('chat-da-piano'); showPane('chat'); try { renderChat(); } catch (e) {} setTimeout(function () { var c = $('cin'); if (!c) return; c.value = '📍 ' + clean(t, 60) + ': '; try { c.focus(); c.setSelectionRange(c.value.length, c.value.length); } catch (e) {} }, 120); }
function ogView(list, i) { IV.list = list; ideaView(i); }
// v396 · che tipo di posto è, nella lingua di chi guarda («Ristorante palestinese» → «Palestinian restaurant»). Se la traduzione manca non si scrive niente: meglio di una parola italiana nell'app inglese
var OG_TY_OK = /^(rooftop|(cocktail|wine|sushi|ramen|tapas) bar|pizzeria|trattoria|osteria|(gastro)?pub|comedy club|bbq|bistro|brasserie|sushi|ramen|brunch|bar|zoo|escape room|karaoke|fish and chips|food market)$/i;
function ogTipo(pl) { var t = (pl && pl.t) || ''; if (!t || !window.LX_LANG || window.LX_LANG === 'it') return t; var x = LXT(t); return x !== t ? x : pl.te || (OG_TY_OK.test(t) ? t : ''); }
function ogLV(v, city) { var u = ogVu(v), p = v.pl && v.pl.n; return { k: 'yt-' + v.id, it: { s: 'yt-' + v.id, e: '▶', t: p ? v.pl.n : v.t, d: p ? '📍 ' + [v.pl.a, ogTipo(v.pl)].filter(Boolean).join(' · ') : v.ch, pr: p ? v.pl.p || '' : '', l: p ? gmaps([v.pl.n, v.pl.a, city].filter(Boolean).join(' ')) : u, b: p ? 'Mappa' : (v.u ? 'Apri' : 'YouTube') }, st: { u: u } }; }
// 💌 v366 · dopo il Sì una conferma che non si perde (Marianna: «ho toccato ok e non sapevo se era successo»):
// a chi è andata, cosa succede adesso (riceve un avviso e risponde Sì, Un altro giorno o No) e dove la ritrovi.
function ogSaid(duo, t) { if (!duo) { if (!ogOthers().length && !get('demoDone', 0)) { ogDemo(t); return; } try { bkToast('✓ ' + LXT('Nei Piani')); } catch (e) {} return; } ogSent(t); }
// 📊 v376 · la soglia del 40%: quanti di chi entra con un invito arrivano al primo «sì» insieme (solo conteggi anonimi)
function ogGuestSeen() { try { if (me && me.name && me.role && me.role !== 'host' && !get('p2in', 0)) { put('p2in', 1); track('invitato-entrato'); } } catch (e) {} }
// 🎮 v375 · la prova con Tito, per chi è ancora da solo: al primo Sì Tito «gioca» con te e vedi la festa vera, dichiarata PROVA, mai finta.
// Così si capisce Reelta in 30 secondi; poi l'invito. Una volta sola.
function ogDemo(t) {
  put('demoDone', 1); track('prova-tito');
  // v401: niente coriandoli e niente «Siete d'accordo»: ha detto sì solo una persona. Si dice cosa manca
  var M = $('demoM'); if (M) M.remove(); M = el('div', 'mod open demom'); M.id = 'demoM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card democ'); M.appendChild(C); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  if (titoOn()) C.appendChild(titoSvg('tmini'));
  C.appendChild(el('h2', null, '👍 ' + LXT('Il tuo Sì c’è')));
  C.appendChild(el('p', 'ogst1', '«' + clean(t || '', 60) + '»'));
  C.appendChild(el('p', null, LXT('Ora manca solo la tua persona. Invitala: vede questa proposta e, se dice Sì anche lei, è deciso, con mappa e giorno.')));
  var D = el('div', 'duo'); D.style.marginTop = '14px';
  var inv = el('button', 'btn go', '💌 ' + LXT('Invita la tua persona')); inv.type = 'button'; inv.onclick = function () { M.remove(); track('prova-tito-invita'); invite(); };
  var later = el('button', 'btn-o', LXT('Più tardi')); later.type = 'button'; later.onclick = function () { M.remove(); try { bkToast('✓ ' + LXT('Nei Piani')); } catch (e) {} };
  D.appendChild(later); D.appendChild(inv); C.appendChild(D); document.body.appendChild(M);
}
function ogSent(t) {
  var old = $('ogSentM'); if (old) old.remove();
  var o = ogOthers(), who = o.length === 1 ? o[0] : LXT('il cerchio');
  var M = el('div', 'mod open ogsentm'); M.id = 'ogSentM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card ogsent'); M.appendChild(C);
  C.appendChild(el('div', 'ogse', '💌'));
  C.appendChild(el('h2', null, o.length === 1 ? ogAd('Mandato a', who) : LXT('Mandato a') + ' ' + who));
  if (t) C.appendChild(el('p', 'ogst1', '«' + clean(t, 60) + '»'));
  C.appendChild(el('p', null, who + ' ' + LXT('riceve un avviso e può rispondere Sì, Un altro giorno o No. Appena risponde, te lo dico io.')));
  C.appendChild(el('small', 'hint', '⏳ ' + LXT('Intanto la trovi in alto, in «In attesa».')));
  var D = el('div', 'duo'); D.style.marginTop = '14px';
  var w = el('button', 'btn-o', LXT('Vedi in attesa')); w.type = 'button'; w.onclick = function () { M.remove(); var h = [].slice.call(document.querySelectorAll('#ogL .ogsec')).filter(function (x) { return x.textContent === LXT('In attesa'); })[0]; if (h) h.scrollIntoView({ behavior: RMO ? 'auto' : 'smooth', block: 'start' }); };
  var k = el('button', 'btn go', LXT('Ok')); k.type = 'button'; k.onclick = function () { M.remove(); };
  D.appendChild(w); D.appendChild(k); C.appendChild(D);
  M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  document.body.appendChild(M); try { k.focus(); } catch (e) {}
}
// 📅 «Un altro giorno»: dici sì, ma con il giorno che va bene a te. Prima il giorno, poi il sì (così la festa lo mostra già).
function ogLater(i, then) { pickDay(i, function (v) { ideaAct({ t: 'idea', a: 'when', id: i.id, w: v }); then(); ideaAct({ t: 'idea', a: 'vote', id: i.id, on: true }); track('oggi-altro-giorno'); }); }
function ogIdeaCard(i, why) {
  var y = ogYt(i.o), r = i.r && find(i.r), who = i.n !== me.name ? i.n : Object.keys(i.v || {}).filter(function (n) { return n !== me.name; })[0];
  var img = y ? 'https://i.ytimg.com/vi/' + y + '/hqdefault.jpg' : r ? posterImg(r) : '';
  return ogCard({ key: 'i:' + i.id, cls: 'turn', title: i.p, write: i.p, who: who, emo: (KINDS[i.k] || '🎟️').split(' ')[0], img: img,
    badge: (i.nz && Date.now() - i.nz < 864e5 ? '🔔 ' + (who || '') + ' ' + LXT('ti aspetta') : '💞 ' + (who || '') + ' ' + LXT('ha detto sì')), meta: LXT('E tu?') + ' · ' + ogAgo(i.ts),
    play: function () { if (y) ogView([{ k: 'yt-' + y, it: { s: 'yt-' + y, e: '▶', t: i.p, d: '', l: gmaps(i.p + ' ' + (cityGet() || '')), b: 'Mappa' }, st: { u: 'https://www.youtube.com/shorts/' + y } }], 0); else if (r) openSeqAt(r.id); else if (/^https:/.test(i.o)) window.open(i.o, '_blank', 'noopener'); },
    yes: function () { ideaAct({ t: 'idea', a: 'vote', id: i.id, on: true }); track('oggi-si-turno'); },
    later: function (then) { ogLater(i, then); },
    noT: 'No, grazie',
    no: function () { var k = get('iskip', {}); k[i.id] = Date.now(); put('iskip', k); ideaAct({ t: 'idea', a: 'nope', id: i.id }); try { bkToast('✓ ' + (who ? ogAd('Risposta mandata a', who) : LXT('Risposta mandata'))); } catch (e) {} track('oggi-no-turno'); },
    undo: function () { var k = get('iskip', {}); delete k[i.id]; put('iskip', k); ideaAct({ t: 'idea', a: 'unnope', id: i.id }); }
  });
}
// 🎭 nel mazzo entrano solo i Reel da cui può nascere un'uscita o un acquisto: quelli che fanno ridere, calcio, allenamento, AI e lavoro restano nella Libreria
var OG_NOPLAN = { ridere: 1, calcio: 1, sport: 1, ai: 1, lavoro: 1 };
function ogPlanable(r) {
  if (r.g === '😂 Fa ridere' || r.g === '📰 Notizia') return false;
  try { var m = etiMap()[r.id]; if (m) return !OG_NOPLAN[m]; var g = etiGuess(r); if (g && OG_NOPLAN[g.id]) return false; } catch (e) {}
  return !(r.aiX && r.aiX.k === 'altro' && !r.c);
}
// 🏷️ il nome di un Reel: quello riconosciuto dall'AI se c'è già, poi la descrizione ripulita; se resta niente di vero, un nome di riserva per tipo
var OG_JUNK = /^(wow+|omg|lol|ahah+|guarda( qua| qui)?|ci andiamo\??|andiamo\??|amore|bello|bella|top|dai|vero|questo|questa|look|this|check this out|so good|yes|si+|no|reel|video|link|bio)$/i;
var OG_STOP = { il: 1, lo: 1, la: 1, le: 1, gli: 1, un: 1, una: 1, uno: 1, di: 1, da: 1, in: 1, con: 1, per: 1, che: 1, ci: 1, the: 1, and: 1, for: 1, this: 1, with: 1, you: 1, your: 1, questo: 1, questa: 1, qui: 1, qua: 1, guarda: 1, andiamo: 1, wow: 1, omg: 1, amore: 1, link: 1, bio: 1 };
function ogPlat(u) { u = String(u || ''); return /instagram\./.test(u) ? 'Instagram' : /tiktok\./.test(u) ? 'TikTok' : /youtu/.test(u) ? 'YouTube' : /facebook\.|fb\.watch/.test(u) ? 'Facebook' : ''; }
function ogReelName(r) {
  var a = r.aiX; if (a && a.k !== 'altro' && clean(a.p || '', 60).length >= 3) return clean(a.p, 60);
  var t = String(r.c || '').replace(/https?:\/\/\S+/g, ' ').replace(/[#@]\S+/g, ' ').replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, ' ')
    .replace(/\b(link in bio|link nella bio|seguimi|follow( me| for more)?|salva(lo)? per dopo|save (this|for later)|tagga( chi)?[^.!?\n]*|condividi[^.!?\n]*|like (and|&) (share|follow))\b/gi, ' ');
  t = (t.split(/[\n.!?|]/).map(function (x) { return x.replace(/\s+/g, ' ').replace(/^[\s\-–—:,;'"«»]+|[\s\-–—:,;'"«»]+$/g, ''); }).filter(Boolean)[0] || '');
  var words = t.split(' ').filter(function (w) { var x = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); return x.length >= 3 && !OG_STOP[x]; });
  if (t && !OG_JUNK.test(t) && words.length >= 2) { if (t.length > 50) { t = t.slice(0, 50); t = t.slice(0, Math.max(t.lastIndexOf(' '), 30)) + '…'; } return t.charAt(0).toUpperCase() + t.slice(1); }
  var k = (a && KINDS[a.k] && a.k !== 'altro' ? a.k : '') || guessKind(r.c) || '', KN = { viaggio: 'Un posto', cibo: 'Un’idea per mangiare', esperienza: 'Una cosa da fare', compra: 'Una cosa da comprare', ricetta: 'Una ricetta' };
  var pl = ogPlat(r.u) || 'Reel', L = window.LX_LANG; if (KN[k]) return LXT(KN[k]) + ' · ' + pl;
  var w = pl === 'TikTok' ? pl : pl === 'YouTube' || pl === 'Facebook' ? (L === 'en' ? 'video' : L === 'es' ? 'vídeo' : 'video') : 'Reel'; // «Il Reel di Marianna», «Il TikTok di Marianna», «Il video di Marianna»
  return L === 'en' ? r.n + '’s ' + w : L === 'es' ? 'El ' + w + ' de ' + r.n : 'Il ' + w + ' di ' + r.n;
}
function ogReelCard(r) {
  var title = ogReelName(r), k = (r.aiX && KINDS[r.aiX.k] && r.aiX.k !== 'altro' ? r.aiX.k : '') || guessKind(r.c) || 'esperienza', my = r.n === me.name;
  var show = my && title === ogReelName({ c: '', u: r.u, n: r.n }) && !r.aiX ? LXT('Il tuo Reel') + ' · ' + (ogPlat(r.u) || 'Reel') : title; // v369: sul tuo telefono «Il tuo Reel», all'altra persona arriva «Il Reel di …»
  return ogCard({ limit: 1, key: 'r:' + r.id, cls: 'reel' + (my ? ' mine' : ''), title: show, write: my ? '' : title, who: my ? '' : r.n, emo: (KINDS[k] || '🎟️').split(' ')[0], img: posterImg(r),
    badge: my ? '📋 ' + LXT('L’hai incollato tu') : '📩 ' + LXT('Da') + ' ' + r.n, meta: (my ? LXT(ogDuo() ? 'Lo proponi?' : 'Lo mettiamo nei piani?') : LXT('Vi va?')) + ' · ' + ogAgo(r.ts),
    play: function () { openSeqAt(r.id); },
    yes: function () { var v = {}; v[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: 'rl' + String(r.id).replace(/[^\w]/g, '').slice(0, 30), r: r.id, k: k, p: title, o: r.u, ts: Date.now(), v: v, q: '' } }); ogSaid(ogDuo(), title); track('oggi-si-reel'); },
    noT: my ? 'Non ora' : '',
    no: function () { var s = get('oskip', {}); s['r:' + r.id] = Date.now(); put('oskip', s); track('oggi-altro-reel'); },
    undo: function () { var s = get('oskip', {}); delete s['r:' + r.id]; put('oskip', s); }
  });
}
function ogPropCard(v, idx, list) {
  var S = ogS(), D = S.data, id = ogId(v, D.eve), name = v.pl && v.pl.n ? v.pl.n : v.t;
  return ogCard({ limit: 1, save: v, key: 'p:' + id, title: name, emo: D.eve ? '🍽️' : (KINDS[D.k] || '🎟️').split(' ')[0], img: v.u ? '' : ogFoto(v), imgFb: v.u ? '' : ogFotoFb(v), why: mzWhy(v), mappa: v.pl && v.pl.n ? gmaps([v.pl.n, v.pl.a, D.city].filter(Boolean).join(' ')) : '',
    badge: !titoOn() ? (D.eve ? '🌙 ' + LXT('Per stasera') : '🎟️ ' + LXT('Oggi')) : ideaWild(v.t, v.wd) ? '🤪 ' + LXT('Tito osa') : '📋 ' + LXT('Va sul sicuro'), cls: 'prop ' + (ideaWild(v.t, v.wd) ? 'wild' : 'safe'), views: fmtViews(v.vw),
    where: v.pl && (v.pl.a || v.pl.p || v.pl.t) ? '📍 ' + [v.pl.a || D.city || '', v.pl.t && ((window.LX_LANG || 'it') === 'it' || LXT(v.pl.t) !== v.pl.t) ? LXT(v.pl.t) : '', v.pl.p ? (/^gratis$/i.test(v.pl.p) ? LXT('Gratis') : v.pl.p) + (/[£€$\d]/.test(v.pl.p) ? ' · ' + LXT('indicativo') : '') : ''].filter(Boolean).join(' · ') : '', // v368: zona e prezzo solo se li abbiamo davvero, mai inventati
    meta: v.ch ? (String(v.ch).charAt(0) === '@' ? v.ch : '▶ ' + v.ch) + ogMese(v.pub) : '', // v334: anche chi l'ha girato · v429: e quando (niente delusioni con video vecchi) sig: ideaSig(ideaWild(v.t, v.wd)),
    play: function () { ogView(list.map(function (x) { return ogLV(x, D.city); }), idx); track('oggi-guarda'); },
    more: function () { ogMore(v); },
    yes: function () { var vv = {}; vv[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: id, r: '', k: D.k, p: clean(name, 60), o: ogVu(v), ts: Date.now(), v: vv, q: '' } }); if (ogIoSolo()) ogPerMe(name); else if (vdSolo()) { vdMetti(id, v); try { vdHome(); } catch (e) {} } else ogSaid(ogDuo(), name); track('oggi-si'); ogAvvisiDopoSi(); },
    no: function () { var s = get('oskip', {}); s[id] = Date.now(); put('oskip', s); track('oggi-altro'); },
    undo: function () { var s = get('oskip', {}); delete s[id]; put('oskip', s); }
  });
}
// ⏳ «In attesa»: una scheda vera, come le altre. Chi deve ancora rispondere, con un segno vivo (avatar che pulsa + puntini che scrivono).
// 🔔 Ricordaglielo: una notifica gentile (al massimo una ogni 12 ore per proposta). «Ritira il sì» la rimette tra le proposte.
function ogWaitCard(i) {
  var miss = ogOthers().filter(function (n) { return !i.v[n]; }), who = miss[0] || LXT('l’altra persona'), y = ogYt(i.o), r = i.r && find(i.r);
  var nope = miss.length && miss.every(function (n) { return i.no && i.no[n]; });
  var C = el('article', 'ogc wait' + (nope ? ' nope' : '')); C.dataset.k = 'w:' + i.id;
  var cv = el('button', 'ogcv'); cv.type = 'button'; cv.setAttribute('aria-label', LXT('Guarda') + ': ' + i.p);
  cv.appendChild(ogCover(y ? 'https://i.ytimg.com/vi/' + y + '/hqdefault.jpg' : r ? posterImg(r) : '', (KINDS[i.k] || '🎟️').split(' ')[0], ''));
  cv.appendChild(el('span', 'ogb', nope ? '🙅 ' + who + ': ' + LXT('non questa volta') : '⏳ ' + LXT('Aspetti') + ' ' + who + (miss.length > 1 ? ' +' + (miss.length - 1) : '')));
  if (!nope) { var av = el('span', 'ogwa'); av.appendChild(avatar(who)); av.appendChild(el('i', 'ogdots')).innerHTML = '<i></i><i></i><i></i>'; cv.appendChild(av); }
  cv.onclick = function () { if (y) ogView([{ k: 'yt-' + y, it: { s: 'yt-' + y, e: '▶', t: i.p, d: '', l: gmaps(i.p + ' ' + (cityGet() || '')), b: 'Mappa' }, st: { u: 'https://www.youtube.com/shorts/' + y } }], 0); else if (r) openSeqAt(r.id); else showPane('ideas'); };
  C.appendChild(cv);
  var wr = el('button', 'ogwr', '💬'); wr.type = 'button'; wr.setAttribute('aria-label', ogWriteLbl(miss.length === 1 ? who : '')); wr.onclick = function () { ogWrite(i.p); track('oggi-scrivi-attesa'); }; C.appendChild(wr);
  var B = el('div', 'ogcb'); B.appendChild(el('b', 'ogt', i.p)); B.appendChild(el('small', 'ogm', nope ? LXT('Ha risposto di no. Scrivetevi o proponete un’altra cosa.') : LXT('Hai detto sì') + ' ' + ogAgo(i.ts) + ' · ' + LXT('manca solo') + ' ' + who)); C.appendChild(B);
  if (nope) { var A0 = el('div', 'ogca'), kb = el('button', 'ogrm', '💬 ' + ogWriteLbl(miss.length === 1 ? who : '')); kb.type = 'button'; kb.onclick = function () { ogWrite(i.p); track('oggi-scrivi-no'); };
    var ob = el('button', 'ogal', LXT('Ok, togli')); ob.type = 'button'; ob.onclick = function () { if (C.classList.contains('bye')) return; C.style.height = C.offsetHeight + 'px'; C.classList.add('bye', 'no'); setTimeout(function () { C.classList.add('shut'); }, RMO ? 0 : 300); setTimeout(function () { var k = get('iskip', {}); k[i.id] = Date.now(); put('iskip', k); ideaAct({ t: 'idea', a: 'vote', id: i.id, on: false }); track('oggi-no-ok'); ogSoon(); }, RMO ? 0 : 540); };
    A0.appendChild(kb); A0.appendChild(ob); C.appendChild(A0); return C; }
  var A = el('div', 'ogca'), nz = get('onudge', {}), last = +nz[i.id] || 0, can = Date.now() - last > 12 * 36e5;
  var rb = el('button', 'ogrm', can ? '🔔 ' + LXT('Ricordaglielo') : '✓ ' + LXT('Ricordato')); rb.type = 'button'; rb.disabled = !can;
  rb.onclick = function () { if (rb.disabled) return; nz[i.id] = Date.now(); put('onudge', nz); ideaAct({ t: 'idea', a: 'nudge', id: i.id }); rb.textContent = '✓ ' + LXT('Ricordato'); rb.disabled = true; try { bkToast('🔔 ' + LXT('Fatto:') + ' ' + who + ' ' + LXT('riceve un promemoria gentile')); } catch (e) {} track('oggi-ricorda'); };
  var wb = el('button', 'ogal', LXT('Ritira il sì')); wb.type = 'button';
  wb.onclick = function () { if (C.classList.contains('bye')) return; C.style.height = C.offsetHeight + 'px'; C.classList.add('bye', 'no'); setTimeout(function () { C.classList.add('shut'); }, RMO ? 0 : 300); setTimeout(function () { ideaAct({ t: 'idea', a: 'vote', id: i.id, on: false }); track('oggi-ritira'); ogSoon(); }, RMO ? 0 : 540); };
  A.appendChild(rb); A.appendChild(wb); C.appendChild(A);
  return C;
}
function ogSkel(n) { var F = document.createDocumentFragment(); for (var k = 0; k < n; k++) { var C = el('div', 'ogc ogsk'); C.appendChild(el('div', 'ogcv')); var B = el('div', 'ogcb'); B.appendChild(el('i', 'skl')); B.appendChild(el('i', 'skl s2')); C.appendChild(B); F.appendChild(C); } return F; }
// 👋 v378 · il primo ingresso: una schermata sola, tre passi, si vede una volta e poi sparisce
function ogWelcome() {
  if (get('ogwel', 0) || $('welM') || (navigator.webdriver && !window.LX_WEL)) return; /* nelle prove automatiche solo quando la chiedo */
  if (!window.LX_WEL && (ideas.length || get('ogtip', 0) || get('demoDone', 0))) { put('ogwel', 1); return; } /* chi usa già Reelta non la vede */
  put('ogwel', 1); track('benvenuto');
  var o = ogOthers(), who = o.length === 1 ? o[0] : '';
  var M = el('div', 'mod open'); M.id = 'welM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card welc'); M.appendChild(C);
  try { C.appendChild(titoSvg('tmini welt')); } catch (e) {}
  C.appendChild(el('h2', null, LXT('Benvenuti su Reelta')));
  C.appendChild(el('p', 'wels', LXT('Qui si decide insieme cosa fare, in due tocchi.')));
  var S = [['👀', LXT('Guardate le proposte'), LXT('Ogni giorno qualche idea vera, con il video del posto.')],
    ['👍', LXT('Dite Sì'), LXT('A quella che vi piace. Se non vi convince, passate alla prossima.')],
    ['💞', LXT('Sì tutti e due? È deciso'), who ? LXT('Quando anche {n} dice Sì, il piano è fatto.').replace('{n}', who) : LXT('Invita la tua persona: quando dite Sì tutti e due, il piano è fatto.')]];
  var L = el('ol', 'welst');
  S.forEach(function (x, i) { var li = el('li'); li.appendChild(el('span', 'weln', String(i + 1))); var t = el('div'); t.appendChild(el('b', null, x[0] + ' ' + x[1])); t.appendChild(el('small', null, x[2])); li.appendChild(t); L.appendChild(li); });
  C.appendChild(L);
  var b = el('button', 'btn go wide', LXT('Iniziamo')); b.type = 'button'; b.onclick = function () { M.remove(); track('benvenuto-ok'); }; C.appendChild(b);
  document.body.appendChild(M); try { b.focus(); } catch (e) {}
}
// 👍 v392 · hai già detto almeno un «Sì» (su questo telefono, per sempre)
function ogDettoSi() { if (get('ogsi1', 0)) return true; var s = !!me && ideas.some(function (i) { return i.v && i.v[me.name]; }); if (s) put('ogsi1', 1); return s; }
function oggiRender() {
  try { if (lsGet(LSG + 'primoOnb') === '1' && me) setTimeout(primoOnb, 250); } catch (e) {} // v425
  try { if (lsGet(LSG + 'primoSolo') === '1' && me && !get('ogwho', '')) { put('ogwho', 'solo'); put('ogwho1', 'solo'); lsSet(LSG + 'primoSolo', ''); try { status(); } catch (e) {} } } catch (e) {} // v422: la scelta fatta al primo ingresso
  ogGuestSeen();
  var P = $('oggi'); if (!P || !P.classList.contains('show') || !me || !me.name) return;
  var S = ogS(), duo = ogDuo(), L = $('ogL'), H = $('ogH'), X = $('ogX'), top = P.scrollTop, mz = mzOn();
  if (mz && (MZ.busy || MZ.drag || $('mzD'))) { clearTimeout(MZ.t); MZ.t = setTimeout(oggiRender, 400); return; } // v403: mentre una carta si muove (o è aperta) la pagina non si ridisegna sotto il dito
  P.classList.toggle('maz', mz);
  setTimeout(ogWelcome, 400);
  document.body.classList.toggle('calmo', !feed.length); // v401: finché non c'è nessun Reel, «Incolla» non è il pulsante più grande
  H.textContent = ''; X.textContent = '';
  // ✨ v364 · si comincia da qui: la domanda vera («Cosa facciamo stasera?»), il contesto (meteo e città), le strade, poi il mazzo di video
  var hd = el('div', 'ogh og2'), ht = el('div'); ht.appendChild(el('h2', 'ogq', ogQuestion()));
  var cx = ogCtxLine(); if (cx) { var cxe = el('button', 'ogcx', cx + ' · ' + LXT('cambia')); cxe.type = 'button'; cxe.onclick = function () { track('citta-cambia-oggi'); cityPick(function () { oggiRender(); }); }; ht.appendChild(cxe); } /* v383: la città si cambia toccandola (prima restava Milano anche a Reggio Calabria) */ hd.appendChild(ht); try { if (titoOn()) hd.appendChild(titoHelpBtn('oggi')); } catch (e) {} H.appendChild(hd);
  // v389 · la ricerca in cima, impossibile da non vedere: Reelta è uno strumento a cui chiedere, non solo 3 consigli al giorno
  var ask = el('button', 'ogask'); ask.type = 'button'; if (titoOn()) ask.appendChild(titoSvg('tmini')); else ask.appendChild(el('span', null, '🔍'));
  ask.appendChild(el('span', null, LXT('Cosa vi va? Cena, brunch, una gita… scrivilo qui'))); ask.onclick = function () { track('oggi-chiedi'); inspOpen(); setTimeout(function () { var q = $('inspQ'); if (q) q.focus(); }, 120); }; H.appendChild(ask);
  if (mz) { H.textContent = ''; mzTesta(H, ask.onclick); } // v403: intestazione corta, la ricerca è la lente
  try { var ric = ogRicordo(); if (ric) H.appendChild(ric); } catch (e) {} // v425
  // v392 · prima si decide: titolo, barra e subito la prima proposta con il suo «Sì». Tutto il resto (#ogX) sta dopo le prime 3 proposte;
  // le domande di Tito, la domanda del giorno, la serata a casa e la nota sulla privacy arrivano solo dopo il primo «Sì»
  var gia = ogDettoSi();
  // v387 · ogni pezzo per conto suo: se uno si rompe (dati non ancora pronti all'avvio) la pagina non resta vuota, e l'errore ci arriva
  var sf = function (n, f) { try { var x = f(); if (x) X.appendChild(x); } catch (e) { try { errAuto('oggi ' + n + ': ' + (e && e.message), 'oggiRender'); } catch (e2) {} } };
  sf('domanda', function () { return !LX_TOLTI.domanda && gia && typeof qdCard === 'function' ? qdCard() : null; }); // v375: la domanda del giorno
  sf('casa', function () { return gia ? ogCasaNote() : null; }); // v374: la sera dei feriali, la serata a casa per prima
  sf('decidi', function () { return isLon(cityGet() || 'Londra') && typeof ogDecBtn === 'function' ? ogDecBtn() : null; }); // v372
  sf('dopo', ogLaterNote); // v374: «Per dopo» (il sabato mattina in evidenza)
  sf('strade', ogStrade);
  sf('primo', function () { if (gia && !get('ogwho', '')) return ogFirst(); if (!get('ogtip', 0) && !(ogOthers().length && ideas.some(function (i) { return i.v && i.v[me.name]; }))) return ogTip(); /* v375: chi ha già detto sì l'ha capito */ if (gia && !get('privok', 0) && typeof privNote === 'function') return privNote(); return null; }); // v373: la privacy in breve, una volta // v398: dopo le proposte prima si decide, poi la domanda di Tito; il QR sta in «Invita»
  var F = document.createDocumentFragment(), keys = {}, n = 0; try { // v387: se il mazzo si rompe, le strade sopra restano
  var d = oggiDeck();
  var sec = function (t) { F.appendChild(el('h3', 'ogsec', LXT(t))); };
  var add = function (node) { var k = node.dataset.k; keys[k] = 1; if (!S.keys[k]) { node.classList.add('ogin'); node.style.animationDelay = (n++ * 90) + 'ms'; } F.appendChild(node); };
  var pl = ogPlans(); if (mz) { var vr = vdRiga(); if (vr) F.appendChild(vr); pl.slice(0, vr && innerHeight < 700 ? 0 : 1).forEach(function (i) { var b = el('button', 'mzp'); b.type = 'button'; b.appendChild(el('b', null, (i.w ? '📅 ' : '💞 ') + i.p)); b.appendChild(el('span', null, (i.w ? fmtDay(i.w) : LXT('Scegliete il giorno')) + ' ›')); b.onclick = function () { track('mazzo-piano'); showPane('ideas'); if (!i.w) pickDay(i); }; F.appendChild(b); });
    var mzL = d.turn.map(function (i) { return ogIdeaCard(i); }).concat(d.reels.map(function (r) { return ogReelCard(r); }), d.mine.map(function (r) { return ogReelCard(r); })), nn = mzN(), fin = !mzL.length && d.props.length && nn > 0 && nn % 3 === 0 && MZ.go !== nn; if (!fin) mzL = mzL.concat(d.props.slice(0, 3).map(function (v, ix) { return ogPropCard(v, ix, d.props); }));
    if (fin || mzL.length) { var mzB = fin ? mzFine() : mzBuild(mzL, { n: nn }); F.appendChild(mzB); mzAlto(mzB); } }
  else if (pl.length) { sec('I vostri piani'); pl.slice(0, 2).forEach(function (i) { add(ogPlanCard(i)); }); }
  if (!mz && (d.turn.length || d.reels.length)) { sec('Tocca a te'); d.turn.forEach(function (i) { add(ogIdeaCard(i)); }); d.reels.forEach(function (r) { add(ogReelCard(r)); }); }
  if (!mz && d.mine && d.mine.length) { sec('I vostri Reel'); d.mine.forEach(function (r) { add(ogReelCard(r)); }); } // v369: prima i vostri, poi le proposte di Reelta
  if (d.wait.length) {
    sec('In attesa'); d.wait.slice(0, S.waitAll ? 8 : 2).forEach(function (i) { add(ogWaitCard(i)); });
    if (d.wait.length > 2 && !S.waitAll) { var mw = el('button', 'ogmore', '+ ' + (d.wait.length - 2) + ' ' + LXT('in attesa')); mw.type = 'button'; mw.onclick = function () { S.waitAll = true; oggiRender(); }; F.appendChild(mw); }
  }
  if (srvOn() && !(mz && (d.turn.length || d.reels.length || d.mine.length || d.props.length))) {
    sec(S.eve === true || (S.eve === null && ogEve()) ? 'Per stasera' : 'Le proposte di oggi');
    if (S.busy && !S.data) { F.appendChild(titoLine(LXT(ogEve() ? 'Tito sceglie dove mangiare stasera…' : 'Tito sceglie le proposte di oggi…'), true, ogEve() ? 'eat' : 'trip')); F.appendChild(ogSkel(3)); }
    else if (d.props.length) { d.props.forEach(function (v, ix) { add(ogPropCard(v, ix, d.props)); }); if (S.data && S.data.pool) { var ai = el('button', 'btn-o ogaltre', '🔄 ' + LXT('Altre idee')); ai.id = 'ogAltre'; ai.type = 'button'; ai.onclick = ogGiroNext; F.appendChild(ai); } }
    else if (S.data && S.data.fine) { var fe = el('div', 'ogend'); if (titoOn()) fe.appendChild(titoSvg('tmini hop')); fe.appendChild(el('p', null, LXT('Le avete viste tutte: ne arrivano di nuove durante la giornata. Potete ricominciare dal primo giro o chiedere a Tito qualcosa di preciso:'))); var rb = el('button', 'btn', '🔁 ' + LXT('Ricominciate dal primo giro')); rb.id = 'ogRic'; rb.type = 'button'; rb.onclick = ogGiroNext; fe.appendChild(rb); var a3 = el('button', 'btn-o', '🔍 ' + LXT('Chiedi a Tito')); a3.type = 'button'; a3.onclick = ask.onclick; fe.appendChild(a3); F.appendChild(fe); }
    else if (S.fail) { var fb = el('div', 'ogend'); fb.appendChild(el('p', null, navigator.onLine === false ? LXT('Sei offline: le proposte tornano con la rete.') : LXT('Le proposte non sono arrivate adesso.'))); var rt = el('button', 'btn-o', '↻ ' + LXT('Riprova')); rt.type = 'button'; rt.onclick = function () { oggiLoad(true); }; fb.appendChild(rt); F.appendChild(fb); }
    else if (S.data) { var en = el('div', 'ogend'); if (titoOn()) en.appendChild(titoSvg('tmini hop')); en.appendChild(el('p', null, LXT('Per oggi Tito ha finito le proposte. Chiedigli qualcosa di preciso:'))); var a2 = el('button', 'btn-o', '🔍 ' + LXT('Chiedi a Tito')); a2.type = 'button'; a2.onclick = ask.onclick; en.appendChild(a2); F.appendChild(en); }
  }
  if (!d.turn.length && !d.reels.length && !(d.mine || []).length && !d.props.length && !d.wait.length && !srvOn()) { var e0 = el('div', 'ogend'); e0.appendChild(el('p', null, LXT('Mandatevi un Reel con 📋 Incolla: arriva qui, e con un Sì diventa un piano.'))); F.appendChild(e0); }
  var mt = ideas.filter(function (i) { return isMatch(i) && !i.d; }).length;
  if (mt > Math.min(2, pl.length)) { var pm = el('button', 'lnk ogpiani', '💞 ' + mt + ' ' + LXT(mt === 1 ? 'piano deciso insieme' : 'piani decisi insieme') + ' →'); pm.type = 'button'; pm.onclick = function () { showPane('ideas'); }; F.appendChild(pm); }
  } catch (e) { try { errAuto('oggi mazzo: ' + (e && e.message), 'oggiRender'); } catch (e2) {} }
  L.textContent = ''; L.appendChild(F); S.keys = keys;
  // v392 · dopo le prime 3 proposte (o in fondo, se sono meno): «Decidi per noi», invito e strade non finiscono sotto 10 schede
  var tre = mz ? L.querySelector('#mz') : L.querySelectorAll('.ogc.prop')[2]; if (tre && tre.nextSibling) L.insertBefore(X, tre.nextSibling); else P.appendChild(X);
  P.scrollTop = top;
}
// 🚦 v374 · al massimo 3 proposte in attesa alla volta: così l'altra persona non ne trova dieci e non risponde a nessuna
function ogPending() { var mine = me.name, isk = get('iskip', {}), now = Date.now(); return ideas.filter(function (i) { return !i.d && i.v && i.v[mine] && !isk[i.id] && !isMatch(i) && !(i.no && Object.keys(i.no).length) && now - (+i.ts || 0) < 21 * 864e5; }); }
function ogFull() { return ogDuo() && ogPending().length >= 3; }
function ogFullMsg() {
  track('oggi-limite-3'); var o = ogOthers(), who = o.length === 1 ? o[0] : LXT('gli altri');
  var M = $('fullM'); if (M) M.remove(); M = el('div', 'mod open'); M.id = 'fullM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card ogsent'); M.appendChild(C); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  if (titoOn()) { var t = titoSvg('tmini'); t.style.cssText = 'width:64px;height:64px;display:block;margin:0 auto'; C.appendChild(t); }
  C.appendChild(el('h2', null, '⏳ ' + LXT('Aspettiamo') + ' ' + who));
  C.appendChild(el('p', null, LXT('Avete già 3 proposte in attesa. Quando') + ' ' + who + ' ' + LXT('risponde, ne mandiamo altre: così nessuna si perde.')));
  var D = el('div', 'duo'); D.style.marginTop = '14px';
  var w = el('button', 'btn-o', LXT('Vedi le 3 in attesa')); w.type = 'button'; w.onclick = function () { M.remove(); var h = [].slice.call(document.querySelectorAll('#ogL .ogsec')).filter(function (x) { return x.textContent === LXT('In attesa'); })[0]; if (h) h.scrollIntoView({ behavior: RMO ? 'auto' : 'smooth', block: 'start' }); };
  var k = el('button', 'btn go', LXT('Ok')); k.type = 'button'; k.onclick = function () { M.remove(); };
  D.appendChild(w); D.appendChild(k); C.appendChild(D); document.body.appendChild(M);
}
// 🤍 v374 · «Per dopo»: un posto che vi piace ma non per oggi non si perde. Resta sul telefono (non va a nessuno) e il sabato mattina torna in cima
function ogLaterList() { var o = get('perdopo', {}), now = Date.now(), L = []; Object.keys(o).forEach(function (k) { if (o[k] && o[k].v && now - (+o[k].ts || 0) < 60 * 864e5) L.push(o[k]); }); return L.sort(function (a, b) { return b.ts - a.ts; }); }
function ogSaveLater(v) { var o = get('perdopo', {}); o[v.id] = { v: v, ts: Date.now() }; put('perdopo', o); track('oggi-per-dopo'); try { bkToast('🤍 ' + LXT('Salvato per dopo: sabato ve lo ricordo')); } catch (e) {} }
function ogLaterDrop(id) { var o = get('perdopo', {}); delete o[id]; put('perdopo', o); }
function ogLaterOpen() {
  var L = ogLaterList(); if (!L.length) return; track('oggi-per-dopo-apri');
  var D = ogS().data || {}, city = D.city || 'London';
  sheet('🤍 ' + LXT('Salvati per dopo'), L.length > 1 ? LXT('Ne scegliamo uno? Con un Sì diventa una proposta.') : LXT('Lo avevate salvato: lo proponiamo?'), L.slice(0, 6).map(function (x) {
    var v = x.v; return { t: '👍 ' + (v.pl && v.pl.n ? v.pl.n : v.t), f: function () {
      if (ogFull()) { ogFullMsg(); return; }
      var id = ogId(v, D.eve), vv = {}; vv[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: id, k: D.eve ? 'cibo' : (D.k || 'esperienza'), p: v.pl && v.pl.n ? v.pl.n : clean(v.t, 60), o: ogVu(v), ts: Date.now(), v: vv, q: '' } });
      ogLaterDrop(v.id); ogSaid(ogDuo(), v.pl && v.pl.n ? v.pl.n : v.t); } };
  }));
}
function ogLaterNote() {
  var L = ogLaterList(), d = new Date(); if (!L.length) return null;
  var sat = d.getDay() === 6 && d.getHours() < 14;
  var b = el('button', 'oglater' + (sat ? ' sat' : ''), sat ? (L.length > 1 ? '🤍 ' + LXT('Avete') + ' ' + L.length + ' ' + LXT('posti salvati per dopo: ne scegliamo uno?') : '🤍 ' + LXT('Lo avevate salvato per dopo:') + ' ' + (L[0].v.pl && L[0].v.pl.n ? L[0].v.pl.n : L[0].v.t)) : '🤍 ' + LXT('Per dopo') + ' (' + L.length + ')');
  b.type = 'button'; b.onclick = ogLaterOpen; return b;
}
// 🏠 v374 · nei giorni feriali dopo le 18, se stasera non c'è già un piano: la serata a casa in cima, un tocco solo
function ogCasaNote() {
  var d = new Date(), wd = d.getDay(), today = ogIso(d); if (wd === 0 || wd === 6 || d.getHours() < 18 || typeof casaOpen !== 'function') return null;
  if (get('casano', '') === today) return null;
  if (ogPlans().some(function (i) { return i.w === today; }) || ogPending().some(function (i) { return ogIso(new Date(+i.ts || 0)) === today; })) return null; // c'è già qualcosa per stasera
  var B = el('div', 'ogcasa'), g = el('button', 'ogcasago'); g.type = 'button'; g.appendChild(el('b', null, '🏠 ' + LXT('Stasera a casa?'))); g.appendChild(el('small', null, LXT('Una ricetta per due, un gioco e la musica: decido io.')));
  g.onclick = function () { track('oggi-casa-sera'); casaOpen(); };
  var x = el('button', 'privx', '×'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = function () { put('casano', today); B.remove(); };
  B.appendChild(g); B.appendChild(x); return B;
}
// 💞 v367 · I vostri piani: dopo il sì di tutti e due il piano resta in cima a Oggi, con tutto quello che serve per farlo davvero
// (il giorno, la mappa, prenota, il calendario, scrivile). Prima finiva in Piani e lì si fermava. Dopo il giorno: «Com'è andata?» per 3 giorni.
function ogIso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function ogPlans() {
  if (!ogDuo() && !ideas.some(function (i) { return i.e; })) return []; var today = ogIso(new Date()), back = ogIso(new Date(Date.now() - 3 * 864e5)), mine = me.name;
  return ideas.filter(function (i) { return isMatch(i) && !i.d && (!i.w || i.w >= back) && !(i.w && i.w < today && i.f && i.f[mine]); })
    .sort(function (a, b) { var x = a.w || '9999', y = b.w || '9999'; return x < y ? -1 : x > y ? 1 : (+b.ts || 0) - (+a.ts || 0); });
}
function ogBook(i) { if (i.u) return i.u; var l = linksFor(i).filter(function (x) { return /Prenota|Sito ufficiale|Biglietti|Tickets|Book/i.test(x.t); })[0]; return l ? l.u : 'https://www.google.com/search?q=' + enc(i.p + ' ' + (cityGet() || '') + ' ' + ({ en: 'book', es: 'reservar' }[window.LX_LANG] || 'prenota')); }
function ogPlanCard(i) {
  var today = ogIso(new Date()), past = i.w && i.w < today, C = el('article', 'ogc ogplan'); C.dataset.k = 'm:' + i.id;
  var T = el('div', 'ogpt'); T.appendChild(el('span', 'ogpe', (KINDS[i.k] || '🎟️').split(' ')[0])); var tx = el('div'); tx.appendChild(el('b', 'ogt', i.p));
  tx.appendChild(el('small', 'ogm ' + (i.w ? 'ok' : 'todo'), i.w ? (i.w === today ? '📅 ' + LXT('Oggi!') : '📅 ' + fmtDay(i.w)) : '💞 ' + LXT('Lo volete tutti e due · manca il giorno'))); T.appendChild(tx); C.appendChild(T);
  var R = el('div', 'ogpa'), chip = function (cls, t, f, href) { var b = href ? el('a', 'ogpc ' + cls, t) : el('button', 'ogpc ' + cls, t); if (href) { b.href = href; b.target = '_blank'; b.rel = 'noopener noreferrer'; b.onclick = f; } else { b.type = 'button'; b.onclick = f; } R.appendChild(b); return b; };
  if (past) chip('go', '💭 ' + LXT('Com’è andata?'), function () { fbOpen(i); track('oggi-piano-com-e-andata'); });
  else if (!i.w) chip('go', '📅 ' + LXT('Scegliete il giorno'), function () { pickDay(i); track('oggi-piano-giorno'); });
  if (!past) {
    var gt = gitaDi(i); if (gt) chip('', '🚆 ' + LXT('Come arrivare'), function () { track('gita-come-arrivare'); }, gitaUrl(gt));
    else if (i.k !== 'compra' && i.k !== 'ricetta') chip('', '📍 ' + LXT('Mappa'), function () { track('oggi-piano-mappa'); }, gmaps(i.p + ' ' + (cityGet() || '')));
    if (!gt) chip('', '🎟️ ' + LXT('Prenota'), function () { track('oggi-piano-prenota'); }, ogBook(i));
    if (i.w) { chip('', '🗓️ ' + LXT('Calendario'), function () { toCal(i); track('oggi-piano-calendario'); }); chip('', '📅 ' + LXT('Cambia'), function () { pickDay(i); }); }
  }
  chip('wa', '💬 WhatsApp', function () { track('oggi-piano-whatsapp'); }, ogWa(i)).setAttribute('aria-label', LXT('Scrivi su WhatsApp'));
  C.appendChild(R); return C;
}
// 🐥 v368 · Tito spiega Reelta in una frase, una volta sola (poi resta in «Aiuto»): come funziona il sì, senza istruzioni
// v368 · «a Marianna», ma «ad Anna» (in italiano, davanti alla a); in inglese e spagnolo il dizionario fa il resto
function ogAd(base, who) { var t = LXT(base); if ((window.LX_LANG || 'it') === 'it' && /^[aA]/.test(who || '')) t = t.replace(/ (a|A)$/, function (m, x) { return ' ' + x + 'd'; }); return t + ' ' + who; }
// «Scrivi a Marianna» (mai «Scrivile»: dall'altra parte può esserci chiunque); in un gruppo o senza nome, solo «Scrivi»
function ogWriteLbl(who) { if (!who) { var o = ogOthers(); who = o.length === 1 ? o[0] : ''; } return who ? ogAd('Scrivi a', who) : LXT('Scrivi'); }
// tre casi: ancora da solo (spiega perché invitare), coppia (con il nome), gruppo
function ogTipText() {
  var o = ogOthers();
  if (ogIoSolo()) return LXT('Di’ Sì alle idee che ti piacciono: finiscono nei tuoi Piani, con mappa e link. Se un giorno vuoi decidere con qualcuno, c’è il cerchio.');
  if (!o.length) return LXT('Tieni le idee che ti piacciono. Quando inviti la persona con cui decidete, le arriveranno solo quelle a cui dici Sì.');
  if (o.length > 1) return LXT('Tu tieni le idee che ti piacciono. Agli altri del cerchio arrivano solo quelle a cui dici Sì. Quando piace a tutti, diventa il vostro piano.') + ' ❤️';
  return ogAd('Tu tieni le idee che ti piacciono. A', o[0]) + ' ' + LXT('arrivano solo quelle a cui dici Sì. Quando piace a tutti e due, diventa il vostro piano.') + ' ❤️';
}
function ogTip() {
  var B = el('div', 'ogtip'); if (titoOn()) B.appendChild(titoSvg('tmini')); var t = el('div'); t.appendChild(el('p', null, ogTipText()));
  var R = el('div', 'ogtipb'), k = el('button', 'btn go', LXT('Ho capito')); k.type = 'button'; k.onclick = function () { put('ogtip', 1); B.remove(); track('oggi-tito-capito'); }; R.appendChild(k);
  if (!ogOthers().length && !ogIoSolo()) { var iv = el('button', 'btn-o', '💌 ' + LXT('Invita')); iv.type = 'button'; iv.onclick = function () { track('oggi-tito-invita'); invite(); }; R.appendChild(iv); }
  t.appendChild(R); B.appendChild(t); return B;
}
// 💬 v368 · «Scrivi» nel piano apre WhatsApp con il messaggio già scritto (lo mandi tu): le conversazioni di coppia vivono lì
function ogWa(i) { var L = [LXT('Abbiamo deciso') + ': ' + i.p]; if (i.w) L.push('📅 ' + fmtDay(i.w)); if (i.k !== 'compra' && i.k !== 'ricetta') L.push('📍 ' + gmaps(i.p + ' ' + (cityGet() || ''))); return 'https://wa.me/?text=' + enc(L.join('\n')); }
// ✨ v364 · la domanda giusta per il momento: oggi, stasera o il weekend
function ogQuestion() {
  var d = new Date(window.LX_NOW || Date.now()), h = d.getHours(), g = d.getDay();
  var io = ogIoSolo(); // v422: da solo la domanda è al singolare
  if (g === 5 && h >= 12 && h < 17) return LXT(io ? 'Cosa fai nel weekend?' : 'Cosa facciamo nel weekend?');
  return LXT(h >= 17 ? (io ? 'Cosa fai stasera?' : 'Cosa facciamo stasera?') : (io ? 'Cosa fai oggi?' : 'Cosa facciamo oggi?'));
}
function ogCtxLine() { // «☔ 2° e pioggia a Eltham · prima le idee al chiuso»
  var w = typeof TITO_WX !== 'undefined' && TITO_WX, c = LXT(cityGet() || 'Londra'), eve = new Date(window.LX_NOW || Date.now()).getHours() >= 17, t = '';
  if (w) { var k = eve ? (w.ek || w.k) : w.k, tt = eve && typeof w.et === 'number' ? w.et : w.t; if (typeof tt === 'number') t = ({ rain: '☔', snow: '❄️', sun: '☀️' }[k] || '⛅') + ' ' + Math.round(tt) + '° ' + LXT(k === 'rain' ? 'e pioggia' : k === 'snow' ? 'e neve' : k === 'sun' ? 'e sole' : 'e nuvole'); }
  var s = [t, c ? (t ? LXT('a') + ' ' + c : '📍 ' + c) : ''].filter(Boolean).join(' ');
  if (w && ogWet(eve)) s += ' · ' + LXT('prima le idee al chiuso');
  return s;
}
// 🎟️ v364 · la prima volta Tito fa due domande (con chi uscite, cosa vi piace): poi non le rifà più, e il mazzo è già su misura
function ogFirst() {
  var C = el('div', 'ogfirst'); if (titoOn()) C.appendChild(titoSvg('tmini hop'));
  var B = el('div', 'ogfb'), step = get('ogwho1', '') ? 2 : 1;
  var q = el('p', 'ogfq', step === 1 ? LXT('Ciao! Di solito esci da solo, in coppia, con i bimbi o con amici?') : get('ogwho1', '') === 'solo' ? LXT('Ultima cosa: cosa ti piace di più?') : LXT('Ultima cosa: cosa vi piace di più?'));
  var R = el('div', 'ogfr'), opts = step === 1 ? [['solo', '🙋', 'Da solo'], ['coppia', '💑', 'In coppia'], ['bimbi', '🧸', 'Con i bimbi'], ['amici', '🍻', 'Con amici']] : (get('ogwho1', '') === 'solo' ? [['partita', '⚽', 'Lo sport'], ['giocare', '🎮', 'Giocare'], ['pub', '🍺', 'Un pub'], ['uscire', '🎭', 'Spettacoli e mostre']] : [['mangiare', '🍝', 'Mangiare fuori'], ['uscire', '🎭', 'Spettacoli e mostre'], ['aperto', '🌳', 'All’aperto'], ['casa', '🏠', 'Stare a casa']]);
  opts.forEach(function (o) { var b = el('button', 'chip', o[1] + ' ' + LXT(o[2])); b.type = 'button'; b.onclick = function () {
    if (step === 1) { put('ogwho1', o[0]); track('primo-chi-' + o[0]); if (o[0] === 'bimbi') { var P = ogTaste(); P.noal = true; P.noau = true; put('ogpref', P); } } // con i bimbi: niente alcol e niente cose «audaci» nel mazzo
    else { put('ogwho', get('ogwho1', 'coppia')); put('oglike', o[0]); track('primo-gusto-' + o[0]); }
    ogSoon(); }; R.appendChild(b); });
  B.appendChild(q); B.appendChild(R); C.appendChild(B); return C;
}
// 🧭 v364 · le strade: si vede subito tutto quello che Reelta sa fare, un tocco e si parte
function ogStrade() {
  // v376: «Decidi per noi» sopra, qui solo tre strade. Gita e Regali vivono in Cerca; la stagione (Natale…) è una striscia piccola
  var who = get('ogwho', get('ogwho1', 'coppia')), like = get('oglike', ''), W = el('div', 'ogstrw'), R = el('div', 'ogstr');
  var S = who === 'solo' ? [['partita', '⚽', 'Guardare la partita', 'partita'], ['giocare', '🎮', 'Giocare', 'giocare'], ['pub', '🍺', 'Un buon pub', 'pub'], ['uscire', '🎭', 'Uscire', 'show']]
    : [['mangiare', '🍝', 'Mangiare fuori', who === 'coppia' ? 'cena' : 'domenica'], ['uscire', '🎭', 'Uscire', who === 'bimbi' ? 'bimbi' : 'show'], ['casa', '🏠', 'Serata a casa', 'casa']];
  if (like) S.sort(function (a, b) { return (b[0] === like) - (a[0] === like); });
  if (isLon(cityGet() || 'Londra')) W.appendChild(el('small', 'ogstrl', LXT('Oppure scegli tu:')));
  S.forEach(function (x) { var b = el('button', 'ogst', x[1] + ' ' + LXT(x[2])); b.type = 'button'; b.onclick = function () { track('strada-' + x[0]); ogStrada(x[3]); }; R.appendChild(b); });
  W.appendChild(R);
  if (!ogOthers().length && who !== 'solo' && me && me.role === 'host') { var sb0 = el('button', 'ogcerchio', '🙋 ' + LXT('Esci da solo? Proposte pensate per te') + ' →'); sb0.type = 'button'; sb0.onclick = function () { put('ogwho', 'solo'); track('passa-a-solo'); ogSoon(); }; W.appendChild(sb0); }
  if (ogIoSolo() && me && me.role === 'host') { var cb = el('button', 'ogcerchio', '👥 ' + LXT('Vuoi decidere con qualcuno? Partner o amico: crea il tuo cerchio') + ' →'); cb.type = 'button'; cb.onclick = function () { track('cerchio-da-oggi'); nomePoi(function () { invite({ diretto: true }); }); }; W.appendChild(cb); }
  var se = typeof seasonNow === 'function' && isLon(cityGet() || 'Londra') ? seasonNow() : null;
  if (se) { var sb = el('button', 'ogseas', se.e + ' ' + LXT(se.n) + ' →'); sb.type = 'button'; sb.onclick = function () { track('strada-stagione'); ogStrada('stagione'); }; W.appendChild(sb); }
  return W;
}
function ogStrada(id) {
  if (id === 'casa' && typeof casaOpen === 'function') { casaOpen(); return; } // v374: la serata completa, non una ricerca
  if (id === 'stagione') { showPane('xpl'); inspLoad('§pack'); track('stagione-' + ((seasonNow() || {}).id || '')); return; }
  if (id === 'regali' && typeof giftXmas === 'function' && giftXmas() && typeof rgXmas === 'function') { showPane('xpl'); rgXmas(); return; }
  var t = null; STORIE.forEach(function (x) { if (x[0] === id) t = x; }); if (!t) return;
  withCity(!!t[4], function () { showPane('xpl'); var q = LXT(t[3]); if (t[4]) q = inspCity(q); xplStory = true; xplAuto = true; xplAns = '-'; inspLoad(q, !!t[4]); });
}
// agganci: ogni piano o Reel che cambia ridisegna il mazzo (se è aperto); le schede scorrono anche tra Oggi · Piani · Messaggi
(function () {
  var ic = ideasChanged; ideasChanged = function () { var r = ic.apply(this, arguments); ogSoon(); return r; };
  var ar = addReel; addReel = function () { var r = ar.apply(this, arguments); ogSoon(); return r; };
  setTimeout(ogTab, 1500);
  if (OGGI_ON) TABS = ['oggi', 'xpl', 'main', 'ideas'];
  // 📚 il tasto Libreria apre i vostri Reel con la Libreria sopra (chiudendola restano tutti i Reel)
  var lt = document.querySelector('#tabs button[data-p="main"]'); if (lt && OGGI_ON) lt.addEventListener('click', function () { setTimeout(function () { if ($('libM') || curPane() !== 'main' || !feed.length) return; try { libOpen(feed.filter(function (r) { return !isMuted(r.n); }), function (v) { fview = v; render(); }); } catch (e) {} }, 120); });
  // 💬 i Messaggi in alto a destra, con il numero dei nuovi; dentro la chat c'è «👋 Avvisa»
  var hc = $('hdChat'); if (hc) hc.addEventListener('click', function () { showPane('chat'); });
  var ct = chatTab; chatTab = function () { var r = ct.apply(this, arguments); var n = $('hdChatN'); if (n) { n.hidden = !chatSeen; n.textContent = chatSeen > 9 ? '9+' : chatSeen ? String(chatSeen) : ''; } return r; };
  var chh = document.querySelector('#chat .chint'); if (chh && OGGI_ON && !$('chNudge')) { var nb = el('button', 'chip', '👋 ' + (ogOthers().length === 1 ? ogAd('Ricorda a', ogOthers()[0]) + ' ' + LXT('che aspetti una risposta') : LXT('Avvisa che stai aspettando'))); nb.id = 'chNudge'; nb.type = 'button'; nb.onclick = function () { $('bd').click(); }; var nw = el('div', 'chnz'); nw.appendChild(nb); chh.parentNode.insertBefore(nw, chh); }
  // a mezzanotte e alle 17 le proposte cambiano: quando si torna sull'app si ricaricano se serve
  document.addEventListener('visibilitychange', function () { if (!document.hidden && curPane() === 'oggi') { var S = ogS(); if (S.data && (S.eve !== ogEve() || S.slot !== ogSlot())) oggiLoad(true); else oggiRender(); } });
})();
