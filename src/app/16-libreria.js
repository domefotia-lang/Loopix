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
  var draw = function () { var l = etiOf(r), g = l ? null : etiGuess(r); b.className = 'etib' + (l ? ' on' : g ? ' sug' : ''); b.textContent = ''; b.appendChild(el('span', 'ete', l ? l.e : g ? g.e : '🏷️')); b.appendChild(document.createTextNode(' ')); b.appendChild(el('span', 'etn', l ? l.n : g ? g.n + '?' : LXT('Etichetta'))); /* emoji e nome separati: sui telefoni stretti resta solo l'emoji */ b.setAttribute('aria-label', l ? LXT('Etichetta') + ': ' + l.n : LXT('Aggiungi un’etichetta')); };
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
// 🎟️ i due biglietti della scelta iniziale (giallo = Cerca & Piani, blu = la tua libreria): illustrati, nello stile di Tito
var SCOPO_ART = { cerca: '<svg viewBox="0 0 200 150" fill="none" stroke-linejoin="round" stroke-linecap="round"> <g transform="translate(8 26) rotate(-6 50 50)"> <path d="M34 84 L30 104 L20 106" stroke="#16151A" stroke-width="5"/><path d="M62 84 L66 104 L78 106" stroke="#16151A" stroke-width="5"/> <path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" transform="translate(5 5)" fill="#16151A"/> <path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" fill="#FFE27A" stroke="#16151A" stroke-width="4"/> <line x1="72" y1="22" x2="72" y2="78" stroke="#16151A" stroke-width="3" stroke-dasharray="5 5"/> <ellipse cx="32" cy="46" rx="6" ry="8" fill="#16151A"/><circle cx="34" cy="43" r="2.2" fill="#fff"/> <circle cx="22" cy="60" r="5" fill="#FF8A80" opacity=".8"/> <path d="M30 64 Q40 72 50 63" stroke="#16151A" stroke-width="4"/> <g><path d="M8 20 Q14 2 46 4 Q66 6 70 22 Z" fill="#B08A5A" stroke="#16151A" stroke-width="4"/><path d="M0 22 Q40 12 84 22 Q40 30 0 22Z" fill="#C9A26D" stroke="#16151A" stroke-width="4"/><path d="M12 18 Q40 12 68 18" stroke="#5E7A3A" stroke-width="5"/></g> <g transform="translate(58 46)"><path d="M18 18 L40 44" stroke="#16151A" stroke-width="13"/><path d="M18 18 L40 44" stroke="#8A5A36" stroke-width="7"/><circle r="22" fill="#DFF3FF" stroke="#16151A" stroke-width="5"/><circle r="22" fill="none" stroke="#9AA3AD" stroke-width="2" transform="scale(.82)"/><ellipse cx="-2" cy="0" rx="9" ry="12" fill="#16151A"/><circle cx="1" cy="-5" r="3.5" fill="#fff"/><path d="M-14 -10 Q-10 -16 -3 -17" stroke="#fff" stroke-width="3"/></g> </g> <g transform="translate(150 30)"><path d="M14 40 C4 26 0 20 0 14 A14 14 0 0 1 28 14 C28 20 24 26 14 40Z" fill="#FF5A3C" stroke="#16151A" stroke-width="3.5"/><circle cx="14" cy="14" r="5" fill="#fff" stroke="#16151A" stroke-width="3"/></g> <g transform="translate(150 86)"><rect x="0" y="10" width="34" height="26" rx="3" fill="#FF9BC4" stroke="#16151A" stroke-width="3.5"/><rect x="-3" y="4" width="40" height="9" rx="2" fill="#FF9BC4" stroke="#16151A" stroke-width="3.5"/><path d="M17 4 V36" stroke="#5B4BE6" stroke-width="5"/><path d="M17 4 C10 -6 4 0 10 4 Z M17 4 C24 -6 30 0 24 4 Z" fill="#5B4BE6" stroke="#16151A" stroke-width="2.5"/></g> </svg>', lib: '<svg viewBox="0 0 200 150" fill="none" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(2 40) scale(.72)"> <path d="M26 34 h34 l10 10 h62 a8 8 0 0 1 8 8 v74 a8 8 0 0 1 -8 8 h-106 a8 8 0 0 1 -8 -8 v-84 a8 8 0 0 1 8 -8z" fill="#E8A93A" stroke="#16151A" stroke-width="4"/> <g transform="translate(74 14) rotate(-14)"><rect x="0" y="0" width="34" height="44" rx="4" fill="#FF5A3C" stroke="#16151A" stroke-width="3.5"/><rect x="4" y="4" width="4" height="36" fill="#16151A" opacity=".25"/><rect x="26" y="4" width="4" height="36" fill="#16151A" opacity=".25"/><path d="M13 15 L23 22 L13 29 Z" fill="#fff" stroke="#16151A" stroke-width="2.5"/></g><g transform="translate(98 10) rotate(6)"><rect x="0" y="0" width="34" height="44" rx="4" fill="#2EC4B6" stroke="#16151A" stroke-width="3.5"/><rect x="4" y="4" width="4" height="36" fill="#16151A" opacity=".25"/><rect x="26" y="4" width="4" height="36" fill="#16151A" opacity=".25"/><path d="M13 15 L23 22 L13 29 Z" fill="#fff" stroke="#16151A" stroke-width="2.5"/></g><g transform="translate(116 22) rotate(18)"><rect x="0" y="0" width="34" height="44" rx="4" fill="#A99BFF" stroke="#16151A" stroke-width="3.5"/><rect x="4" y="4" width="4" height="36" fill="#16151A" opacity=".25"/><rect x="26" y="4" width="4" height="36" fill="#16151A" opacity=".25"/><path d="M13 15 L23 22 L13 29 Z" fill="#fff" stroke="#16151A" stroke-width="2.5"/></g> <path d="M24 62 h118 a8 8 0 0 1 8 9 l-8 60 a8 8 0 0 1 -8 7 h-104 a8 8 0 0 1 -8 -8 v-60 a8 8 0 0 1 2 -8z" transform="translate(5 5)" fill="#16151A"/> <path d="M24 62 h118 a8 8 0 0 1 8 9 l-8 60 a8 8 0 0 1 -8 7 h-104 a8 8 0 0 1 -8 -8 v-60 a8 8 0 0 1 2 -8z" fill="#FFD23F" stroke="#16151A" stroke-width="4"/> <ellipse cx="64" cy="92" rx="5.5" ry="7.5" fill="#16151A"/><ellipse cx="100" cy="92" rx="5.5" ry="7.5" fill="#16151A"/><circle cx="66" cy="89" r="2" fill="#fff"/><circle cx="102" cy="89" r="2" fill="#fff"/> <circle cx="52" cy="106" r="6" fill="#FF8A80" opacity=".8"/><circle cx="112" cy="106" r="6" fill="#FF8A80" opacity=".8"/> <path d="M72 104 Q82 116 92 104 Z" fill="#16151A" stroke="#16151A" stroke-width="3.5"/><path d="M77 110 Q82 113 87 110" stroke="#FF5A7A" stroke-width="3"/> </g> <g transform="translate(20 26) scale(.5)"><path d="M0 -14 Q2 -2 14 0 Q2 2 0 14 Q-2 2 -14 0 Q-2 -2 0 -14Z" fill="#FFD23F" stroke="#16151A" stroke-width="3"/></g> <g transform="translate(90 16) scale(1.02)"><path d="M34 84 L30 104 L20 106" stroke="#16151A" stroke-width="5" fill="none"/><path d="M62 84 L66 104 L78 106" stroke="#16151A" stroke-width="5" fill="none"/><g transform="rotate(6 50 50)"><circle cx="50" cy="8" r="9" fill="#5A3A2E" stroke="#16151A" stroke-width="3.5"/><path d="M42 6 Q50 0 58 6" stroke="#FFD23F" stroke-width="3" fill="none"/><path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" transform="translate(5 5)" fill="#16151A"/><path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" fill="#AFF5D2" stroke="#16151A" stroke-width="4"/><line x1="28" y1="22" x2="28" y2="78" stroke="#16151A" stroke-width="3" stroke-dasharray="5 5"/><path d="M36 17 Q48 30 60 17 Q70 26 82 18" fill="#5A3A2E" stroke="#16151A" stroke-width="3" stroke-linejoin="round"/><g class="tyeye"><ellipse cx="50" cy="45" rx="4.5" ry="6" fill="#16151A"/><ellipse cx="70" cy="45" rx="4.5" ry="6" fill="#16151A"/><circle cx="51.5" cy="43" r="1.7" fill="#fff"/><circle cx="71.5" cy="43" r="1.7" fill="#fff"/></g><path d="M44 38 l-3 -3 M64 38 l-3 -3" stroke="#16151A" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="46" r="9" fill="none" stroke="#16151A" stroke-width="3"/><circle cx="70" cy="46" r="9" fill="none" stroke="#16151A" stroke-width="3"/><path d="M59 46 L61 46" stroke="#16151A" stroke-width="3"/><circle cx="42" cy="60" r="4.5" fill="#FF7A8A" opacity=".8"/><circle cx="78" cy="60" r="4.5" fill="#FF7A8A" opacity=".8"/><path d="M54 62 q6 5 12 0" fill="none" stroke="#16151A" stroke-width="3.5" stroke-linecap="round"/><g class="typen" transform="rotate(-35 92 26)"><rect x="80" y="22" width="26" height="7" rx="1.5" fill="#FFD23F" stroke="#16151A" stroke-width="2.5"/><path d="M106 22 L114 25.5 L106 29Z" fill="#F4D3B0" stroke="#16151A" stroke-width="2.5" stroke-linejoin="round"/><rect x="76" y="22" width="5" height="7" fill="#FF9BC4" stroke="#16151A" stroke-width="2.5"/></g></g></g> </svg>' };
function scopoTicket(b, k) {
  b.classList.add('stk', k === 'lib' ? 'b' : 'y'); b.textContent = '';
  var O = k === 'lib' ? ['La mia libreria', 'Ritrovi qualsiasi cosa', 'Quel vestito, quella ricetta, quel posto: chiedilo e Tity lo ritrova nei tuoi Reel.'] : ['Cerca & Piani', 'Guarda prima di scegliere', 'Un posto, un regalo, una gita: chiedi a Tito e te lo fa vedere in video.'];
  b.appendChild(el('span', 'stg', LXT(O[0]))); var a = el('span', 'sta'); a.innerHTML = SCOPO_ART[k]; b.appendChild(a); b.appendChild(el('span', 'stp'));
  b.appendChild(el('b', null, LXT(O[1]))); b.appendChild(el('span', 'sts', LXT(O[2]))); return b;
}
// 🚪 al primo avvio: cosa vuoi fare con Reelta? (decide su quale schermata si apre; l'altra resta a un tocco)
function scopoGet() { try { return localStorage.getItem(LSG + 'scopo') || ''; } catch (e) { return ''; } }
function scopoSet(v) { try { localStorage.setItem(LSG + 'scopo', v); } catch (e) {} }
function scopoAsk(force) {
  if (!force && (scopoGet() || (navigator.webdriver && !window.LX_TITO))) return false;
  var M = el('div', 'scopo2'); M.id = 'scopoM'; var W = el('div', 'stw'); M.appendChild(W); var done = false;
  var pick = function (v) { scopoSet(v); track(v === 'lib' ? 'scopo-libreria' : 'scopo-cerca'); M.remove(); showPane(v === 'lib' ? 'main' : 'xpl'); if (v !== 'lib') setTimeout(function () { try { titoWelcome(); } catch (e) {} }, 600); if (v === 'lib') setTimeout(function () { try { titoOnce('lib', LXT('Su Instagram o TikTok tocca Condividi → Copia link, poi qui 📋 Incolla: lo metto io sullo scaffale giusto e lo ritrovi quando ti serve.')); } catch (e) {} }, 500); };
  ['cerca', 'lib'].forEach(function (k) {
    var b = el('button'); b.type = 'button'; b.id = 'scopo-' + k; scopoTicket(b, k);
    b.onclick = function () { if (done) return; done = true; if (navigator.webdriver) { pick(k); return; } try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} M.classList.add('pk-' + k); setTimeout(function () { pick(k); }, 520); };
    W.appendChild(b);
  });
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
      var yv = typeof ytIdOf === 'function' ? ytIdOf(r.u) : ''; if (yv) { var im = el('img', 'srth'); im.alt = ''; im.loading = 'lazy'; im.src = 'https://i.ytimg.com/vi/' + yv + '/mqdefault.jpg'; im.onerror = function () { var f = el('span', 'srth srte', '🎞️'); if (im.parentNode) im.parentNode.replaceChild(f, im); }; row.appendChild(im); } else row.appendChild(el('span', 'srth srte', '🎞️'));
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
  var lwN = get('libwhyN', 0); if (lwN < 2) { put('libwhyN', lwN + 1); } if (lwN < 2) box.appendChild(el('p', 'libwhy', LXT('Tutti i video che vi mandate, da TikTok, Instagram, Facebook, YouTube e WhatsApp, in un solo posto. Di solito non serve avere tutte le app.'))); // v376: il perché della Libreria, in una riga
  if (!get('libHint', 0) && typeof titoOn === 'function' && titoOn()) { put('libHint', 1); var th = el('div', 'libtito'); th.appendChild(titoSvg('tmini')); th.appendChild(el('p', null, LXT('Qui ci sono i vostri Reel in ordine. Tocca uno scaffale per aprirlo, cerca per parola, o tocca «Sistema» per metterli a posto in un attimo.'))); box.appendChild(th); } // la prima volta Tito spiega in una riga
  // 🎟️ stile Reelta: ricerca a pillola, «Sistema» è un biglietto giallo con Tito, gli scaffali sono adesivi colorati in griglia
  var r = el('div', 'libs2'), i = el('input'); i.type = 'search'; i.id = 'libQ'; i.maxLength = 40; i.placeholder = '🔎 ' + LXT('Cerca nei tuoi Reel'); i.value = libQ; i.setAttribute('aria-label', LXT('Cerca nei tuoi Reel'));
  var sb = el('button', 'libsb', '→'); sb.type = 'button'; sb.setAttribute('aria-label', LXT('Cerca')); var doS = function () { libQ = clean(i.value, 40); close(); go(libQ ? 's' : 'all'); track('libreria-cerca'); }; sb.onclick = doS; i.onkeydown = function (e) { if (e.key === 'Enter') doS(); };
  r.appendChild(i); r.appendChild(sb); box.appendChild(r);
  var td = libTodo(vis).length; if (td) { var so = el('button', 'libtk'); so.type = 'button'; so.id = 'libSort'; if (typeof titoOn === 'function' && titoOn()) so.appendChild(titoSvg('tmini')); else so.appendChild(el('span', 'libte', '🧹')); var st = el('span', 'libtt'); st.appendChild(el('b', null, LXT('Sistema i tuoi Reel'))); st.appendChild(el('small', null, td + ' ' + LXT('senza etichetta · ci penso io'))); so.appendChild(st); so.appendChild(el('span', 'libtn', '🧹')); so.onclick = function () { close(); libSort(vis); }; box.appendChild(so); }
  var COL = ['#FFD43B', '#7CF2B4', '#8FB8FF', '#FF9AA8', '#C9A7FF', '#FFB36B'], k = 0;
  var L = el('div', 'libg'), add = function (e, lab, n, v, id) { var b = el('button', 'libi libt'); b.type = 'button'; if (id) b.id = id; b.style.setProperty('--lc', COL[k % COL.length]); b.style.setProperty('--lr', ((k % 3) - 1) * 1.4 + 'deg'); k++; b.appendChild(el('span', 'libe', e)); b.appendChild(el('span', 'libn', lab)); b.appendChild(el('b', null, String(n))); b.onclick = typeof v === 'function' ? v : function () { close(); go(v); }; L.appendChild(b); return b; };
  add('🎬', LXT('Tutti i Reel'), vis.length, 'all');
  var nk = vis.filter(function (x) { return keeps[x.id]; }).length; if (nk) add('🔖', LXT('Tenuti'), nk, 'keep');
  shelvesOf(vis).forEach(function (x) { add(x.e, x.n, x.c, 'l:' + x.id); });
  // ⭐ quello che hai salvato da Cerca (video e regali segreti): privato, resta su questo telefono e non va al cerchio
  var nS = 0, nG = 0; try { nS = savList().length; } catch (e) {} try { nG = rgList().length; } catch (e) {}
  if (nS + nG) add('⭐', LXT('Da Cerca (solo tuoi)'), nS + nG, function () { close(); showPane('xpl'); setTimeout(function () { var t = $(nS ? 'xSav' : 'rgS'); if (!t && nG) { inspLoad('§regali'); t = $('rgS'); } if (t && t.scrollIntoView) try { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }, 250); track('libreria-dacerca'); }, 'libDaCerca');
  box.appendChild(L);
  var bt = el('button', 'xbridge libask'); bt.type = 'button'; bt.appendChild(el('span', null, '🔍')); bt.appendChild(el('span', null, LXT('Devi decidere qualcosa? Chiedi a Tito') + ' →')); bt.onclick = function () { track('ponte-tito'); close(); showPane('xpl'); setTimeout(function () { var q = $('inspQ'); if (q) q.focus(); }, 350); }; box.appendChild(bt);
  box.appendChild(el('p', 'refn libnote', '🔒 ' + LXT('Etichette e «Da Cerca» restano solo su questo telefono. Per cambiare etichetta: 🏷️ sotto il Reel.')));
  document.body.appendChild(M); track('libreria-apri');
}

// 🚪 la scelta iniziale sta nella schermata di ingresso (nome + cosa vuoi fare): niente finestra in più dopo
(function () {
  var c = $('sScC'), l = $('sScL'), g = $('go'); if (!c || !l || !g) return; var pick = 'cerca';
  if (OGGI_ON) { var sb = $('scopoBox'); if (sb) sb.hidden = true; } // v330: si entra sempre in Oggi, niente scelta «Cerca o Libreria»
  scopoTicket(c, 'cerca'); scopoTicket(l, 'lib'); c.parentNode.classList.add('stw');
  var paint = function () { c.setAttribute('aria-pressed', String(pick === 'cerca')); l.setAttribute('aria-pressed', String(pick === 'lib')); };
  c.onclick = function () { pick = 'cerca'; paint(); }; l.onclick = function () { pick = 'lib'; paint(); };
  g.addEventListener('click', function () { if (!clean($('nm').value, 30)) return; scopoSet(pick); track(pick === 'lib' ? 'scopo-libreria' : 'scopo-cerca'); if (navigator.webdriver && !window.LX_TITO) return; setTimeout(function () { try { if (me && me.name) showPane(OGGI_ON ? 'oggi' : pick === 'lib' ? 'main' : 'xpl'); } catch (e) {} if (pick === 'lib') setTimeout(function () { try { titoOnce('lib', LXT('Su Instagram o TikTok tocca Condividi → Copia link, poi qui 📋 Incolla: lo metto io sullo scaffale giusto e lo ritrovi quando ti serve.')); } catch (e) {} }, 1200); }, 400); }, true);
})();
