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
function ogDuo() { try { return circleSize() > 1; } catch (e) { return false; } }
function ogEve() { return new Date().getHours() >= 17; }
function ogId(v, eve) { return (eve ? 'sm' : 'tk') + String(v.id).replace(/[^\w]/g, '').slice(0, 11); }
function ogYt(u) { var m = String(u || '').match(/youtube\.com\/(?:shorts\/|watch\?v=|embed\/)([\w-]{11})|youtu\.be\/([\w-]{11})/); return m ? m[1] || m[2] : ''; }
function ogAgo(ts) { var h = Math.floor((Date.now() - (+ts || Date.now())) / 36e5), n = h < 24 ? h + ' h' : Math.floor(h / 24) + (window.LX_LANG === 'it' || !window.LX_LANG ? ' g' : ' d'); if (h < 1) return LXT('adesso'); return window.LX_LANG === 'en' ? n + ' ago' : window.LX_LANG === 'es' ? 'hace ' + n : 'da ' + n; }
function ogSoon() { var S = ogS(); clearTimeout(S.t); S.t = setTimeout(oggiRender, 60); }
function oggiShow() { oggiRender(); oggiLoad(false); }
// le proposte di oggi: riuso le stesse richieste di prima (Biglietto di giorno, Stasera dalle 17) così i due telefoni restano allineati
function oggiLoad(force) {
  var S = ogS(), eve = ogEve();
  if (S.busy || (!force && S.data && S.eve === eve) || !srvOn()) return;
  S.busy = true; S.fail = false; S.eve = eve; S.data = null; ogSoon();
  var done = function (c) {
    S.busy = false;
    if (c && c.items && c.items.length) {
      var all = (c.items || []).concat(c.res || []), seen = {};
      all = all.filter(function (v) { if (!v || !v.id || seen[v.id]) return false; seen[v.id] = 1; return true; });
      S.data = { eve: eve, city: c.city || cityGet() || '', k: eve ? 'cibo' : (KINDS[c.k] ? c.k : 'esperienza'), all: all };
    } else S.fail = true;
    oggiRender();
  };
  try { if (eve) seraLoad(done, function () { done(null); }); else tkLoad(done, function () { done(null); }); } catch (e) { done(null); }
}
function oggiDeck() {
  var S = ogS(), sk = get('oskip', {}), isk = get('iskip', {}), mine = me.name, now = Date.now(), byTs = function (a, b) { return (+b.ts || 0) - (+a.ts || 0); };
  var turn = ideas.filter(function (i) { return !i.d && !i.v[mine] && !isk[i.id] && !S.gone[i.id] && Object.keys(i.v || {}).length && !isMatch(i) && now - (+i.ts || 0) < 21 * 864e5; }).sort(byTs).slice(0, 6);
  var reels = (feed || []).filter(function (r) { return r.n !== mine && !isMuted(r.n) && now - (+r.ts || 0) < 7 * 864e5 && !sk['r:' + r.id] && !S.gone['r:' + r.id] && !ideas.some(function (i) { return i.r === r.id; }); }).sort(byTs).slice(0, 5);
  var props = [];
  if (S.data) S.data.all.forEach(function (v) {
    var id = ogId(v, S.data.eve), ex = findIdea(id);
    if (sk[id] || isk[id] || S.gone[id] || (ex && Object.keys(ex.v || {}).length) || (ex && ex.d)) return; // votata (da me o dall'altra persona) → sta in «Tocca a te» o «In attesa»
    props.push(v);
  });
  var wait = ogDuo() ? ideas.filter(function (i) { return !i.d && i.v[mine] && !isMatch(i) && now - (+i.ts || 0) < 21 * 864e5; }).sort(byTs).slice(0, 4) : [];
  return { turn: turn, reels: reels, props: props.slice(0, 3), wait: wait };
}
// la copertina della scheda: la foto vera se c'è, altrimenti il fondo Reelta con il tipo e chi lo propone
function ogCover(img, emo, who) {
  var c = el('span', 'ogimg');
  if (img) { var im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.referrerPolicy = 'no-referrer'; im.onerror = function () { im.remove(); c.classList.add('noimg'); }; im.src = img; c.appendChild(im); }
  else c.classList.add('noimg');
  c.appendChild(el('span', 'ogemo', emo || '🎟️')); if (who) { var a = el('span', 'ogwho'); a.appendChild(avatar(who)); c.appendChild(a); }
  return c;
}
var OG_PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
function ogCard(o) {
  var C = el('article', 'ogc ' + (o.cls || '')); C.dataset.k = o.key;
  var cv = el('button', 'ogcv'); cv.type = 'button'; cv.setAttribute('aria-label', LXT('Guarda') + ': ' + o.title);
  cv.appendChild(ogCover(o.img, o.emo, o.who));
  if (o.badge) cv.appendChild(el('span', 'ogb', o.badge));
  var pl = el('span', 'ogpl'); pl.innerHTML = OG_PLAY; cv.appendChild(pl);
  if (o.views) cv.appendChild(el('span', 'ogvw', '👁 ' + o.views));
  cv.onclick = o.play; C.appendChild(cv);
  var B = el('div', 'ogcb'); B.appendChild(el('b', 'ogt', o.title)); if (o.meta) B.appendChild(el('small', 'ogm', o.meta)); if (o.sig) B.appendChild(o.sig); C.appendChild(B);
  var A = el('div', 'ogca'), si = el('button', 'ogsi', '👍 ' + LXT('Sì')), al = el('button', 'ogal', LXT('Proponi altro'));
  si.type = al.type = 'button';
  // la scheda vola via (a destra il sì, a sinistra l'altro), poi lo spazio si chiude piano: niente salti
  var go = function (k, f) { if (C.classList.contains('bye')) return; C.style.height = C.offsetHeight + 'px'; C.classList.add('bye', k); try { navigator.vibrate && navigator.vibrate(k === 'yes' ? 14 : 6); } catch (e) {}
    setTimeout(function () { C.classList.add('shut'); }, RMO ? 0 : 300); setTimeout(function () { f(); ogSoon(); }, RMO ? 0 : 540); };
  si.onclick = function () { go('yes', o.yes); };
  al.onclick = function () { go('no', o.no); };
  A.appendChild(si); A.appendChild(al); C.appendChild(A);
  return C;
}
function ogView(list, i) { IV.list = list; ideaView(i); }
function ogLV(v, city) { var u = 'https://www.youtube.com/shorts/' + v.id, p = v.pl && v.pl.n; return { k: 'yt-' + v.id, it: { s: 'yt-' + v.id, e: '▶', t: p ? v.pl.n : v.t, d: p ? '📍 ' + [v.pl.a, v.pl.t].filter(Boolean).join(' · ') : v.ch, pr: p ? v.pl.p || '' : '', l: p ? gmaps([v.pl.n, v.pl.a, city].filter(Boolean).join(' ')) : u, b: p ? 'Mappa' : 'YouTube' }, st: { u: u } }; }
function ogSaid(duo) { try { bkToast(duo ? '💌 ' + LXT('Proposto! Lo trova in cima al suo mazzo') : '✓ ' + LXT('Nei Piani')); } catch (e) {} }
function ogIdeaCard(i, why) {
  var y = ogYt(i.o), r = i.r && find(i.r), who = i.n !== me.name ? i.n : Object.keys(i.v || {}).filter(function (n) { return n !== me.name; })[0];
  var img = y ? 'https://i.ytimg.com/vi/' + y + '/hqdefault.jpg' : r ? posterImg(r) : '';
  return ogCard({ key: 'i:' + i.id, cls: 'turn', title: i.p, who: who, emo: (KINDS[i.k] || '🎟️').split(' ')[0], img: img,
    badge: '💞 ' + (who || '') + ' ' + LXT('ha detto sì'), meta: LXT('E tu?') + ' · ' + ogAgo(i.ts),
    play: function () { if (y) ogView([{ k: 'yt-' + y, it: { s: 'yt-' + y, e: '▶', t: i.p, d: '', l: gmaps(i.p + ' ' + (cityGet() || '')), b: 'Mappa' }, st: { u: 'https://www.youtube.com/shorts/' + y } }], 0); else if (r) openSeqAt(r.id); else if (/^https:/.test(i.o)) window.open(i.o, '_blank', 'noopener'); },
    yes: function () { ideaAct({ t: 'idea', a: 'vote', id: i.id, on: true }); track('oggi-si-turno'); },
    no: function () { var k = get('iskip', {}); k[i.id] = Date.now(); put('iskip', k); track('oggi-altro-turno'); }
  });
}
function ogReelCard(r) {
  var cap = clean(String(r.c || '').replace(/#\S+/g, ''), 60), title = cap || LXT('Il Reel di') + ' ' + r.n, k = guessKind(r.c) || 'esperienza';
  return ogCard({ key: 'r:' + r.id, cls: 'reel', title: title, who: r.n, emo: (KINDS[k] || '🎟️').split(' ')[0], img: posterImg(r),
    badge: '📩 ' + LXT('Da') + ' ' + r.n, meta: LXT('Vi va?') + ' · ' + ogAgo(r.ts),
    play: function () { openSeqAt(r.id); },
    yes: function () { var v = {}; v[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: 'rl' + String(r.id).replace(/[^\w]/g, '').slice(0, 30), r: r.id, k: k, p: title, o: r.u, ts: Date.now(), v: v, q: '' } }); ogSaid(ogDuo()); track('oggi-si-reel'); },
    no: function () { var s = get('oskip', {}); s['r:' + r.id] = Date.now(); put('oskip', s); track('oggi-altro-reel'); }
  });
}
function ogPropCard(v, idx, list) {
  var S = ogS(), D = S.data, id = ogId(v, D.eve), name = v.pl && v.pl.n ? v.pl.n : v.t;
  return ogCard({ key: 'p:' + id, cls: 'prop', title: name, emo: D.eve ? '🍽️' : (KINDS[D.k] || '🎟️').split(' ')[0], img: 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg',
    badge: D.eve ? '🌙 ' + LXT('Per stasera') : '🎟️ ' + LXT('Oggi'), views: fmtViews(v.vw),
    meta: v.pl && v.pl.n ? '📍 ' + [v.pl.a, v.pl.p].filter(Boolean).join(' · ') : v.ch, sig: ideaSig(ideaWild(v.t, v.wd)),
    play: function () { ogView(list.map(function (x) { return ogLV(x, D.city); }), idx); track('oggi-guarda'); },
    yes: function () { var vv = {}; vv[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: id, r: '', k: D.k, p: clean(name, 60), o: 'https://www.youtube.com/shorts/' + v.id, ts: Date.now(), v: vv, q: '' } }); ogSaid(ogDuo()); track('oggi-si'); },
    no: function () { var s = get('oskip', {}); s[id] = Date.now(); put('oskip', s); track('oggi-altro'); }
  });
}
// «In attesa»: chi deve ancora rispondere, con un segno vivo (avatar che pulsa + puntini che scrivono)
function ogWaitRow(i) {
  var miss = ogOthers().filter(function (n) { return !i.v[n]; }), who = miss[0] || LXT('l’altra persona');
  var R = el('button', 'ogw'); R.type = 'button'; R.dataset.k = 'w:' + i.id;
  var av = el('span', 'ogwa'); av.appendChild(avatar(who)); av.appendChild(el('i', 'ogdots', '')).innerHTML = '<i></i><i></i><i></i>'; R.appendChild(av);
  var t = el('span', 'ogwt'); t.appendChild(el('b', null, LXT('Aspetti') + ' ' + who + (miss.length > 1 ? ' +' + (miss.length - 1) : ''))); t.appendChild(el('small', null, i.p + ' · ' + LXT('il tuo sì') + ' ' + ogAgo(i.ts))); R.appendChild(t);
  R.onclick = function () { showPane('ideas'); };
  return R;
}
function ogSkel(n) { var F = document.createDocumentFragment(); for (var k = 0; k < n; k++) { var C = el('div', 'ogc ogsk'); C.appendChild(el('div', 'ogcv')); var B = el('div', 'ogcb'); B.appendChild(el('i', 'skl')); B.appendChild(el('i', 'skl s2')); C.appendChild(B); F.appendChild(C); } return F; }
function oggiRender() {
  var P = $('oggi'); if (!P || !P.classList.contains('show') || !me || !me.name) return;
  var S = ogS(), duo = ogDuo(), L = $('ogL'), H = $('ogH'), top = P.scrollTop;
  H.textContent = '';
  var hd = el('div', 'ogh'), ht = el('div'); ht.appendChild(el('h2', null, LXT(duo ? 'Oggi per voi' : 'Oggi per te')));
  var day = ''; try { day = new Date().toLocaleDateString(window.LX_LANG === 'en' ? 'en-GB' : window.LX_LANG === 'es' ? 'es-ES' : 'it-IT', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) {}
  ht.appendChild(el('small', null, [day, cityGet()].filter(Boolean).join(' · '))); hd.appendChild(ht); H.appendChild(hd);
  var ask = el('button', 'ogask'); ask.type = 'button'; if (titoOn()) ask.appendChild(titoSvg('tmini')); else ask.appendChild(el('span', null, '🔍'));
  ask.appendChild(el('span', null, LXT('Chiedi altro a Tito…'))); ask.onclick = function () { track('oggi-chiedi'); inspOpen(); setTimeout(function () { var q = $('inspQ'); if (q) q.focus(); }, 120); }; H.appendChild(ask);
  var d = oggiDeck(), F = document.createDocumentFragment(), keys = {}, n = 0;
  var sec = function (t) { F.appendChild(el('h3', 'ogsec', LXT(t))); };
  var add = function (node) { var k = node.dataset.k; keys[k] = 1; if (!S.keys[k]) { node.classList.add('ogin'); node.style.animationDelay = (n++ * 90) + 'ms'; } F.appendChild(node); };
  if (d.turn.length || d.reels.length) { sec('Tocca a te'); d.turn.forEach(function (i) { add(ogIdeaCard(i)); }); d.reels.forEach(function (r) { add(ogReelCard(r)); }); }
  if (srvOn()) {
    sec(S.eve === true || (S.eve === null && ogEve()) ? 'Per stasera' : 'Le proposte di oggi');
    if (S.busy && !S.data) { F.appendChild(titoLine(LXT(ogEve() ? 'Tito sceglie dove mangiare stasera…' : 'Tito sceglie le proposte di oggi…'), true, ogEve() ? 'eat' : 'trip')); F.appendChild(ogSkel(3)); }
    else if (d.props.length) d.props.forEach(function (v, ix) { add(ogPropCard(v, ix, d.props)); });
    else if (S.fail) { var fb = el('div', 'ogend'); fb.appendChild(el('p', null, navigator.onLine === false ? LXT('Sei offline: le proposte tornano con la rete.') : LXT('Le proposte non sono arrivate adesso.'))); var rt = el('button', 'btn-o', '↻ ' + LXT('Riprova')); rt.type = 'button'; rt.onclick = function () { oggiLoad(true); }; fb.appendChild(rt); F.appendChild(fb); }
    else if (S.data) { var en = el('div', 'ogend'); if (titoOn()) en.appendChild(titoSvg('tmini hop')); en.appendChild(el('p', null, LXT('Per oggi Tito ha finito le proposte. Chiedigli qualcosa di preciso:'))); var a2 = el('button', 'btn-o', '🔍 ' + LXT('Chiedi a Tito')); a2.type = 'button'; a2.onclick = ask.onclick; en.appendChild(a2); F.appendChild(en); }
  }
  if (d.wait.length) { sec('In attesa'); d.wait.forEach(function (i) { add(ogWaitRow(i)); }); }
  if (!d.turn.length && !d.reels.length && !d.props.length && !d.wait.length && !srvOn()) { var e0 = el('div', 'ogend'); e0.appendChild(el('p', null, LXT('Mandatevi un Reel con 📋 Incolla: arriva qui, e con un Sì diventa un piano.'))); F.appendChild(e0); }
  var mt = ideas.filter(function (i) { return isMatch(i) && !i.d; }).length;
  if (mt) { var pm = el('button', 'lnk ogpiani', '💞 ' + mt + ' ' + LXT(mt === 1 ? 'piano deciso insieme' : 'piani decisi insieme') + ' →'); pm.type = 'button'; pm.onclick = function () { showPane('ideas'); }; F.appendChild(pm); }
  L.textContent = ''; L.appendChild(F); S.keys = keys; P.scrollTop = top;
}
// agganci: ogni piano o Reel che cambia ridisegna il mazzo (se è aperto); le schede scorrono anche tra Oggi · Piani · Messaggi
(function () {
  var ic = ideasChanged; ideasChanged = function () { var r = ic.apply(this, arguments); ogSoon(); return r; };
  var ar = addReel; addReel = function () { var r = ar.apply(this, arguments); ogSoon(); return r; };
  if (OGGI_ON) TABS = ['oggi', 'ideas', 'chat'];
  // a mezzanotte e alle 17 le proposte cambiano: quando si torna sull'app si ricaricano se serve
  document.addEventListener('visibilitychange', function () { if (!document.hidden && curPane() === 'oggi') { var S = ogS(); if (S.data && S.eve !== ogEve()) oggiLoad(true); else oggiRender(); } });
})();
