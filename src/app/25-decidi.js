// 🎲 v372 · «Decidi per noi»: un piano solo, non dieci. Due tocchi (quanto tempo, che voglia) e Tito compone una serata o una giornata
// con 2–3 tappe vicine tra loro, prese solo dal serbatoio dei posti già verificati (niente inventato). «Un'altra idea» se non convince,
// «Facciamolo» lo manda all'altra persona come proposta (stesso giro del Sì: conferma, risposta, piano).
var DC = { t: '', m: '', seen: {}, cur: null };
var DC_OUT = /parc|park|zoo|giardin|garden|mercat|market|passegg|walk|tour|piazza|square|lido|fattoria|farm|rooftop|terrazz|terrace/i;
function dcPool() { try { var c = JSON.parse(localStorage.getItem(LSG + 'pool') || 'null'); return c && c.items ? c.items.filter(function (v) { return v && v.id && v.pl && v.pl.n && !v.u; }) : []; } catch (e) { return []; } }
function dcText(v) { return ((v.pl && v.pl.t) || '') + ' ' + (v.t || ''); }
function dcCheap(v) { var p = String((v.pl && v.pl.p) || ''); return /gratis|free|^£$|^€$/i.test(p) || (!!p && !/££/.test(p)); }
function dcRomantic(v) { return /romant|rooftop|terrazz|terrace|vista|view|cocktail|wine|vino|candle|candel|jazz|tramonto|sunset|luci|lights/i.test(dcText(v)) || /£££/.test(String((v.pl && v.pl.p) || '')); }
// le tappe: quali tipi, in che ordine. 2 ore = una cosa sola fatta bene + un dolce/drink; la sera = drink → cena → dopo; la giornata = fuori → pranzo → drink
function dcShape(t) { return t === '2h' ? ['cibo', 'drink'] : t === 'giorno' ? ['fare', 'cibo', 'drink'] : ['drink', 'cibo', 'fare']; }
// v374 · memoria: i posti proposti con «Facciamolo» non tornano per 30 giorni, e nemmeno quelli già nei vostri piani
function dcMem() { var o = get('dcmem', {}), now = Date.now(), n = {}; Object.keys(o).forEach(function (k) { if (now - o[k] < 30 * 864e5) n[k] = o[k]; }); return n; }
function dcInPlans(v) { var n = String(v.pl.n || '').toLowerCase(); return !!n && ideas.some(function (i) { return !i.d && String(i.p || '').toLowerCase().indexOf(n) >= 0; }); }
function dcPick(t, m, loose) {
  var mem = loose ? {} : dcMem();
  var P = dcPool().filter(function (v) { return loose || (!mem[v.id] && !dcInPlans(v)); }), PF = typeof ogTaste === 'function' ? ogTaste() : null, wet = typeof ogWet === 'function' && ogWet(t !== 'giorno');
  P = P.filter(function (v) { return !(PF && ogBlocked(v, PF)) && !v.au; });
  if (wet) P = P.filter(function (v) { return !DC_OUT.test(dcText(v)); }); // con la pioggia niente all'aperto
  if (t !== 'giorno') P = P.filter(function (v) { return v.k !== 'fare' || ogNight(v); }); // la sera: niente parchi o mercati
  if (m === 'economico') P = P.filter(dcCheap);
  var score = function (v) { var s = Math.random(); if (m === 'romantico' && dcRomantic(v)) s += 2; if (m === 'divertente' && ideaWild(v.t, v.wd)) s += 2; if (DC.seen[v.id]) s -= 3; return s; };
  var out = [], area = '';
  dcShape(t).forEach(function (k) {
    var L = P.filter(function (v) { return v.k === k && out.indexOf(v) < 0; }); if (!L.length) return;
    L.sort(function (a, b) { var x = score(b) + (area && b.pl.a === area ? 1.5 : 0), y = score(a) + (area && a.pl.a === area ? 1.5 : 0); return x - y; }); // vicini tra loro: stessa zona prima
    var v = L[0]; out.push(v); if (!area) area = v.pl.a || '';
  });
  out.forEach(function (v) { DC.seen[v.id] = 1; });
  if (out.length < 2 && !loose) { var p2 = dcPick(t, m, true); if (p2) p2.loose = 1; return p2; } // mai una schermata vuota: se avete già provato tutto, ripropongo anche posti già visti, e lo dico
  return out.length >= 2 ? out : null;
}
function dcDefT() { var h = new Date().getHours(), wd = new Date().getDay(); return (wd === 0 || wd === 6) && h < 13 ? 'giorno' : h >= 17 ? 'sera' : '2h'; }
function decidiOpen() {
  if (!isLon(cityGet() || 'Londra')) { ask('🎲 ' + LXT(ogDecLbl()), LXT('Per ora Tito sa decidere solo a Londra: lì ogni posto è verificato. Arriva presto anche nella vostra città.')); return; }
  if (dcPool().length < 6 && !decidiOpen.wait) { decidiOpen.wait = 1; poolLoad(false, function () { decidiOpen.wait = 0; decidiOpen(); }, function () { decidiOpen.wait = 0; ask('🎲 ' + LXT(ogDecLbl()), LXT('Adesso non riesco a caricare i posti. Riprova tra poco.')); }); return; } // il serbatoio non è ancora sul telefono: lo prendo e riapro
  decidiOpen.wait = 0; track('decidi-apri'); DC.t = DC.t || dcDefT(); DC.m = DC.m || 'romantico';
  var M = $('dcM'); if (M) M.remove(); M = el('div', 'mod open dcm'); M.id = 'dcM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card dcc'); M.appendChild(C); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  var hd = el('div', 'dch'); if (titoOn()) hd.appendChild(titoSvg('tmini')); hd.appendChild(el('h2', null, LXT('Decido io per voi'))); C.appendChild(hd);
  var row = function (opts, key) { var R = el('div', 'dcr'); opts.forEach(function (o) { var b = el('button', 'dcch' + (DC[key] === o[0] ? ' on' : ''), o[1] + ' ' + LXT(o[2])); b.type = 'button'; b.setAttribute('aria-pressed', String(DC[key] === o[0])); b.onclick = function () { DC[key] = o[0]; track('decidi-' + o[0]); [].forEach.call(R.children, function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); draw(); }; R.appendChild(b); }); return R; };
  C.appendChild(row([['2h', '⏱️', '2 ore'], ['sera', '🌙', 'Tutta la sera'], ['giorno', '☀️', 'Una giornata']], 't'));
  C.appendChild(row([['romantico', '💕', 'Romantico'], ['divertente', '🤪', 'Divertente'], ['economico', '💷', 'Spendendo poco']], 'm'));
  var B = el('div', 'dcb'); C.appendChild(B);
  var draw = function () {
    B.textContent = ''; var p = dcPick(DC.t, DC.m); DC.cur = p;
    if (!p) { B.appendChild(el('p', 'hint', LXT('Con queste scelte non trovo abbastanza posti verificati. Provate un’altra combinazione.'))); return; }
    var wet = typeof ogWet === 'function' && ogWet(DC.t !== 'giorno');
    B.appendChild(el('p', 'dcl', '✨ ' + LXT('Il vostro piano') + (wet ? ' · ☔ ' + LXT('tutto al chiuso') : '')));
    if (p.loose) B.appendChild(el('p', 'hint', LXT('Avete già provato quasi tutto qui: ripropongo anche qualche posto già visto.')));
    p.forEach(function (v, i) {
      var S = el('div', 'dcs'); S.appendChild(el('span', 'dcn', String(i + 1)));
      var tx = el('div'); tx.appendChild(el('b', null, v.pl.n)); tx.appendChild(el('small', null, ['📍 ' + (v.pl.a || 'London'), ogTipo(v.pl), /^gratis$/i.test(v.pl.p || '') ? LXT('Gratis') : v.pl.p].filter(Boolean).join(' · '))); S.appendChild(tx);
      var vb = el('button', 'dcv', '▶'); vb.type = 'button'; vb.setAttribute('aria-label', LXT('Guarda il video')); vb.onclick = function () { ogView(p.map(function (z) { return ogLV(z, 'London'); }), i); track('decidi-video'); }; S.appendChild(vb);
      B.appendChild(S);
    });
    var A = el('div', 'dca'), go = el('button', 'btn go', '👍 ' + LXT(ogDuo() ? 'Facciamolo' : 'Lo voglio')), re = el('button', 'btn-o', '🔀 ' + LXT('Un’altra idea'));
    go.type = re.type = 'button'; re.onclick = function () { track('decidi-altra'); draw(); };
    go.onclick = function () { if (typeof ogFull === 'function' && ogFull()) { ogFullMsg(); return; } dcGo(p); M.remove(); };
    A.appendChild(go); A.appendChild(re); B.appendChild(A);
  };
  var ft = el('button', 'lnk dcx', LXT('Chiudi')); ft.type = 'button'; ft.onclick = function () { M.remove(); };
  draw(); C.appendChild(ft); document.body.appendChild(M);
}
// il piano diventa una proposta normale: l'altra persona lo trova in «Tocca a te» e risponde Sì / Altro giorno / No
function dcGo(p) {
  var names0 = p.map(function (v) { return v.pl.n; }), title = clean(names0.join(' → '), 90), v = {}; v[me.name] = 1;
  var id = 'dc' + p.map(function (x) { return String(x.id).slice(-4); }).join('').replace(/[^\w]/g, '').slice(0, 24);
  ideaAct({ t: 'idea', a: 'add', i: { id: id, k: p[0].k === 'fare' ? 'esperienza' : 'cibo', p: title, o: 'https://www.youtube.com/shorts/' + p[0].id, ts: Date.now(), v: v, q: '' } });
  var mem = dcMem(); p.forEach(function (x) { mem[x.id] = Date.now(); }); put('dcmem', mem); // non tornano per 30 giorni
  track('decidi-facciamolo'); try { ogSaid(ogDuo(), title); } catch (e) {}
}
function ogDecBtn() { var b = el('button', 'ogdec', '🎲 ' + LXT(ogDecLbl())); b.type = 'button'; b.appendChild(el('small', null, LXT(ogIoSolo() ? 'un piano solo, in un tocco' : 'un piano solo, in due tocchi'))); b.onclick = decidiOpen; return b; }
