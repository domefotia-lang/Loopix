/* ---- 📚 La libreria: i tuoi Reel con le tue etichette (🤖 AI, 🏗️ Lavoro, ⚽ Calcio…), per ritrovarli subito.
   Le etichette sono tue e restano su questo telefono (non si mandano a nessuno). Quando arriva un Reel, Reelta ne propone una
   dal testo che ha (commento, riassunto, scheda dell'AI): un tocco per confermarla o cambiarla.
   E al primo avvio una domanda sola: «Devo decidere qualcosa» o «Salvo Reel e poi non li ritrovo» → si apre sulla schermata giusta. ---- */
var ETI_BASE = [
  ['cibo', '🍝', 'Cibo', /ricett|recipe|ristorant|restaurant|food|cucina|pizza|pasta|sushi|brunch|street food|cena|pranzo/i],
  ['viaggi', '✈️', 'Viaggi', /travel|viaggi|hotel|volo|flight|weekend a|trip|vacanz|holiday|spiaggia|beach/i],
  ['ridere', '😂', 'Divertimento', /funny|divertent|\blol\b|meme|comedy|ridere|scherzo|prank|😂|🤣/i],
  ['film', '🎬', 'Film e serie', /\bfilm\b|serie tv|tv series|\bseries\b|movie|cinema|netflix|prime video|disney\+|trailer|episod|stagione|season|lord of the rings|marvel|star wars/i],
  ['fare', '🎟️', 'Da fare', /mostra|concerto|concert|evento|event|museum|museo|teatro|theatre|spettacolo|festival|mercatin|market/i],
  ['comprare', '🛍️', 'Da comprare', /amazon|unboxing|review|recensione|gadget|best buy|da comprare|prodotto|offerta|deal/i],
  ['sport', '💪', 'Allenamento', /workout|allenament|gym|palestra|fitness|esercizi|running|corsa|yoga/i],
  ['calcio', '⚽', 'Calcio', /calcio|football|soccer|\bgol\b|\bgoal\b|serie a|premier league|champions|pallone|partita/i],
  ['ai', '🤖', 'AI', /\b(ai|a\.i\.|chatgpt|gpt|claude|gemini|openai|intelligenza artificiale|artificial intelligence|machine learning|prompt)\b/i],
  ['lavoro', '🏗️', 'Lavoro', /costruz|cantier|edil|construction|builder|building site|carpent|muratore|cemento|concrete|architett|ristrutturaz|renovat/i]
];
function etiDefs() { try { var a = JSON.parse(localStorage.getItem(LSG + 'etl') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function etiMap() { try { var o = JSON.parse(localStorage.getItem(LSG + 'eti') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function etiSave(defs, map) { try { if (defs) localStorage.setItem(LSG + 'etl', JSON.stringify(defs.slice(0, 40))); if (map) localStorage.setItem(LSG + 'eti', JSON.stringify(map)); } catch (e) {} }
function etiDef(id) { return etiDefs().filter(function (d) { return d.id === id; })[0] || null; }
function etiText(r) { var x = r.aiX || {}; return [r.c, r.s, x.p, x.o, r.u, r.ti].filter(Boolean).join(' '); }
// la proposta: una delle etichette tue che il testo nomina, altrimenti una di quelle di base
function etiGuess(r) {
  var t = etiText(r); if (!t) { var K0 = shelfFromCat((r.aiX || {}).k); return K0 ? etiBase(K0) : null; }
  var mine = etiDefs().filter(function (d) { return d.n && t.toLowerCase().indexOf(d.n.toLowerCase()) >= 0; })[0]; if (mine) return { id: mine.id, e: mine.e, n: mine.n };
  for (var i = 0; i < ETI_BASE.length; i++) if (ETI_BASE[i][3].test(t)) return etiBase(ETI_BASE[i][0]);
  // altrimenti la categoria che l'AI ha già riconosciuto (cibo, viaggio, da comprare…)
  var K = { cibo: 'cibo', ricetta: 'cibo', viaggio: 'viaggi', compra: 'comprare', esperienza: 'fare' }[(r.aiX || {}).k];
  return K ? etiBase(K) : null;
}
function etiBase(id) { for (var i = 0; i < ETI_BASE.length; i++) if (ETI_BASE[i][0] === id) { var mine = etiDef(id); return mine ? { id: id, e: mine.e, n: mine.n } : { id: id, e: ETI_BASE[i][1], n: LXT(ETI_BASE[i][2]), base: 1 }; } return null; }
function etiOf(r) { var id = etiMap()[r.id]; return id ? etiDef(id) : null; }
function etiSet(rid, lab) {
  var defs = etiDefs(), map = etiMap();
  if (!lab) delete map[rid];
  else { if (!defs.some(function (d) { return d.id === lab.id; })) defs.push({ id: lab.id, e: lab.e, n: clean(lab.n, 24) }); map[rid] = lab.id; }
  etiSave(defs, map); track(lab ? 'libreria-etichetta' : 'libreria-togli');
}
// il pulsante sull'intestazione del Reel: la sua etichetta, o la proposta con «?»
function etiBtn(r) {
  var b = el('button', 'etib'); b.type = 'button';
  var draw = function () { var l = etiOf(r), g = l ? null : etiGuess(r); b.className = 'etib' + (l ? ' on' : g ? ' sug' : ''); b.textContent = l ? l.e + ' ' + l.n : g ? g.e + ' ' + g.n + '?' : '🏷️ ' + LXT('Etichetta'); b.setAttribute('aria-label', l ? LXT('Etichetta') + ': ' + l.n : LXT('Aggiungi un’etichetta')); };
  b.onclick = function () { etiPick(r, draw); }; draw(); return b;
}
// scegliere (o creare) l'etichetta: la proposta in cima, poi le tue, poi «Nuova»
function etiPick(r, done) {
  var cur = etiOf(r), g = cur ? null : etiGuess(r);
  var M = el('div', 'etim'); M.id = 'etiM'; var box = el('div', 'etibx'); M.appendChild(box);
  box.appendChild(el('h3', null, '🏷️ ' + LXT('In quale scaffale lo metti?')));
  box.appendChild(el('p', 'refn etipv', '🔒 ' + LXT('Le etichette sono visibili solo sul tuo telefono.')));
  var close = function () { M.remove(); if (done) done(); try { render(); } catch (e) {} };
  M.onclick = function (e) { if (e.target === M) close(); };
  var w = el('div', 'xex'), add = function (lab, cls) { var c = el('button', 'chip' + (cls ? ' ' + cls : ''), lab.e + ' ' + lab.n); c.type = 'button'; c.setAttribute('aria-pressed', String(!!(cur && cur.id === lab.id))); c.onclick = function () { etiSet(r.id, lab); close(); }; w.appendChild(c); };
  if (g) add(g, 'etisug');
  etiDefs().forEach(function (d) { if (!g || d.id !== g.id) add(d); });
  ETI_BASE.forEach(function (b) { if (etiDefs().some(function (d) { return d.id === b[0]; }) || (g && g.id === b[0])) return; add({ id: b[0], e: b[1], n: LXT(b[2]) }, 'etibase'); });
  box.appendChild(w);
  var nr = el('div', 'afr'), ne = el('input'), nn = el('input'), nb = el('button', 'btn sm', LXT('Crea')); ne.type = nn.type = 'text'; ne.maxLength = 4; ne.value = '📌'; ne.className = 'etie'; ne.setAttribute('aria-label', 'Emoji'); nn.maxLength = 24; nn.placeholder = LXT('Nuova etichetta: es. Serie TV'); nn.id = 'etiNew'; nb.type = 'button';
  nb.onclick = function () { var n = clean(nn.value, 24); if (n.length < 2) { nn.focus(); return; } etiSet(r.id, { id: 'u' + uid(6), e: clean(ne.value, 4) || '📌', n: n }); close(); };
  nn.onkeydown = function (e) { if (e.key === 'Enter') nb.click(); };
  nr.appendChild(ne); nr.appendChild(nn); nr.appendChild(nb); box.appendChild(nr);
  if (cur) { var rm = el('button', 'lnk', LXT('Togli l’etichetta')); rm.type = 'button'; rm.onclick = function () { etiSet(r.id, null); close(); }; box.appendChild(rm); }
  document.body.appendChild(M); try { nn.blur(); } catch (e) {}
}
// i filtri della libreria (sopra il feed): le tue etichette con quanti Reel, e la ricerca nei tuoi Reel
var libQ = '';
function libChips(vis, F) {
  var map = etiMap(), cnt = {}; vis.forEach(function (r) { var id = map[r.id]; if (id) cnt[id] = (cnt[id] || 0) + 1; });
  etiDefs().forEach(function (d) { if (cnt[d.id]) F.push(['l:' + d.id, d.e + ' ' + d.n + ' ' + cnt[d.id]]); });
}
function shelfFromCat(k) { return { cibo: 'cibo', ricetta: 'cibo', viaggio: 'viaggi', compra: 'comprare', esperienza: 'fare' }[k] || ''; }
// lo scaffale di un Reel: l'etichetta che gli hai dato tu (vince sempre, anche quelle di prima), altrimenti la categoria dell'AI
function shelfOf(r) { var id = etiMap()[r.id]; if (id) return id; var k = (r.aiX && r.aiX.k) || ''; if (!shelfFromCat(k)) { try { k = r.c ? guessKind(r.c) : ''; } catch (e) { k = ''; } } return shelfFromCat(k); }
function shelfInfo(id) { var d = etiDef(id); if (d) return d; var b = etiBase(id); return b ? { id: id, e: b.e, n: b.n } : null; }
function shelvesOf(vis) { var cnt = {}, order = []; vis.forEach(function (r) { var id = shelfOf(r); if (!id) return; if (!cnt[id]) order.push(id); cnt[id] = (cnt[id] || 0) + 1; }); return order.map(function (id) { var i = shelfInfo(id); return i ? { id: id, e: i.e, n: i.n, c: cnt[id] } : null; }).filter(Boolean).sort(function (a, b) { return b.c - a.c; }); }
function libFilter(vis, fv) {
  if (fv.indexOf('l:') === 0) { var id = fv.slice(2); return vis.filter(function (r) { return shelfOf(r) === id; }); }
  if (fv === 's' && libQ) { var q = libQ.toLowerCase(), map2 = etiMap(); return vis.filter(function (r) { var l = etiDef(map2[r.id]); return (etiText(r) + ' ' + r.n + ' ' + (l ? l.n : '')).toLowerCase().indexOf(q) >= 0; }); }
  return null;
}
function libSearch(onGo) {
  var r = el('div', 'libs'), i = el('input'); i.type = 'search'; i.id = 'libQ'; i.maxLength = 40; i.placeholder = '🔎 ' + LXT('Cerca nei tuoi Reel'); i.value = libQ; i.setAttribute('aria-label', LXT('Cerca nei tuoi Reel'));
  var t = 0; i.oninput = function () { clearTimeout(t); t = setTimeout(function () { libQ = clean(i.value, 40); onGo(libQ ? 's' : 'all'); setTimeout(function () { var j = $('libQ'); if (j) { j.focus(); try { j.setSelectionRange(j.value.length, j.value.length); } catch (e) {} } }, 0); }, 350); };
  r.appendChild(i); return r;
}
// 🚪 al primo avvio: cosa vuoi fare con Reelta? (decide su quale schermata si apre; l'altra resta a un tocco)
function scopoGet() { try { return localStorage.getItem(LSG + 'scopo') || ''; } catch (e) { return ''; } }
function scopoSet(v) { try { localStorage.setItem(LSG + 'scopo', v); } catch (e) {} }
function scopoAsk(force) {
  if (!force && (scopoGet() || (navigator.webdriver && !window.LX_TITO))) return false;
  var M = el('div', 'etim scopo'); M.id = 'scopoM'; var box = el('div', 'etibx'); M.appendChild(box);
  var hd = el('div', 'scph'); hd.appendChild(titoSvg('tbig hop')); hd.appendChild(el('h3', null, LXT('Cosa ti serve di più?'))); box.appendChild(hd);
  var pick = function (v) { scopoSet(v); track(v === 'lib' ? 'scopo-libreria' : 'scopo-cerca'); M.remove(); showPane(v === 'lib' ? 'main' : 'xpl'); if (v !== 'lib') setTimeout(function () { try { titoWelcome(); } catch (e) {} }, 600); if (v === 'lib') setTimeout(function () { try { titoOnce('lib', LXT('Su Instagram o TikTok tocca Condividi → Copia link, poi qui 📋 Incolla: lo metto io sullo scaffale giusto e lo ritrovi quando ti serve.')); } catch (e) {} }, 500); };
  [['cerca', '🔍', 'Devo decidere qualcosa', 'Dove andare, cosa regalare: chiedi a Tito.'], ['lib', '📚', 'Salvo Reel e poi non li ritrovo', 'Mandali qui: si mettono in ordine da soli.']].forEach(function (o) {
    var b = el('button', 'scpb'); b.type = 'button'; b.id = 'scopo-' + o[0]; b.appendChild(el('span', 'scpe', o[1])); var t = el('span', 'scpt'); t.appendChild(el('b', null, LXT(o[2]))); t.appendChild(el('span', null, LXT(o[3]))); b.appendChild(t); b.onclick = function () { pick(o[0]); }; box.appendChild(b);
  });
  box.appendChild(el('p', 'refn', LXT('Non è definitivo: in Reelta ci sono tutte e due, e passi dall’una all’altra con un tocco.')));
  document.body.appendChild(M); track('scopo-chiesto'); return true;
}

// 🧹 «Sistema i tuoi Reel»: tutti quelli senza etichetta in una lista, con la proposta pronta; un tocco ciascuno o tutte insieme
function libTodo(vis) { var map = etiMap(); return vis.filter(function (r) { return !map[r.id]; }); }
function libSort(vis) {
  var M = el('div', 'etim'); M.id = 'sortM'; var box = el('div', 'etibx'); M.appendChild(box);
  var close = function () { M.remove(); try { render(); } catch (e) {} }; M.onclick = function (e) { if (e.target === M) close(); };
  var draw = function () {
    box.textContent = ''; var todo = libTodo(vis), sug = todo.map(function (r) { return [r, etiGuess(r)]; });
    box.appendChild(el('h3', null, '🧹 ' + LXT('Sistema i tuoi Reel')));
    if (!todo.length) { box.appendChild(el('p', 'refn', '✓ ' + LXT('Tutto in ordine: ogni Reel ha la sua etichetta.'))); var ok = el('button', 'btn wide', LXT('Fatto')); ok.type = 'button'; ok.onclick = close; box.appendChild(ok); return; }
    var withS = sug.filter(function (x) { return x[1]; });
    if (withS.length) { var all = el('button', 'btn wide', '✓ ' + LXT('Accetta tutte le proposte') + ' (' + withS.length + ')'); all.type = 'button'; all.id = 'sortAll'; all.onclick = function () { withS.forEach(function (x) { etiSet(x[0].id, x[1]); }); track('libreria-tutte'); draw(); }; box.appendChild(all); }
    sug.slice(0, 40).forEach(function (x) {
      var r = x[0], g = x[1], row = el('div', 'srow'), t = (r.aiX && r.aiX.p) || r.c || r.s || ''; if (!t) { try { t = new URL(r.u).hostname.replace(/^www\./, ''); } catch (e) { t = 'Reel'; } }
      row.appendChild(el('span', 'srt', clean(t, 60)));
      if (g) { var c = el('button', 'chip etisug', g.e + ' ' + g.n); c.type = 'button'; c.onclick = function () { etiSet(r.id, g); draw(); }; row.appendChild(c); }
      var o = el('button', 'chip', g ? LXT('Altro…') : '🏷️ ' + LXT('Scegli')); o.type = 'button'; o.onclick = function () { M.style.display = 'none'; etiPick(r, function () { M.style.display = ''; draw(); }); }; row.appendChild(o);
      box.appendChild(row);
    });
  };
  draw(); document.body.appendChild(M); track('libreria-sistema');
}

// 📚 la vista completa della Libreria: cerca nei tuoi Reel, sistema quelli senza etichetta, tutti gli scaffali e i 🔖 Tenuti
function libOpen(vis, go) {
  put('libSeen', 1);
  var M = el('div', 'etim'); M.id = 'libM'; var box = el('div', 'etibx'); M.appendChild(box);
  var close = function () { M.remove(); }; M.onclick = function (e) { if (e.target === M) close(); };
  var lh = el('h3', null, '📚 ' + LXT('La tua libreria') + ' '); try { lh.appendChild(soloVoi()); } catch (e) {} box.appendChild(lh);
  if (!get('libHint', 0) && typeof titoOn === 'function' && titoOn()) { put('libHint', 1); var th = el('div', 'libtito'); th.appendChild(titoSvg('tmini')); th.appendChild(el('p', null, LXT('Qui ci sono i vostri Reel in ordine. Tocca uno scaffale per aprirlo, cerca per parola, o tocca «Sistema» per metterli a posto in un attimo.'))); box.appendChild(th); } // la prima volta Tito spiega in una riga
  var r = el('div', 'afr'), i = el('input'); i.type = 'search'; i.id = 'libQ'; i.maxLength = 40; i.placeholder = '🔎 ' + LXT('Cerca nei tuoi Reel'); i.value = libQ;
  var sb = el('button', 'btn sm', LXT('Cerca')); sb.type = 'button'; var doS = function () { libQ = clean(i.value, 40); close(); go(libQ ? 's' : 'all'); track('libreria-cerca'); }; sb.onclick = doS; i.onkeydown = function (e) { if (e.key === 'Enter') doS(); };
  r.appendChild(i); r.appendChild(sb); box.appendChild(r);
  var td = libTodo(vis).length; if (td) { var so = el('button', 'btn-o wide', '🧹 ' + LXT('Sistema i tuoi Reel') + ' (' + td + ')'); so.type = 'button'; so.id = 'libSort'; so.onclick = function () { close(); libSort(vis); }; box.appendChild(so); }
  var L = el('div', 'libl'), add = function (lab, n, v) { var b = el('button', 'libi'); b.type = 'button'; b.appendChild(el('span', null, lab)); b.appendChild(el('b', null, String(n))); b.onclick = function () { close(); go(v); }; L.appendChild(b); };
  add('🎬 ' + LXT('Tutti i Reel'), vis.length, 'all');
  var nk = vis.filter(function (x) { return keeps[x.id]; }).length; if (nk) add('🔖 ' + LXT('Tenuti'), nk, 'keep');
  shelvesOf(vis).forEach(function (x) { add(x.e + ' ' + x.n, x.c, 'l:' + x.id); });
  // ⭐ quello che hai salvato da Cerca (video e regali segreti): privato, resta su questo telefono e non va al cerchio
  var nS = 0, nG = 0; try { nS = savList().length; } catch (e) {} try { nG = rgList().length; } catch (e) {}
  if (nS + nG) { var ds = el('button', 'libi'); ds.type = 'button'; ds.id = 'libDaCerca'; ds.appendChild(el('span', null, '⭐ ' + LXT('Da Cerca (solo tuoi)'))); ds.appendChild(el('b', null, String(nS + nG))); ds.onclick = function () { close(); showPane('xpl'); setTimeout(function () { var t = $(nS ? 'xSav' : 'rgS'); if (!t && nG) { inspLoad('§regali'); t = $('rgS'); } if (t && t.scrollIntoView) try { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }, 250); track('libreria-dacerca'); }; L.appendChild(ds); }
  box.appendChild(L);
  var bt = el('button', 'lnk xbridge', '🔍 ' + LXT('Devi decidere qualcosa? Chiedi a Tito') + ' →'); bt.type = 'button'; bt.onclick = function () { track('ponte-tito'); close(); showPane('xpl'); setTimeout(function () { var q = $('inspQ'); if (q) q.focus(); }, 350); }; box.appendChild(bt);
  box.appendChild(el('p', 'refn', LXT('I Reel sono del cerchio; etichette e «Da Cerca» restano solo su questo telefono. Per cambiare un’etichetta tocca «🏷️» sotto il Reel.')))
  document.body.appendChild(M); track('libreria-apri');
}

// 🚪 la scelta iniziale sta nella schermata di ingresso (nome + cosa vuoi fare): niente finestra in più dopo
(function () {
  var c = $('sScC'), l = $('sScL'), g = $('go'); if (!c || !l || !g) return; var pick = 'cerca';
  var paint = function () { c.setAttribute('aria-pressed', String(pick === 'cerca')); l.setAttribute('aria-pressed', String(pick === 'lib')); };
  c.onclick = function () { pick = 'cerca'; paint(); }; l.onclick = function () { pick = 'lib'; paint(); };
  g.addEventListener('click', function () { if (!clean($('nm').value, 30)) return; scopoSet(pick); track(pick === 'lib' ? 'scopo-libreria' : 'scopo-cerca'); if (navigator.webdriver && !window.LX_TITO) return; setTimeout(function () { try { if (me && me.name) showPane(pick === 'lib' ? 'main' : 'xpl'); } catch (e) {} if (pick === 'lib') setTimeout(function () { try { titoOnce('lib', LXT('Su Instagram o TikTok tocca Condividi → Copia link, poi qui 📋 Incolla: lo metto io sullo scaffale giusto e lo ritrovi quando ti serve.')); } catch (e) {} }, 1200); }, 400); }, true);
})();
