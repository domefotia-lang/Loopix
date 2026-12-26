// 👆 v400 · Cerca a tocchi: cosa → che tipo → dove, e si cerca. Per le richieste precise («ramen a Soho sabato») c'è Tito nella barra in alto.
// Una domanda alla volta, al massimo 8 scelte. Le frasi sono sempre le stesse: molte risposte arrivano già pronte dalla cache.
var PK_T = {
  cibo: [["💕","Romantico","ristorante romantico per una cena"],["💷","Economico","ristoranti buoni ed economici"],["🌆","Con vista","ristorante con vista"],["🥞","Brunch","migliori brunch"],["🍜","Una cucina precisa","§cucine"],["🎁","Sorprendeteci","ristoranti particolari per due"]],
  cucine: [["🍝","Cucina italiana","Ristorante italiano"],["🍕","Pizza","migliore pizzeria"],["🍣","Sushi","ristorante di sushi"],["🍛","Indiano","ristorante indiano"],["🌮","Messicano","Ristorante messicano"],["🍜","Thailandese","Ristorante thailandese"],["🍔","Burger","migliori burger"],["🥗","Vegetariano","ristorante vegetariano"]],
  fare: [["🎨","Mostre e musei","mostre e musei da vedere"],["🎭","Spettacoli","spettacoli da vedere a teatro"],["🎶","Musica dal vivo","locali con musica dal vivo"],["🍸","Cocktail","cocktail bar consigliati"],["🌳","Passeggiata","passeggiate e parchi più belli"],["🎯","Qualcosa di diverso","esperienze insolite da fare in coppia"]],
  gita: [["🏖️","Mare","gita di un giorno al mare vicino a"],["🏰","Castelli e borghi","gita di un giorno tra castelli e borghi vicino a"],["🌿","Natura","gita di un giorno nella natura vicino a"],["🚆","In treno","gite di un giorno in treno"]]
};
var PK_K = { cibo: ['🍽️', 'Mangiare'], fare: ['🎭', 'Uscire'], gita: ['🚆', 'Una gita'], regalo: ['🎁', 'Un regalo'] };
var PK_H = []; // le scelte già fatte: [etichetta, funzione che rifà quella domanda]
function pickTiles() {
  var W = el('div', 'xpk'), R = el('div', 'xpkg'); W.id = 'xPk';
  Object.keys(PK_K).forEach(function (k) { var b = el('button', 'xtw'); b.type = 'button'; b.dataset.k = k; b.appendChild(el('span', null, PK_K[k][0])); b.appendChild(el('b', null, LXT(PK_K[k][1]))); b.onclick = function () { pickStart(k); }; R.appendChild(b); }); W.appendChild(R);
  var a = el('button', 'lnk xpka', '💞 ' + LXT('Avete idee diverse? Trovate una via di mezzo')); a.type = 'button'; a.id = 'xAcc2'; a.onclick = function () { track('scelte-accordo'); PK_H = []; pickHide(); var L = $('inspL'); if (L) L.textContent = ''; talkHide(); accKind($('xPick')); }; W.appendChild(a);
  var P = el('div', 'xpick'); P.id = 'xPick'; P.hidden = true; W.appendChild(P); return W;
}
function pickHide() { var P = $('xPick'); if (P) { P.textContent = ''; P.hidden = true; } document.querySelectorAll('#xPk .xtw').forEach(function (b) { b.classList.remove('on'); }); }
// una domanda con le sue scelte dentro il riquadro P
function pickAsk(P, tit, opts, f, warn) {
  if (!P) return; P.textContent = ''; P.hidden = false; var C = el('div', 'ogf pkc');
  if (PK_H.length) { var H = el('div', 'pkh'), bk = el('button', 'lnk pkb', '‹ ' + LXT('Indietro')); bk.type = 'button'; bk.onclick = function () { var u = PK_H.pop(); u[1](); }; H.appendChild(bk); PK_H.forEach(function (h) { if (h[0]) H.appendChild(el('span', 'pks', h[0])); }); C.appendChild(H); }
  C.appendChild(el('h3', null, tit)); if (warn) C.appendChild(el('p', 'talkwhy', '⚠️ ' + warn));
  var G = el('div', 'qdopt'); opts.forEach(function (x) { var b = el('button', 'qdo'); b.type = 'button'; b.appendChild(el('span', null, x[0])); b.appendChild(el('b', null, LXT(x[1]))); b.onclick = function () { f(x, b); }; G.appendChild(b); }); C.appendChild(G);
  var t = el('button', 'lnk pkt', '✏️ ' + LXT('Qualcosa di preciso? Scrivilo a Tito')); t.type = 'button'; t.onclick = function () { track('scelte-tito'); var q = $('inspQ'); if (q) { q.focus(); try { q.scrollIntoView({ block: 'center' }); } catch (e) {} } }; C.appendChild(t);
  P.appendChild(C); if (P.id === 'xPick') talkVedi(P, C);
}
function pickLb(x) { return x[0] + ' ' + LXT(x[1]); }
function pickStart(k) {
  track('scelte-' + k); pickHide(); talkHide(); PK_H = []; var L = $('inspL');
  if (k === 'regalo') { inspLoad('§regali'); if (L && L.scrollIntoView) try { L.scrollIntoView({ behavior: RMO ? 'auto' : 'smooth', block: 'start' }); } catch (e) {} return; }
  if (L) L.textContent = ''; withCity(true, function () { document.querySelectorAll('#xPk .xtw').forEach(function (b) { b.classList.toggle('on', b.dataset.k === k); }); pickTipo(k); });
}
function pickTipo(k) {
  pickAsk($('xPick'), LXT(k === 'cucine' ? 'Quale cucina?' : 'Che tipo?'), PK_T[k], function (x) {
    PK_H.push([x[2] === '§cucine' ? '' : pickLb(x), function () { pickTipo(k); }]);
    if (x[2] === '§cucine') { pickTipo('cucine'); return; } if (k === 'gita') { pickVai(LXT(x[2])); return; } pickDove(LXT(x[2])); });
}
function pickDove(q, warn) {
  var lon = isLon(cityGet() || 'Londra'), O = [['📍', 'Vicino a me', 'io'], ['🏙️', 'In centro', lon ? 'Central London' : LXT('In centro').toLowerCase()], ['🗺️', 'Ovunque', '']];
  if (!lon) O.shift(); // le zone vicine le sappiamo solo a Londra
  pickAsk($('xPick'), LXT('Dove?'), O, function (x, b) {
    if (x[2] !== 'io') { pickVai(q + (x[2] ? ' ' + x[2] : '')); return; }
    b.disabled = true; b.querySelector('b').textContent = '…';
    ogNear(function (a) { if (!$('xPick') || !b.isConnected) return; if (!a || /\d/.test(a)) { track('scelte-vicino-no'); pickDove(q, LXT('Non riesco a sapere dove sei: scegli qui sotto.')); return; } pickVai(q + ' ' + a); }); }, warn);
}
function pickVai(q) { track('scelte-cerca'); xplAuto = true; xplAns = '-'; inspLoad(clean(inspCity(q), 80), true); }
// 💞 «mettetevi d'accordo»: un tocco a testa, poi posti che vanno bene a tutti e due (prima erano due caselle da scrivere)
function accKind(P) { PK_H = []; pickAsk(P, LXT('Cosa cercate?'), [['🍽️', 'Dove mangiare', 'cucine'], ['🎭', 'Cosa fare', 'fare']], function (x) { PK_H.push([pickLb(x), function () { accKind(P); }]); accUno(P, x); }); }
function accUno(P, k) { pickAsk(P, LXT('A te cosa va?'), PK_T[k[2]], function (x) { PK_H.push([pickLb(x), function () { accUno(P, k); }]); accDue(P, k, x); }); }
function accDue(P, k, a) {
  var o = ogOthers(); pickAsk(P, o.length === 1 ? LXT('E a') + ' ' + o[0] + '?' : LXT('E l’altra persona?'), PK_T[k[2]], function (b) {
    track('cerca-accordo'); withCity(true, function () { pickVai(a === b ? LXT(a[2]) : LXT(k[1]) + ': ' + LXT(a[1]) + ' & ' + LXT(b[1]) + ' ' + LXT('insieme')); }); });
}
function accordoForm() { var P = el('div', 'xpick'); setTimeout(function () { accKind(P); }, 0); return P; }

// 🚆 v402 · le gite: «Come arrivare» apre Google Maps con treni e orari veri (qui non scriviamo durate né prezzi: cambiano). La meta viaggia nel piano dentro «q» («gita: Rye, East Sussex»)
function gitaUrl(meta) { var c = cityGet() || 'Londra'; return 'https://www.google.com/maps/dir/?api=1&travelmode=transit&origin=' + encodeURIComponent(isLon(c) ? 'London' : c) + '&destination=' + encodeURIComponent(meta); }
function gitaV(v) { return v && v.pl && v.pl.n && /^wiki:/.test(v.ref || '') ? [v.pl.n, v.pl.a].filter(Boolean).join(', ') : ''; } // un risultato di Cerca è una gita?
function gitaDi(i) { var m = i && i.k === 'viaggio' && /^gita: (.+)$/.exec(i.q || ''); return m ? m[1] : ''; } // e un piano?
// 🖼️ copertina che riempie il riquadro: prima il fotogramma verticale, poi quella larga, poi la normale
function copV(im, id) { var F = ['oar2', 'maxresdefault', 'hqdefault'], poi = function () { if (!F.length) return; im.src = 'https://i.ytimg.com/vi/' + id + '/' + F.shift() + '.jpg'; }; im.onerror = poi; im.onload = function () { if (im.naturalWidth && im.naturalWidth < 200) poi(); }; im.src = 'https://i.ytimg.com/vi/' + id + '/oardefault.jpg'; }
