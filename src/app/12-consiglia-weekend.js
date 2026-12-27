/* ---- consiglia Reelta: l'app a un'altra coppia, che crea il suo cerchio ---- */
// data di arrivo in Reelta: decide quali traguardi valgono per questo telefono (i primi tengono i più facili)
(function () { try { if (!localStorage.getItem(LSG + 'since')) localStorage.setItem(LSG + 'since', String(Date.now())); } catch (e) {} })();
function refCode() {
  try { var c = localStorage.getItem(LSG + 'ref'); if (c && /^R-[A-Z2-9]{6}$/.test(c)) return c;
    var A = 'ABCDEFGHJKMNPQRSTVWXYZ23456789', u = crypto.getRandomValues(new Uint8Array(6)); c = 'R-'; for (var i = 0; i < 6; i++) c += A.charAt(u[i] % A.length);
    localStorage.setItem(LSG + 'ref', c); return c; } catch (e) { return ''; }
}
// «Consiglia Reelta»: prima si sceglie la lingua di chi lo riceve (testo, pagina e anteprima di WhatsApp nella stessa lingua)
function recommend() {
  $('actT').textContent = '🌍 ' + LXT('In che lingua lo mandi?'); $('actP').textContent = LXT('Il messaggio e l’anteprima arrivano in questa lingua.');
  var B = $('actB'); B.textContent = ''; var w = el('div', 'ogc');
  [['it', '🇮🇹 Italiano'], ['en', '🇬🇧 English'], ['es', '🇪🇸 Español']].forEach(function (x) { var b = el('button', 'chip', x[1]); b.type = 'button'; b.dataset.l = x[0]; b.setAttribute('aria-pressed', String(invLang() === x[0])); b.onclick = function () { $('actM').classList.remove('open'); recommendGo(x[0]); }; w.appendChild(b); });
  B.appendChild(w); $('actX').onclick = function () { $('actM').classList.remove('open'); }; $('actM').classList.add('open');
}
function recommendGo(lg) {
  try { lsSet(LSG + 'invLang', lg); } catch (e) {}
  var c = refCode(), url = homeUrl() + 'scopri' + (lg === 'en' || lg === 'es' ? '-' + lg : '') + '.html' + (c ? '?r=' + c : '');
  var T = lg === 'it' ? String : (window.LX_TL ? function (x) { return window.LX_TL(x, lg); } : (window.LX_T || String));
  var txt = T('Ti consiglio Reelta: chiedi cosa comprare, dove mangiare o cosa fare e ti mostra video veri, poi decidete insieme. Senza account: ') + url;
  track('consiglia-' + lg);
  if (navigator.share) { navigator.share({ text: txt }).catch(function () {}); return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
}
var KINDS = { viaggio: '✈️ Un posto', compra: '🛍️ Da comprare', cibo: '🍝 Da mangiare', esperienza: '🎟️ Da fare', ricetta: '👨‍🍳 Ricetta', altro: '💡 Idea' };
var KPH = {
  viaggio: ['Dove? (es. Lisbona)', 'Quando? (es. a maggio)'],
  compra: ['Cosa? (es. BMW i7, borsa Zara)', 'Budget o nota (es. max 500 €)'],
  cibo: ['Dove o cosa? (es. Sushi Ko, carbonara)', 'Nota (facoltativa)'],
  esperienza: ['Cosa? (es. concerto, spa, escape room)', 'Quando? (facoltativo)'],
  ricetta: ['Quale piatto? (es. tiramisù)', 'Nota (facoltativa)'],
  altro: ['Cosa? (es. idea regalo)', 'Nota (facoltativa)']
};
var KSUG = { viaggio: 'Sembra un posto: lo mettiamo in ✈️ Un posto?', compra: 'Sembra una cosa da comprare: la mettiamo in 🛍️ Da comprare?', cibo: 'Sembra un posto dove mangiare: lo mettiamo in 🍝 Da mangiare?', esperienza: 'Sembra una cosa da fare: la mettiamo in 🎟️ Da fare?', ricetta: 'Sembra una ricetta: la mettiamo in 👨‍🍳 Ricetta?' };
// riconoscimento leggero, tutto sul telefono: nessun dato esce
var KWORDS = {
  ricetta: 'ricetta|recipe|receta|fatto in casa|fatta in casa|homemade|tiramis|lasagn|biscott|cheesecake|pancake|plumcake|crostata|torta',
  compra: 'bmw|mercedes|audi|porsche|ferrari|lamborghini|tesla|fiat|alfa romeo|maserati|volkswagen|vw|toyota|honda|ford|jeep|land rover|range rover|volvo|kia|hyundai|bentley|rolls|mini cooper|peugeot|renault|citro[eë]n|byd|cupra|seat|skoda|dacia|apple|iphone|ipad|macbook|airpods|samsung|galaxy|xiaomi|sony|playstation|ps5|xbox|nintendo|dyson|ikea|zara|h&m|nike|adidas|puma|new balance|gucci|prada|louis vuitton|chanel|dior|herm[eè]s|rolex|omega|cartier|swatch|ray-?ban|lego|sephora|thermomix|nespresso|de.?longhi|smeg|kitchenaid|uniqlo|gopro|dji|canon|nikon|vespa|ducati|yamaha|kawasaki|harley|moncler|stone island|north face|birkenstock|crocs|converse|vans|armani|versace|fendi|bulgari|pandora|swarovski|tiffany|garmin|bose|jbl|sonos|philips|divano|scarpe|sneakers|borsa|orologio|profumo|giacca|smartphone|macchina|auto|moto|e-?bike|bici|car|shoes|bag|watch|coche|zapatos|bolso',
  cibo: 'ristorante|pizzeria|pizza|sushi|trattoria|osteria|bistrot|brunch|gelat|pasticceria|burger|ramen|restaurant|caf[eéè]|aperitivo|cocktail|steakhouse|kebab|tapas|restaurante|street food',
  esperienza: 'concert|spa|muse|escape|mostra|teatro|cinema|parco|festival|corso|lezione|tour|partita|stadio|show|massaggio|terme|karaoke|bowling|kart|paracadut|immersion|surf|sci|yoga|workshop|crociera',
  viaggio: 'lisbo|porto|madrid|barcel|sivigli|sevill|valencia|parigi|paris|londra|london|londres|roma|rome|milano|milan|napoli|naples|firenze|florence|venezia|venice|torino|bologna|palermo|catania|bari|sicilia|sardegna|puglia|calabria|toscana|amalfi|positano|capri|ischia|cinque terre|dolomiti|como|garda|berlin|amsterdam|praga|prague|vienna|budapest|atene|athens|santorini|mykonos|creta|istanbul|dubai|new york|miami|los angeles|tokyo|kyoto|bali|thailand|bangkok|phuket|maldive|mauritius|zanzibar|marrakech|egitto|sharm|ibiza|mallorca|maiorca|tenerife|canarie|island|norveg|norway|svizzera|switzerland|zermatt|copenaghen|stoccolma|dublin|edimburgo|croazia|dubrovnik|spalato|malta|montenegro|albania|grecia|greece|spagna|spain|portogallo|portugal|francia|france|germania|giappone|japan|messico|mexico|tulum|cancun|caraibi|cuba|brasile|rio|australia|sydney|singapore|hong kong|seoul|corea|vietnam|india|sri lanka|safari|kenya|sudafrica|cape town|spiaggia|beach|playa|isola|isla|montagna|mountain|lago|lake|hotel|resort|weekend'
};
function guessKind(t) {
  t = ' ' + String(t || '').toLowerCase() + ' ';
  var order = ['ricetta', 'compra', 'cibo', 'esperienza', 'viaggio'];
  for (var i = 0; i < order.length; i++) if (new RegExp('[^a-zà-ú](' + KWORDS[order[i]] + ')').test(t)) return order[i];
  return '';
}
function setKind(k) { if (!KPH[k]) k = 'altro'; /* v401: risposta dell'AI senza tipo */
  $('ik').value = k;
  if (aiLast && aiLast.k !== k && !$('iAi').classList.contains('busy')) { $('iAi').querySelector('b').textContent = '↻ ' + LXT('Cerca') + ' ' + LXT(KAI[k]) + ' ' + LXT('nel video'); $('iAi').querySelector('span').textContent = ''; }
  else if (aiLast && aiLast.k === k) { $('iAi').querySelector('b').textContent = '↻ ' + LXT('Un’altra idea'); $('iAi').querySelector('span').textContent = ''; }
  $('ikg').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.k === k)); });
  var ks = $('ikS'); ks.textContent = ''; ks.appendChild(document.createTextNode(window.LX_T ? LX_T(KINDS[k]) : KINDS[k])); ks.appendChild(el('i', 'ikv', '▾')); ks.setAttribute('aria-label', LXT('Tipo di piano') + ': ' + (window.LX_T ? LX_T(KINDS[k]) : KINDS[k]) + '. ' + LXT('Tocca per cambiarlo'));
  // 🛍️ da comprare → va nella lista regali (o tra i segreti, solo tuoi); il resto resta un piano
  var gift = k === 'compra'; $('iSec').hidden = !gift; $('iok').textContent = gift ? '🎁 ' + LXT('Aggiungi alla lista regali') : LXT('Salva il piano'); $('iok2').hidden = gift || !ideaRid;
  $('ip').placeholder = KPH[k][0]; $('io').placeholder = KPH[k][1];
  ideaSug();
}
function ideaSug() {
  var g = guessKind($('ip').value), b = $('iSg');
  if (g && g !== $('ik').value && KSUG[g]) { b.textContent = KSUG[g]; b.onclick = function () { setKind(g); $('ip').focus(); }; b.hidden = false; }
  else b.hidden = true;
}
var ideas = get('ideas', []), ifilter = 'tutte', ikind = '', ideaRid = '';
var FEEL = ['❤️', '😊', '😐', 'no'];
function cleanFN(f) { var o = {}, k = 0; if (f && typeof f === 'object') Object.keys(f).slice(0, 8).forEach(function (n) { var t = cleanT(f[n] || '', 120); if (t && clean(n, 30)) { o[clean(n, 30)] = t; k++; } }); return k ? o : undefined; } // v353: la frase del ricordo, cifrata come il resto
function cleanF(f) { var o = {}; if (f && typeof f === 'object') Object.keys(f).slice(0, 8).forEach(function (n) { if (FEEL.indexOf(f[n]) >= 0 && clean(n, 30)) o[clean(n, 30)] = f[n]; }); return o; }
function cleanV(v) { var o = {}; if (v && typeof v === 'object') Object.keys(v).slice(0, 8).forEach(function (n) { if (v[n] && clean(n, 30)) o[clean(n, 30)] = 1; }); return o; }
function normIdea(i, who) {
  if (!i || typeof i.id !== 'string' || i.id.length > 40) return null;
  var p = cleanT(i.p, 60); if (!p) return null;
  return { id: clean(i.id, 40), r: typeof i.r === 'string' ? clean(i.r, 40) : '', k: KINDS[i.k] ? i.k : 'altro', p: p, o: clean(i.o, 200), n: who || clean(i.n, 30) || 'Ospite', ts: +i.ts || Date.now(), v: cleanV(i.v), f: cleanF(i.f), d: !!i.d, w: /^\d{4}-\d{2}-\d{2}$/.test(i.w || '') ? i.w : '', q: clean(i.q || '', 60), u: /^https:\/\/[^\s<>"]{8,300}$/.test(i.u || '') ? String(i.u) : '', e: i.e ? 1 : undefined, wa: Math.max(0, +i.wa || 0) || undefined, da: Math.max(0, +i.da || 0) || undefined, fn: cleanFN(i.fn) };
}
function findIdea(id) { return ideas.filter(function (x) { return x.id === id; })[0]; }
function ideasChanged(rid) { try { var tkd = $('tkDay'); if (tkd && tkd._x && tkd.isConnected) tkd._draw(tkd._x); } catch (e) {}
  put('ideas', ideas); try { remSync(); } catch (e) {}
  if (tab === 'ideas' && $('ideas').classList.contains('show')) renderIdeas();
  var r = rid && find(rid); if (r) refresh(r);
}
/* ---- 🎁 La lista regali del cerchio: la vedete tutti, e chi compra segna «preso» così nessuno lo compra due volte.
   Passa sullo stesso canale (cifrato) dei piani. I regali per una persona del cerchio non entrano qui: restano sul telefono (sorpresa). ---- */
var gifts = get('gifts', []);
var GPER = [['bimbi', '🧸', 'Bimbi'], ['fam', '👪', 'Famiglia'], ['amici', '🤝', 'Amici'], ['casa', '🏡', 'Casa'], ['noi', '💑', 'Noi due']];
function normGift(g, who) {
  if (!g || typeof g.id !== 'string' || g.id.length > 40) return null;
  var t = clean(g.t, 80); if (!t) return null;
  return { id: clean(g.id, 40), t: t, per: GPER.some(function (x) { return x[0] === g.per; }) ? g.per : 'fam', r: typeof g.r === 'string' ? clean(g.r, 40) : '', n: who || clean(g.n, 30) || '?', ts: +g.ts || Date.now(), got: clean(g.got || '', 30), ga: Math.max(0, +g.ga || 0) || undefined };
}
function giftsChanged() { put('gifts', gifts); if ($('rgL')) rgShared($('inspL')); }
function applyGift(d, who) {
  if (d.a === 'gadd') {
    var g = normGift(d.g, who); if (!g || gifts.some(function (y) { return y.id === g.id; })) return null;
    gifts.push(g); if (gifts.length > 150) gifts.shift(); giftsChanged();
    if (g.n !== me.name && Date.now() - g.ts < 3 * 864e5) actLog('idea', g.n, '🎁 ' + g.t, '');
    return { t: 'idea', a: 'gadd', g: g };
  }
  var x = gifts.filter(function (y) { return y.id === d.id; })[0]; if (!x) return null;
  if (d.a === 'ggot') { var at = Math.min(+d.at || 0, Date.now() + 6e4); if (!at && who === me.name) at = Date.now(); if (at && (+x.ga || 0) > at) return null; x.got = d.on ? (who || clean(d.n, 30) || '?') : ''; if (at) x.ga = at; giftsChanged(); return { t: 'idea', a: 'ggot', id: x.id, on: !!d.on, at: at || undefined, n: x.got || undefined }; }
  if (d.a === 'gdel') { gifts = gifts.filter(function (y) { return y !== x; }); giftsChanged(); return { t: 'idea', a: 'gdel', id: x.id }; }
  return null;
}
function applyIdea(d, who) {
  if (/^g(add|got|del)$/.test(d.a || '')) return applyGift(d, who);
  if (d.a === 'qd') { try { return qdIn(d, who); } catch (e) { return null; } } // 💬 v375 la domanda del giorno
  if (d.a === 'giro') { try { return ogGiroIn(d, who); } catch (e) { return null; } } // 🔄 v340 «Altre idee» per tutti e due
  if (d.a === 'add') {
    var i = normIdea(d.i, who); if (!i) return null;
    var old = findIdea(i.id);
    if (old) { var was0 = isMatch(old); Object.keys(i.v).forEach(function (n) { old.v[n] = 1; }); if (i.u && !old.u) old.u = i.u; old.f = old.f || {}; Object.keys(i.f || {}).forEach(function (n) { if (!old.f[n]) old.f[n] = i.f[n]; }); if (i.d) old.d = true; if (i.e) old.e = 1; if (i.w && !old.w) old.w = i.w; ideasChanged(old.r); if (!was0 && isMatch(old)) matchIn(old); return who === me.name && i.v[me.name] ? { t: 'idea', a: 'vote', id: old.id, on: true, n: me.name } : null; } // v366: un sì ridato dopo averlo ritirato riarriva all'altra persona
    ideas.push(i); if (ideas.length > 200) ideas.shift();
    if (i.n !== me.name && Date.now() - (+i.ts || 0) < 3 * 864e5) actLog('idea', i.n, i.p, i.id);
    if (i.n !== me.name && !(tab === 'ideas' && $('ideas').classList.contains('show'))) { if (!OGGI_ON) { ideaSeen++; ideaTab(); } noteIn('idea', i.n, i.p); }
    ideasChanged(i.r); return { t: 'idea', a: 'add', i: i };
  }
  var x = findIdea(d.id); if (!x) return null;
  // 🙅 v366 · «No, grazie» arriva a chi ha proposto (prima il no restava solo sul tuo telefono e l'altra persona aspettava per sempre)
  if (d.a === 'nope' || d.a === 'unnope') { var nn = who || clean(d.n, 30); if (!nn) return null; x.no = x.no || {}; if (d.a === 'nope') { delete x.v[nn]; x.no[nn] = Date.now(); } else delete x.no[nn]; ideasChanged();
    if (d.a === 'nope' && nn !== me.name) { actLog('nope', nn, x.p, x.id); noteIn('idea', nn, '🙅 ' + LXT('non questa volta:') + ' «' + x.p + '»'); try { ogSoon(); } catch (e) {} }
    return { t: 'idea', a: d.a, id: x.id, n: nn }; }
  if (d.a === 'vote') { var n = who || clean(d.n, 30); if (!n) return null; var was = isMatch(x); if (d.on) { x.v[n] = 1; if (x.no) delete x.no[n]; } else delete x.v[n]; ideasChanged(); if (d.on && n !== me.name) actLog('vote', n, x.p, x.id); if (!was && isMatch(x)) { actLog('match', '', x.p, x.id); matchIn(x); } return { t: 'idea', a: 'vote', id: x.id, on: !!d.on, n: n }; }
  // giorno e «fatto»: vince la modifica più recente, uguale su tutti i telefoni anche se arrivano in ordine diverso (es. due offline)
  var at = Math.min(+d.at || 0, Date.now() + 6e4); if (!at && who === me.name) at = Date.now();
  if (d.a === 'when') { if (at && (+x.wa || 0) > at) return null; who = who || clean(d.n, 30); x.w = /^\d{4}-\d{2}-\d{2}$/.test(d.w || '') ? d.w : ''; if (at) x.wa = at; if (x.w && who && who !== me.name && OGGI_ON && !(tab === 'ideas' && $('ideas').classList.contains('show'))) { ideaSeen++; ideaTab(); } if (x.w && who && who !== me.name) actLog('when', who, x.p + ' · ' + new Date(x.w + 'T12:00').toLocaleDateString(window.LX_LANG === 'en' ? 'en-GB' : window.LX_LANG === 'es' ? 'es-ES' : 'it-IT', { weekday: 'short', day: 'numeric', month: 'short' }), x.id); ideasChanged(); return { t: 'idea', a: 'when', id: x.id, w: x.w, at: at || undefined, n: who || undefined }; }
  if (d.a === 'done') { if (at && (+x.da || 0) > at) return null; x.d = !!d.on; if (at) x.da = at; ideasChanged(); return { t: 'idea', a: 'done', id: x.id, on: x.d, at: at || undefined }; }
  // «com'è andata?» dopo la data del piano: ognuno risponde con un tocco; «non ci siamo andati» toglie la data, così si può riprogrammare
  if (d.a === 'feel') { var fn = who || clean(d.n, 30), fe = FEEL.indexOf(d.e) >= 0 ? d.e : ''; if (!fn || !fe) return null; x.f = x.f || {}; x.f[fn] = fe; var nt = fe !== 'no' ? cleanT(d.nt || '', 120) : ''; if (nt) { x.fn = x.fn || {}; x.fn[fn] = nt; } if (fe === 'no') { if (!Object.keys(x.f).some(function (k) { return x.f[k] !== 'no'; })) x.w = ''; } else x.d = true; ideasChanged(); if (fn !== me.name && fe !== 'no') noteIn('idea', fn, x.p + ' ' + fe); return { t: 'idea', a: 'feel', id: x.id, e: fe, n: fn, nt: nt || undefined }; }
  // 📸 la foto del ricordo: cifrata come quelle dei messaggi; ognuno la conserva nel proprio telefono
  if (d.a === 'pic') { var pa = cleanAtt(d.m); if (!pa) return null; x.ph = pa; x.d = true; if (who !== me.name) { try { mediaKeep(pa, false); } catch (e) {} } ideasChanged(); return { t: 'idea', a: 'pic', id: x.id, m: pa }; }
  // 🔔 v330 «Ricordaglielo»: chi aspetta manda un promemoria gentile; arriva solo a chi non ha ancora detto sì
  if (d.a === 'nudge') { var nzw = who || clean(d.n, 30); if (!nzw) return null; if (nzw !== me.name && !x.v[me.name]) { x.nz = Date.now(); put('ideas', ideas); noteIn('idea', nzw, '🔔 ' + LXT('ti aspetta su') + ' «' + x.p + '»'); try { ogSoon(); } catch (e) {} } return { t: 'idea', a: 'nudge', id: x.id, n: nzw }; }
  if (d.a === 'del') { ideas = ideas.filter(function (y) { return y !== x; }); ideasChanged(x.r); return { t: 'idea', a: 'del', id: x.id }; }
  return null;
}
function ideaAct(m) { var out = applyIdea(m, me.name); if (out) sendEv(out); if (out && m.a === 'when') try { vdGiorno(m.id); } catch (e) {} if (out && navigator.onLine === false && /^(add|vote|nope|when)$/.test(m.a || '')) try { bkToast('📶 ' + LXT('Salvato. Lo mando da solo appena torna la rete.')); } catch (e) {} } /* v380: senza rete niente si perde, e la coppia lo sa */
function enc(t) { return encodeURIComponent(t); }
function amzDom() { var g = ((navigator.language || '').split('-')[1] || '').toUpperCase(), l = window.LX_LANG || 'it'; return { GB: 'co.uk', IT: 'it', ES: 'es', DE: 'de', FR: 'fr', US: 'com' }[g] || { it: 'it', es: 'es', en: 'co.uk' }[l] || 'co.uk'; }
function linksFor(i) { var L0 = linksFor0(i); if (i.u) L0.unshift({ t: '📅 ' + LXT('Prenota'), u: i.u }); return L0; }
function isCruise(i) { return /crocier|cruise|crucero|of the seas|msc (world|grandiosa|seaside|virtuosa|bellissima|meraviglia)|costa (smeralda|toscana|firenze)|carnival|norwegian (prima|encore)|celebrity (edge|beyond)|nave da crociera/i.test((i.p || '') + ' ' + (i.o || '') + ' ' + (i.q || '')); }
// ✨ il tasto giusto lo propone l'AI che ha visto il video (es. «🎫 Biglietti del concerto»): sempre una ricerca Google, mai un indirizzo inventato
function aiGo(g) { if (!g || typeof g !== 'object') return null; var t = clean(String(g.t || ''), 32), q = clean(String(g.q || ''), 80); return t && q ? { t: t, u: 'https://www.google.com/search?q=' + enc(q), ai: true } : null; }
function linksFor0(i) {
  var A = aiGo(i.g); if (A) { var R = linksFor1(i).filter(function (l) { return !/Sito ufficiale|crociera/.test(l.t); }); R.unshift(A); return R; }
  return linksFor1(i);
}
function linksFor1(i) {
  var G = 'https://www.google.com/search?q=', MAP = 'https://www.google.com/maps/search/?api=1&query=';
  var LW = { it: ['sito ufficiale', 'prezzo'], en: ['official site', 'price'], es: ['sitio oficial', 'precio'] }[window.LX_LANG || 'it'] || ['sito ufficiale', 'prezzo'];
  if (i.k === 'compra') return [{ t: '🌐 Sito ufficiale', u: G + enc(i.p + ' ' + LW[0]) }, { t: '💶 Prezzo', u: G + enc(i.p + ' ' + LW[1]) }, { t: '🛒 Dove comprarlo', u: 'https://www.google.com/search?tbm=shop&q=' + enc(i.p) }, { t: '📦 Amazon', u: 'https://www.amazon.' + amzDom() + '/s?k=' + enc(i.p) + (PARTNER.amazon ? '&tag=' + enc(PARTNER.amazon) : ''), p: !!PARTNER.amazon }, { t: '📍 Vicino a te', u: MAP + enc(i.q || i.p) }];
  if (i.k === 'ricetta') return [{ t: '🔎 La ricetta', u: G + enc('ricetta ' + i.p) }, { t: '▶ Video', u: 'https://www.youtube.com/results?search_query=' + enc('ricetta ' + i.p) }];
  if (i.k === 'cibo' && i.q) return [{ t: '📍 Vicino a te', u: MAP + enc(i.q) }, { t: '📍 Mappa', u: MAP + enc(i.p) }];
  if (i.k === 'altro') return [{ t: '🔎 Cerca', u: G + enc(i.p) }, { t: '📍 Mappa', u: MAP + enc(i.p) }];
  // 🚢 una crociera (o una nave): niente voli e hotel, serve il sito della compagnia per prenotarla
  if (isCruise(i)) return [{ t: '🚢 Prenota la crociera', u: G + enc(i.p + ' cruise ' + ({ it: 'prenota', en: 'book', es: 'reservar' }[window.LX_LANG || 'it'] || 'book')) }, { t: '🌐 Sito ufficiale', u: G + enc(i.p + ' ' + LW[0]) }, { t: '🎟️ Attività', u: 'https://www.getyourguide.com/s/?q=' + enc(i.p) + (PARTNER.gyg ? '&partner_id=' + enc(PARTNER.gyg) : ''), p: !!PARTNER.gyg }];
  var gt = gitaDi(i); if (gt) return [{ t: '🚆 ' + LXT('Come arrivare'), u: gitaUrl(gt) }, { t: '📍 Mappa', u: MAP + enc(gt) }, { t: '🍽️ Ristoranti', u: MAP + enc('restaurants ' + gt) }]; // v402: per una gita niente voli né hotel
  var L = [{ t: '📍 Mappa', u: MAP + enc(i.p) }];
  if (i.k === 'esperienza') L.push({ t: '🌐 Sito ufficiale', u: G + enc(i.p + ' ' + LW[0]) }); // il posto o l'evento ha quasi sempre un sito: è lì che si prenota
  if (i.k === 'viaggio') L.push({ t: '✈️ Voli', u: 'https://www.google.com/travel/flights?q=' + enc('Flights to ' + i.p) });
  if (i.k === 'viaggio') L.push({ t: '🏨 Hotel', u: 'https://www.booking.com/searchresults.html?ss=' + enc(i.p) + (PARTNER.booking ? '&aid=' + enc(PARTNER.booking) : ''), p: !!PARTNER.booking });
  if (i.k === 'viaggio' || i.k === 'esperienza') L.push({ t: '🎟️ Attività', u: 'https://www.getyourguide.com/s/?q=' + enc(i.p) + (PARTNER.gyg ? '&partner_id=' + enc(PARTNER.gyg) : ''), p: !!PARTNER.gyg });
  if (i.k === 'viaggio') L.push({ t: '🍽️ Ristoranti', u: 'https://www.google.com/maps/search/?api=1&query=' + enc('ristoranti ' + i.p) });
  return L;
}
// 📸 un ricordo: la foto vostra (o la copertina del Reel), il titolo, da quando l'avevate salvato a quando l'avete fatto, come vi è sembrato
function memDate(t) { try { return new Date(t).toLocaleDateString(window.LX_LANG === 'en' ? 'en-GB' : window.LX_LANG === 'es' ? 'es-ES' : 'it-IT', { day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
function memCard(i) {
  var c = el('div', 'card mem'), top = el('div', 'memtop'), r = i.r && find(i.r);
  if (i.ph) { var lb = el('div', 'ml', '📷'); top.appendChild(lb); mediaBlob(i.ph, false).then(function (b) { top.textContent = ''; var im = el('img'); im.alt = LXT('La vostra foto'); im.src = murl(i.ph.id, b); top.appendChild(im); }, function () { lb.textContent = ''; }); }
  else if (r) { var cv = coverFor(r); if (cv) { cv.querySelectorAll('.covp,.covs,.covq,.covc,.covn').forEach(function (x) { x.remove(); }); top.appendChild(cv); } }
  if (!top.children.length) { top.classList.add('memgen', 'c' + (String(i.id).charCodeAt(0) % 4)); top.appendChild(el('span', 'memk', (KINDS[i.k] || '✨').split(' ')[0])); }
  c.appendChild(top);
  var body = el('div', 'membody'); body.appendChild(el('h3', null, i.p));
  var sv = r ? r.ts : i.ts, dn = i.w ? new Date(i.w + 'T12:00').getTime() : (i.da || 0);
  body.appendChild(el('div', 'memwhen', (sv ? LXT('Salvato il') + ' ' + memDate(sv) : '') + (dn ? ' → ' + LXT('fatto il') + ' ' + memDate(dn) : '')));
  var fk = Object.keys(i.f || {}).filter(function (n) { return i.f[n] !== 'no'; }); if (fk.length) body.appendChild(el('div', 'memfeel', fk.map(function (n) { return n + ' ' + i.f[n]; }).join(' · ')));
  var go = el('div', 'inext');
  if (!i.ph) { var pb = el('button', 'btn-o', '📸 ' + LXT('Aggiungi una vostra foto')); pb.type = 'button'; pb.onclick = function () { memPic(i); }; go.appendChild(pb); }
  var sh = el('button', 'r-btn ic'); sh.type = 'button'; sh.appendChild(icoEl('share')); sh.setAttribute('aria-label', LXT('Condividi il ricordo')); sh.onclick = function () { memShare(i); }; if (!LX_TOLTI.cartolina) go.appendChild(sh);
  var mb = el('button', 'r-btn ic'); mb.type = 'button'; mb.appendChild(icoEl('dots')); mb.setAttribute('aria-label', LXT('Altre azioni per questo piano')); mb.onclick = function () { ideaMenu(i, []); }; go.appendChild(mb);
  body.appendChild(go); c.appendChild(body);
  return c;
}
// 🖼️ l'immagine per le storie (1080×1920): disegnata nel telefono, con la vostra foto se c'è. Esce solo se la condividete voi.
// 🎟️ la card da condividere nelle storie: un biglietto in stile pop (come l'icona), con la foto del ricordo dentro
function storyImg(o) {
  return new Promise(function (res) {
    var W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var K = '#16151A', CO = '#FF5A3C', YE = '#FFD23F', VI = '#4F46E5';
    var font = function (w, sz) { x.font = w + ' ' + sz + 'px "Plus Jakarta Sans", -apple-system, system-ui, sans-serif'; };
    var wrap = function (t, mx, x0, y0, lh, maxL) { var ws = String(t || '').split(/\s+/), ln = '', n = 0; for (var k = 0; k < ws.length; k++) { var tt = ln ? ln + ' ' + ws[k] : ws[k]; if (x.measureText(tt).width > mx && ln) { x.fillText(ln, x0, y0 + n * lh); n++; ln = ws[k]; if (n >= maxL - 1) { var rest = ws.slice(k).join(' '); while (rest.length > 1 && x.measureText(rest + '…').width > mx) rest = rest.slice(0, -1); x.fillText(rest + (rest !== ws.slice(k).join(' ') ? '…' : ''), x0, y0 + n * lh); return n + 1; } } else ln = tt; } if (ln) { x.fillText(ln, x0, y0 + n * lh); n++; } return n; };
    // biglietto: angoli tondi e due tacche ai lati all'altezza ny
    var ticket = function (X, Y, w, h, r, ny, nr) { x.beginPath(); x.moveTo(X + r, Y); x.lineTo(X + w - r, Y); x.quadraticCurveTo(X + w, Y, X + w, Y + r); x.lineTo(X + w, ny - nr); x.arc(X + w, ny, nr, -Math.PI / 2, Math.PI / 2, true); x.lineTo(X + w, Y + h - r); x.quadraticCurveTo(X + w, Y + h, X + w - r, Y + h); x.lineTo(X + r, Y + h); x.quadraticCurveTo(X, Y + h, X, Y + h - r); x.lineTo(X, ny + nr); x.arc(X, ny, nr, Math.PI / 2, -Math.PI / 2, true); x.lineTo(X, Y + r); x.quadraticCurveTo(X, Y, X + r, Y); x.closePath(); };
    var rr = function (X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
    x.fillStyle = CO; x.fillRect(0, 0, W, H);
    var TX = 90, TY = 250, TW = 900, TH = 1380, NY = TY + 1060;
    x.save(); x.translate(W / 2, H / 2); x.rotate(-0.07); x.translate(-W / 2, -H / 2); x.fillStyle = K; ticket(TX + 22, TY - 20, TW, TH, 44, NY - 40, 52); x.fill(); x.fillStyle = YE; ticket(TX, TY - 40, TW, TH, 44, NY - 60, 52); x.fill(); x.lineWidth = 10; x.strokeStyle = K; x.stroke(); x.restore();
    x.fillStyle = K; ticket(TX + 20, TY + 20, TW, TH, 44, NY + 20, 52); x.fill();
    x.fillStyle = '#fff'; ticket(TX, TY, TW, TH, 44, NY, 52); x.fill(); x.lineWidth = 10; x.strokeStyle = K; x.stroke();
    var PX = TX + 44, PY = TY + 44, PW = TW - 88, PH = 640;
    var rest = function () {
      x.lineWidth = 8; x.strokeStyle = K; rr(PX, PY, PW, PH, 28); x.stroke();
      x.fillStyle = K; x.textBaseline = 'alphabetic'; font('800', 76); var n = wrap(o.title, PW, PX, PY + PH + 110, 88, 3);
      var y = PY + PH + 110 + n * 88 + 10; font('500', 42); x.fillStyle = '#4a4752'; (o.lines || []).slice(0, 2).forEach(function (l) { if (y < NY - 40) x.fillText(l, PX, y); y += 58; });
      x.setLineDash([22, 22]); x.lineWidth = 8; x.strokeStyle = K; x.beginPath(); x.moveTo(TX + 80, NY); x.lineTo(TX + TW - 80, NY); x.stroke(); x.setLineDash([]);
      var ic = new Image(); ic.onload = function () { x.save(); rr(PX, NY + 90, 150, 150, 34); x.clip(); x.drawImage(ic, PX, NY + 90, 150, 150); x.restore(); x.lineWidth = 6; rr(PX, NY + 90, 150, 150, 34); x.stroke(); draw(); }; ic.onerror = draw; ic.src = 'icon-192.png?p3';
      function draw() { x.fillStyle = K; font('800', 72); x.fillText('Reelta', PX + 190, NY + 170); font('600', 40); x.fillStyle = '#4a4752'; x.fillText(LXT(o.tag || 'Meno scroll, più uscite.'), PX + 190, NY + 226); c.toBlob(function (b) { res(b); }, 'image/jpeg', 0.9); }
    };
    x.save(); rr(PX, PY, PW, PH, 28); x.clip();
    if (o.photo) { var im = new Image(); im.onload = function () { var sc = Math.max(PW / im.width, PH / im.height), w = im.width * sc, h = im.height * sc; x.drawImage(im, PX + (PW - w) / 2, PY + (PH - h) / 2, w, h); x.restore(); rest(); }; im.onerror = function () { x.fillStyle = YE; x.fillRect(PX, PY, PW, PH); x.restore(); rest(); }; im.src = o.photo; }
    else { x.fillStyle = [YE, VI, '#2EC4B6', '#FF7AC6'][o.c || 0]; x.fillRect(PX, PY, PW, PH); x.fillStyle = (o.c || 0) === 1 ? '#fff' : K; x.textAlign = 'center'; x.textBaseline = 'middle'; if (o.big) { font('800', 260); x.fillText(o.big, PX + PW / 2, PY + PH / 2); } else { font('400', 280); x.fillText(o.emoji || '✨', PX + PW / 2, PY + PH / 2 + 10); } x.textAlign = 'left'; x.restore(); rest(); }
  });
}
function storyShare(blob, name) {
  if (!blob) { $('mh').textContent = LXT('Non sono riuscito a creare l’immagine.'); return; }
  var f = null; try { f = new File([blob], name + '.jpg', { type: 'image/jpeg' }); } catch (e) {}
  if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); return; }
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.jpg'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  $('mh').textContent = LXT('Immagine salvata: aggiungila alle tue storie.');
}
function memShare(i) {
  var r = i.r && find(i.r), sv = r ? r.ts : i.ts, dn = i.w ? new Date(i.w + 'T12:00').getTime() : (i.da || 0);
  var fk = Object.keys(i.f || {}).filter(function (n) { return i.f[n] !== 'no'; }).map(function (n) { return i.f[n]; }).join(' ');
  var lines = [(sv ? LXT('Salvato il') + ' ' + memDate(sv) : '') + (dn ? ' → ' + LXT('fatto il') + ' ' + memDate(dn) : '')]; if (fk) lines.push(fk);
  var go = function (photo) { storyImg({ title: i.p, lines: lines, photo: photo, emoji: (KINDS[i.k] || '✨').split(' ')[0], c: String(i.id).charCodeAt(0) % 4, tag: 'L’abbiamo deciso insieme.' }).then(function (b) { track('ricordo-condividi'); storyShare(b, 'reelta-' + i.id); }); };
  if (i.ph) mediaBlob(i.ph, false).then(function (b) { go(murl(i.ph.id, b)); }, function () { go(''); }); else go('');
}
// ✨ il riepilogo: quanti piani, il tipo preferito, quello più amato, il primo e l'ultimo
function recapData(yr, mon) {
  var L = ideas.filter(function (i) { if (!i.d) return false; var d = i.w || new Date(i.da || i.ts).toISOString().slice(0, 10); return d.slice(0, 4) === yr && (!mon || d.slice(0, 7) === mon); });
  var kc = {}; L.forEach(function (i) { kc[i.k] = (kc[i.k] || 0) + 1; }); var top = Object.keys(kc).sort(function (a, b) { return kc[b] - kc[a]; })[0];
  var score = function (i) { return Object.keys(i.f || {}).reduce(function (s, n) { return s + ({ '❤️': 3, '😊': 2, '😐': 1 }[i.f[n]] || 0); }, 0); };
  var fav = L.slice().sort(function (a, b) { return score(b) - score(a); })[0];
  var srt = L.slice().sort(function (a, b) { return (a.w || '') < (b.w || '') ? -1 : 1; });
  var waits = L.map(function (i) { var r = i.r && find(i.r); return r && i.w ? Math.max(0, Math.round((new Date(i.w + 'T12:00') - r.ts) / 864e5)) : null; }).filter(function (n) { return n != null; });
  return { n: L.length, top: top, topN: top ? kc[top] : 0, fav: fav && score(fav) ? fav : null, first: srt[0], last: srt[srt.length - 1], wait: waits.length ? Math.round(waits.reduce(function (a, b) { return a + b; }, 0) / waits.length) : null };
}
function recapOpen(yr) {
  var R = recapData(yr), mon = new Date().toISOString().slice(0, 7), M = recapData(yr, mon);
  var lines = [];
  if (M.n) lines.push('🗓️ ' + LXT('Questo mese') + ': ' + M.n + ' ' + (M.n === 1 ? LXT('piano fatto') : LXT('piani fatti')));
  if (R.top) lines.push((KINDS[R.top] || '').split(' ')[0] + ' ' + LXT('Il vostro genere') + ': ' + (window.LX_T ? LX_T(KINDS[R.top]) : KINDS[R.top]).replace(/^\S+\s/, '') + ' (' + R.topN + ')');
  if (R.fav) lines.push('❤️ ' + LXT('Il più amato') + ': ' + R.fav.p);
  if (R.wait != null) lines.push('⏳ ' + LXT('Dal Reel al fatto, in media') + ': ' + R.wait + ' ' + LXT('giorni'));
  if (R.first && R.n > 1) lines.push('🥇 ' + LXT('Il primo') + ': ' + R.first.p);
  var txt = R.n ? lines.join('\n') : LXT('Ancora nessun piano fatto quest’anno: il primo è il più bello.');
  sheet('✨ ' + LXT('Il vostro') + ' ' + yr + ': ' + R.n + ' ' + (R.n === 1 ? LXT('piano fatto') : LXT('piani fatti')), txt, R.n ? [{ t: '📤 ' + LXT('Condividi il riepilogo'), f: function () { storyImg({ big: String(R.n), title: (R.n === 1 ? LXT('piano fatto') : LXT('piani fatti')) + ' ' + LXT('nel') + ' ' + yr, lines: lines.slice(1, 4), c: 3, emoji: '✨' }).then(function (b) { track('riepilogo-condividi'); storyShare(b, 'reelta-' + yr); }); } }] : []);
  track('riepilogo-apri');
}
function memPic(i) {
  if (!srvOn()) { $('mh').textContent = LXT('Le foto non sono disponibili in questo momento.'); return; }
  var f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.style.display = 'none'; document.body.appendChild(f);
  f.onchange = function () { var file = f.files && f.files[0]; f.remove(); if (!file) return; $('mh').textContent = '📷 ' + LXT('Salvo la foto del ricordo…');
    shrinkImg(file).then(function (x) { if (!x) throw new Error('img'); return mediaUp(x, Math.max(1, mediaRecipients())); }).then(function (a) { ideaAct({ t: 'idea', a: 'pic', id: i.id, m: a }); $('mh').textContent = '📸 ' + LXT('Ricordo salvato ✓'); track('ricordo-foto'); }, function () { $('mh').textContent = LXT('Non sono riuscito a salvare la foto: riprova.'); });
  };
  f.click();
}
// 📅 promemoria: la sera prima, la mattina stessa e il giorno dopo («Com'è andata?»). Al server arrivano solo ore e tipo, mai il piano.
var remLast = get('remLast', '');
function remSync() {
  if (!me || !srvOn() || typeof pushBoxes !== 'function') return;
  var at = function (w, dd, h, m) { var d = new Date(w + 'T00:00:00'); d.setDate(d.getDate() + dd); d.setHours(h, m, 0, 0); return d.getTime(); }, now = Date.now(), L = [], seen = {};
  ideas.forEach(function (i) { if (!i.w || i.d) return; [['eve', -1, 19, 0], ['morn', 0, 9, 30], ['after', 1, 19, 0]].forEach(function (x) { var t = at(i.w, x[1], x[2], x[3]); if (t > now + 6e4 && !seen[x[0] + t]) { seen[x[0] + t] = 1; L.push({ at: t, k: x[0] }); } }); });
  L.sort(function (a, b) { return a.at - b.at; }); L = L.slice(0, 30);
  var sig = JSON.stringify(L); if (sig === remLast) return;
  pushBoxes().then(function (bs) { var b = bs && bs[0]; if (!b) return; return mbCall({ a: 'rem', box: b, list: L }).then(function (x) { if (x && x.ok) { remLast = sig; put('remLast', sig); } }); }).catch(function () {});
}
setTimeout(function () { try { remSync(); } catch (e) {} }, 5000);
function renderIdeas() {
  try { dwDot(); } catch (e) {}
  try { $('inew').hidden = !ideas.length; } catch (e) {} // con la pagina vuota resta solo «+ Crea un piano» in basso
  renderNov();
  // due viste sole: i piani da fare (divisi per «a che punto siamo») e quelli fatti
  if (ifilter !== 'fatte') ifilter = 'tutte';
  var nDone = ideas.filter(function (i) { return i.d; }).length, ch = $('ichips'); ch.textContent = '';
  [['tutte', 'Da fare'], ['fatte', '📸 ' + LXT('Ricordi') + (nDone ? ' · ' + nDone : '')]].forEach(function (f) {
    var b = el('button', 'chip', f[1]); b.setAttribute('aria-pressed', String(ifilter === f[0])); b.onclick = function () { ifilter = f[0]; renderIdeas(); }; ch.appendChild(b);
  });
  ch.hidden = !ideas.length;
  var open0 = ideas.filter(function (i) { return !i.d; }), kc = $('ikf'); if (!kc) { kc = el('div', 'chips'); kc.id = 'ikf'; ch.parentNode.insertBefore(kc, ch.nextSibling); } kc.textContent = '';
  var kinds = Object.keys(KINDS).filter(function (k) { return open0.some(function (i) { return i.k === k; }); });
  if (ifilter === 'fatte' || open0.length < 8 || kinds.length < 2) ikind = '';
  kc.hidden = !(ifilter !== 'fatte' && open0.length >= 8 && kinds.length >= 2);
  if (!kc.hidden) [''].concat(kinds).forEach(function (k) { var b = el('button', 'chip', k ? (window.LX_T ? LX_T(KINDS[k]) : KINDS[k]) : 'Tutti i tipi'); b.setAttribute('aria-pressed', String(ikind === k)); b.onclick = function () { ikind = k; renderIdeas(); }; kc.appendChild(b); });
  var box = $('ilist'); box.textContent = '';
  var todo = toDecide();
  if (typeof wrapOn === 'function' && wrapOn() && (feed.length >= 3 || ideas.length >= 2) && !get('wrapSeen', 0)) { var wr = el('button', 'wrapban'); wr.type = 'button'; wr.appendChild(el('span', null, '🎁')); var wt = el('div'); wt.appendChild(el('b', null, LXT('Il vostro anno con Reelta'))); wt.appendChild(el('small', null, LXT('Reel, piani, uscite: guardate il vostro riassunto'))); wr.appendChild(wt); wr.onclick = function () { put('wrapSeen', 1); wrapOpen(); renderIdeas(); }; box.appendChild(wr); }
  if (todo.length > 1 && ifilter !== 'fatte') { var db0 = el('button', 'aibtn love'); db0.appendChild(el('b', null, '💘 ' + LXT('Decidete con lo swipe'))); db0.appendChild(el('span', null, todo.length + ' ' + LXT('piani: a destra sì, a sinistra passo'))); db0.onclick = decOpen; box.appendChild(db0); }
  try { var pm = plansMemo(); if (pm) box.appendChild(pm); } catch (e) {} /* v378 */
  var list = ideas.filter(function (i) { return !undoHid[i.id] && (ifilter === 'fatte' ? i.d : !i.d && (!ikind || i.k === ikind)); });
  if (!list.length) {
    if (ifilter === 'fatte') box.appendChild(el('div', 'empty', 'Qui arrivano i vostri ricordi.\nIl giorno dopo un piano, Reelta vi chiede «Com’è andata?»: con un tocco diventa un ricordo, anche con una vostra foto.'));
    else if (OGGI_ON) box.appendChild(plansEmpty()); else box.appendChild(ideaGuide());
    return;
  }
  var sk = get('iskip', {}), today = new Date().toISOString().slice(0, 10), all = circleSize() > 2 ? 'tutti' : 'entrambi';
  // a che punto è un piano: 0 da decidere · 1 da organizzare (lo volete, manca la data) · 2 in programma (c'è la data)
  var stage = function (i) { return i.w ? 2 : isMatch(i) ? 1 : 0; };
  var others = function (i) { var ns = me.role === 'host' ? Object.keys(allowed).map(function (k) { return allowed[k]; }) : (names || []).filter(function (n) { return n !== me.name; }); return ns.filter(function (n) { return !i.v[n]; }); };
  var tyDone = 0;
  var card = function (i) {
    var c = el('div', 'card idea' + (i.d ? ' done' : '')), stg = stage(i), mine = !!i.v[me.name], voters = Object.keys(i.v);
    if (!i.d && stg >= 1 && isMatch(i)) c.appendChild(el('div', 'match', '💞 Lo volete ' + all));
    c.appendChild(el('div', 'k', (window.LX_T ? LX_T(KINDS[i.k]) : KINDS[i.k]) + (i.n ? ', proposto da ' + i.n : '')));
    if (!i.d && stg < 1) { var sg = ideaSig(ideaWild(i.p, i.wd)); if (sg) c.appendChild(sg); }
    c.appendChild(el('h3', null, i.p));
    // v401: l'indirizzo del video diventa un pulsante (prima si leggeva «https://www.youtube.com/…» sotto il nome)
    var vy = ogYt(i.o), vu = /^https?:\/\/\S+$/.test(i.o || '');
    if (vy || vu) { var vb = el('button', 'btn-o sm plvid', '▶ ' + LXT(vy ? 'Guarda il video' : 'Apri il link')); vb.type = 'button'; vb.onclick = function () { track('piano-video'); if (vy) ogView([{ k: 'yt-' + vy, it: { s: 'yt-' + vy, e: '▶', t: i.p, d: '', l: gmaps(i.p + ' ' + (cityGet() || '')), b: 'Mappa' }, st: { u: 'https://www.youtube.com/shorts/' + vy } }], 0); else window.open(i.o, '_blank', 'noopener'); }; c.appendChild(vb); }
    else if (i.o) c.appendChild(el('p', null, i.o));
    if (i.w) { var wl = el('div', 'when'); if (titoOn()) { wl.classList.add('tyw'); wl.appendChild(titySvg('tymini')); wl.appendChild(document.createTextNode('✅ ' + LXT('Segnato:') + ' ' + fmtDay(i.w))); } else wl.textContent = '📅 ' + fmtDay(i.w); c.appendChild(wl); }
    var fk = Object.keys(i.f || {}).filter(function (n) { return i.f[n] !== 'no'; }); if (fk.length) c.appendChild(el('div', 'when', '💭 ' + fk.map(function (n) { return n + ' ' + i.f[n]; }).join(' · '))); if (i.fn) Object.keys(i.fn).forEach(function (n) { c.appendChild(el('div', 'when fbnt', '✍️ ' + n + ': «' + i.fn[n] + '»')); });
    // un solo passo avanti, ben visibile: quello che serve adesso
    var go = el('div', 'inext'), btn = function (cls, t, f) { var b = el('button', cls, t); b.type = 'button'; b.onclick = f; go.appendChild(b); return b; };
    if (!i.d && stg === 0 && !mine && !voters.length && !sk[i.id] && !tyDone && titoOn()) { tyDone = 1; c.appendChild(tityLine(LXT('Allora? Sì o passo? Io segno tutto 📋'))); }
    if (!i.d && stg === 0 && !mine) {
      // 🙌 un sì già dato spinge a chiudere (Cialdini): diciamolo chiaro, con il nome
      var yes = voters.filter(function (n) { return n !== me.name; }); if (yes.length && !sk[i.id]) { c.classList.add('yourturn'); go.appendChild(el('div', 'iturn', '🙌 ' + yes.slice(0, 2).join(' e ') + ' ' + LXT(yes.length > 1 ? 'hanno detto sì: tocca a te!' : 'ha detto sì: tocca a te!'))); }
      if (sk[i.id]) { c.classList.add('passed'); go.appendChild(el('span', 'iwait', 'Hai detto “passo”.')); btn('btn-o', '👍 Ci ripenso', function () { ideaAct({ t: 'idea', a: 'vote', id: i.id, on: true }); }); }
      else { btn('btn go', '👍 ' + LXT('Sì'), function () { ideaAct({ t: 'idea', a: 'vote', id: i.id, on: true }); }); btn('btn-o', 'Passo', function () { var k = get('iskip', {}); k[i.id] = 1; put('iskip', k); renderIdeas(); }); }
    } else if (!i.d && stg === 0) { var ot = others(i); go.appendChild(el('span', 'iwait', circleSize() < 2 ? '👍 A te va. Invita qualcuno per decidere insieme.' : ot.length ? '👍 A te va. ⏳ Manca la risposta di ' + ot.slice(0, 3).join(', ') : '👍 A te va. ⏳ Aspettiamo gli altri')); }
    else if (!i.d && stg === 1) btn('btn go', '📅 Scegliete la data', function () { pickDay(i); });
    else if (!i.d && i.w < today && !(i.f && i.f[me.name])) btn('btn go', '💭 Com’è andata?', function () { fbOpen(i); });
    else if (!i.d) btn('btn go', '🗓️ Metti in calendario', function () { toCal(i); });
    else if (i.d && OGGI_ON) btn('btn-o', '🔁 ' + LXT('Rifacciamolo'), function () { planAgain(i); }); /* v378: un piano fatto si ripropone con un tocco */
    if (go.children.length) c.appendChild(go);
    // sotto: al massimo due link utili (mappa, prezzo…) e ⋯ per tutto il resto
    var rr = i.r && find(i.r), acts = el('div', 'acts'), L = linksFor(rr && rr.aiX && rr.aiX.go && rr.aiX.p === i.p ? Object.assign({ g: rr.aiX.go }, i) : i); L = L.filter(function (l) { return l.p; }).concat(L.filter(function (l) { return !l.p; }));
    var nv = L.some(function (l) { return l.p; }) ? 3 : 2;
    L.slice(0, nv).forEach(function (l) { var a = el('a', 'r-btn', l.t + (l.p ? ' (partner)' : '')); a.href = l.u; a.target = '_blank'; a.rel = 'noopener noreferrer' + (l.p ? ' sponsored' : ''); acts.appendChild(a); });
    var mb = el('button', 'r-btn', '⋯'); mb.type = 'button'; mb.setAttribute('aria-label', 'Altre azioni per questo piano'); mb.onclick = function () { ideaMenu(i, L.slice(nv)); }; acts.appendChild(mb);
    c.appendChild(acts);
    if (voters.length && !(stg === 0 && voters.length === 1 && mine)) c.appendChild(el('div', 'ptag', (i.k === 'compra' ? '😍 ' : '👍 ') + voters.join(', ')));
    return c;
  };
  if (ifilter === 'fatte') {
    var yr = String(new Date().getFullYear()), ny = list.filter(function (i) { return (i.w || new Date(i.da || i.ts).toISOString()).slice(0, 4) === yr; }).length;
    var hy = el('div', 'memhead'); hy.appendChild(el('b', null, ny + ' ' + (ny === 1 ? LXT('piano fatto') : LXT('piani fatti')) + ' ' + LXT('nel') + ' ' + yr)); hy.appendChild(el('small', null, LXT('Dal Reel alla realtà: ecco cosa avete fatto davvero.')));
    var nm = list.filter(function (i) { return (i.w || '').slice(0, 7) === new Date().toISOString().slice(0, 7); }).length;
    var rb = el('button', 'btn-o wide memrec', '✨ ' + LXT('Il vostro') + ' ' + yr + (nm ? ' · ' + LXT('questo mese') + ' ' + nm : '')); rb.type = 'button'; rb.onclick = function () { recapOpen(yr); }; hy.appendChild(rb);
    box.appendChild(hy);
    list.sort(function (a, b) { return (b.w || '') < (a.w || '') ? -1 : (b.w || '') > (a.w || '') ? 1 : b.ts - a.ts; }).forEach(function (i) { box.appendChild(memCard(i)); });
  }
  else {
    var S = [[], [], []]; list.forEach(function (i) { S[stage(i)].push(i); });
    S[0].sort(function (a, b) { return (!!a.v[me.name] || !!sk[a.id]) - (!!b.v[me.name] || !!sk[b.id]) || b.ts - a.ts; }); // prima quelli che aspettano la tua risposta
    S[1].sort(function (a, b) { return b.ts - a.ts; }); S[2].sort(function (a, b) { return a.w < b.w ? -1 : 1; });
    [['Da decidere', 'Dite se vi va: quando piace a ' + all + ', si organizza.'], ['Da organizzare', 'Lo volete ' + all + ': manca solo la data.'], ['In programma', '']].forEach(function (h, n) {
      if (!S[n].length) return;
      var hd = el('div', 'isec'); hd.appendChild(el('b', null, h[0])); hd.appendChild(el('i', null, String(S[n].length))); if (h[1]) hd.appendChild(el('small', null, h[1])); box.appendChild(hd);
      S[n].forEach(function (i) { box.appendChild(card(i)); });
    });
  }
  if (PARTNER.booking || PARTNER.gyg || PARTNER.amazon) box.appendChild(el('p', null, '“partner”: prenotando da quel link Reelta riceve una piccola commissione. Per te il prezzo non cambia.'));
  var dm = el('button', 'demob'); dm.type = 'button'; dm.appendChild(el('span', null, '▶')); var dt = el('div'); dt.appendChild(el('b', null, 'Come nasce un piano da un Reel?')); dt.appendChild(el('small', null, 'Guarda la demo · 30 secondi')); dm.appendChild(dt); dm.onclick = demoOpen; box.appendChild(dm);
}
// ⋯ su un piano: tutto quello che non è il passo successivo
function ideaMenu(i, links) {
  var mine = !!i.v[me.name], o = [];
  (links || []).forEach(function (l) { o.push({ t: l.t + (l.p ? ' (partner)' : ''), f: function () { window.open(l.u, '_blank', 'noopener'); } }); });
  if (i.r && find(i.r)) o.push({ t: '▶ Rivedi il Reel', f: function () { goReel(i.r); } });
  if (!i.d) o.push({ t: i.w ? '📅 Cambia data' : '📅 Scegli una data', f: function () { pickDay(i); } });
  if (OGGI_ON && circleSize() > 1) o.push({ t: '💬 ' + ogWriteLbl(), f: function () { ogWrite(i.p); } });
  if (!i.d && i.w) o.push({ t: '🗓️ Metti in calendario', f: function () { toCal(i); } });
  if (!i.d) o.push({ t: mine ? '👎 Non mi va più' : '👍 Mi va', f: function () { ideaAct({ t: 'idea', a: 'vote', id: i.id, on: !mine }); } });
  o.push({ t: i.d ? '↺ Rimetti tra quelli da fare' : '✓ Segna come fatto', f: function () { ideaAct({ t: 'idea', a: 'done', id: i.id, on: !i.d }); } });
  o.push({ t: '🗑 Elimina', f: function () { undoDo(i.id, LXT('Piano eliminato'), function () { ideaAct({ t: 'idea', a: 'del', id: i.id }); }, renderIdeas); } });
  sheet(i.p, '', o);
}
function circleSize() { return me.role === 'host' ? Object.keys(allowed).length + 1 : Math.max(names.length, circMax ? 2 : 2); }
function isMatch(i) { if (i.e) return true; /* v410: ha detto sì dal link, senza entrare */ var n = circleSize(); return n >= 2 && Object.keys(i.v || {}).length >= n; }
function toDecide() { var sk = get('iskip', {}); return ideas.filter(function (i) { return !i.d && !i.v[me.name] && !sk[i.id]; }); }
var decCur = null;
function decOpen() { $('decM').classList.remove('fest'); decMode = ''; $('decT').textContent = LXT('Decidete insieme'); $('decP').textContent = LXT('Scorri a destra se ti va, a sinistra se passi. Se piace anche all’altra persona, è un match!'); $('decM').classList.add('open'); decShow(); }
/* ---- 🗓 Il piano del weekend: i Reel della settimana, ognuno dice ❤️ o passo; se piace a tutti è un match ---- */
var decMode = '';
function LXT(x) { return (window.LX_T || String)(x); }
function ritMembers() { if (!me) return []; var L = me.role === 'host' ? [me.name].concat(Object.keys(allowed).map(function (k) { return allowed[k]; })) : (names && names.length ? names.slice() : [me.name]); if (L.indexOf(me.name) < 0) L.push(me.name); return L.filter(function (x, i) { return x && L.indexOf(x) === i; }); }
function ritWeek() { var d = new Date(); d.setHours(0, 0, 0, 0); var back = (d.getDay() + 3) % 7; d.setDate(d.getDate() - back); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); } // settimana che parte dal giovedì
function ritAll() { var wk = Date.now() - 7 * 864e5, used = {}; ideas.forEach(function (i) { if (i.r) used[i.r] = 1; }); return feed.filter(function (r) { return r.ts >= wk && !used[r.id] && !isMuted(r.n); }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 8); }
function ritQueue() { var sk = get('rskip', {}); return ritAll().filter(function (r) { return !(r.x && r.x[me.name] === '❤️') && !sk[r.id]; }); }
function ritMatch(r) { var M = ritMembers(); return M.length >= 2 && M.every(function (n) { return r.x && r.x[n] === '❤️'; }); }
function ritOn() { var wd = new Date().getDay(); return (wd === 4 || wd === 5 || wd === 6 || wd === 0) && ritMembers().length >= 2 && (!!mixCur() || !!packCur() || (ritAll().length >= 2 && ritQueue().length > 0)); }
// 📍 ogni settimana un'idea per uscire entra nel rituale: stessa idea per tutto il cerchio (scelta dalla settimana), se tutti dicono sì è un match con «Prenota»
function packWeekItem() {
  var c = cityGet(), L = (c && !isLon(c) ? packFor(c) : []).concat(packLon()); if (!L.length) return null;
  var p = ritWeek().split('-'), n = Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / (7 * 864e5));
  var se = seasonItems(); if (se.length) { var x = n % se.length; return se[x]; } // v371: in stagione, l'idea della settimana viene dalla stagione
  return L[((n % L.length) + L.length) % L.length];
}
function packIdeaId(it) { return ('pk-' + ritWeek().replace(/-/g, '') + '-' + it.s).slice(0, 40); }
function packCur() {
  var it = packWeekItem(); if (!it) return null;
  var a = get('pkr', {}); if (a[ritWeek()]) return null;
  var ex = findIdea(packIdeaId(it)); if (ex && ex.v && ex.v[me.name]) return null;
  return it;
}
function packRitCard(c, it) {
  c.appendChild(el('div', 'e', it.e)); c.appendChild(el('p', 'refn', '📍 ' + LXT('Un’idea per uscire')));
  c.appendChild(el('h3', null, LXT(it.t))); c.appendChild(el('p', null, typeof it.d === 'string' ? LXT(it.d) : LXT(it.d.f) + ' ' + it.d.c));
  var ex = findIdea(packIdeaId(it)), oth = ex ? Object.keys(ex.v || {}).filter(function (n) { return n !== me.name; }) : [];
  if (oth.length) c.appendChild(el('p', 'refn', '❤️ ' + oth.join(', ')));
  var a = document.createElement('a'); a.className = 'chip'; a.href = it.l; a.target = '_blank'; a.rel = 'noopener'; a.textContent = (it.b === 'Biglietti' ? '🎟 ' : '📅 ') + LXT(it.b) + ' ↗'; a.onclick = function () { track('idea-link-rito-' + it.s); };
  var lk = el('div', 'ailinks'); lk.appendChild(a); c.appendChild(lk);
}
function ritOpen() { $('decM').classList.remove('fest'); decMode = 'rit'; track('rituale-apri'); $('decT').textContent = '🗓 ' + LXT('Il piano del weekend'); $('decP').textContent = LXT('I Reel di questa settimana: quale fate? Se piace a tutti, è un match.'); $('decM').classList.add('open'); ritShow(); }
/* ---- ✨ un'idea per il weekend: l'AI guarda le etichette dei Reel recenti (mai nomi, link o messaggi) e trova cosa vi piace ---- */
var mixBusy = false;
function mixItems() { var since = Date.now() - 30 * 864e5, used = {}; ideas.forEach(function (i) { if (i.r) used[i.r] = 1; });
  return feed.filter(function (r) { return r.ts >= since && r.aiX && r.aiX.k && r.aiX.k !== 'altro' && !used[r.id]; }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 12)
    .map(function (r) { return { k: r.aiX.k, p: clean(r.aiX.p || '', 60), s: clean(r.aiX.sum || '', 160), h: Object.keys(r.x || {}).filter(function (n) { return r.x[n] === '❤️'; }).length }; }); }
function mixCur() { var m = get('mix', null); return m && m.wk === ritWeek() && m.s && m.s.p && !m.st ? m : null; }
function mixFetch() {
  if (mixBusy || !me || !srvOn()) return; var m = get('mix', null); if (m && m.wk === ritWeek()) return;
  var it = mixItems(); if (it.length < 3) return; mixBusy = true;
  mbCall({ a: 'mix', items: it, lang: window.LX_LANG || 'it', reg: ((navigator.language || '').split('-')[1] || '').slice(0, 2) }).then(function (x) {
    mixBusy = false; if (!x || x.error) return; put('mix', { wk: ritWeek(), s: x.p && x.k !== 'altro' ? x : null, st: '' }); if (x.p) track('idea-weekend'); try { renderNov(); } catch (e) {}
  }, function () { mixBusy = false; });
}
function mixDone(st) { var m = get('mix', null); if (m) { m.st = st; put('mix', m); } }
function mixCard(c, m) {
  var s = m.s; c.appendChild(el('div', 'e', (KINDS[s.k] || '✨').split(' ')[0]));
  c.appendChild(el('p', 'refn', '✨ ' + LXT('Un’idea di Reelta per voi')));
  c.appendChild(el('h3', null, cleanT(s.p, 60)));
  if (s.why) c.appendChild(el('p', null, clean(s.why, 160)));
  if (s.o) c.appendChild(el('p', 'refn', clean(s.o, 200)));
  var lk = el('div', 'ailinks'); linksFor({ k: s.k, p: cleanT(s.p, 60), q: clean(s.shop || '', 60) }).slice(0, 3).forEach(function (L) { var a = el('a', 'chip', L.t); a.href = L.u; a.target = '_blank'; a.rel = 'noopener noreferrer' + (L.p ? ' sponsored' : ''); lk.appendChild(a); }); c.appendChild(lk);
}
function ritShow() {
  var mx = mixCur();
  if (mx) { var c0 = $('decC'); c0.className = ''; c0.textContent = ''; decCur = { mix: true }; $('decB').hidden = false; mixCard(c0, mx); return; }
  var pk = packCur(); if (pk) { var c1 = $('decC'); c1.className = ''; c1.textContent = ''; decCur = { pack: pk }; $('decB').hidden = false; packRitCard(c1, pk); return; }
  var c = $('decC'), q = ritQueue(); c.className = ''; c.textContent = ''; decCur = q[0] || null; $('decB').hidden = !decCur;
  if (!decCur) {
    var ms = ritAll().filter(ritMatch);
    c.appendChild(el('div', 'e', ms.length ? '💞' : '🎉')); c.appendChild(el('h3', null, ms.length ? LXT('I vostri match') : LXT('Fatto!')));
    if (!ms.length) c.appendChild(el('p', null, LXT('Hai votato tutti i Reel. Quando gli altri votano, i match compaiono qui e ti avviso.')));
    ms.forEach(function (r) { var b = el('button', 'btn', '📅 ' + (clean(r.c, 40) || LXT('Reel di ') + r.n)); b.style.marginTop = '10px'; b.onclick = function () { $('decM').classList.remove('open'); openIdea(r.id); }; c.appendChild(b); });
    return;
  }
  var r = decCur; c.appendChild(el('div', 'e', (KINDS[guessKind(r.c)] || '🎬').split(' ')[0]));
  c.appendChild(el('h3', null, clean(r.c, 90) || LXT('Un Reel di ') + r.n));
  var others = ritMembers().filter(function (n) { return n !== me.name && r.x && r.x[n] === '❤️'; });
  c.appendChild(el('p', null, LXT('Mandato da ') + r.n + (others.length ? ' · ❤️ ' + others.join(', ') : '') + (q.length > 1 ? ' · ' + LXT('ne restano ') + q.length : '')));
  var w = el('button', 'btn-o', '▶ ' + LXT('Guardalo')); w.type = 'button'; w.style.marginTop = '8px'; w.onclick = function () { $('decM').classList.remove('open'); goReel(r.id); }; c.appendChild(w);
}
function ritAnswer(yes) {
  var r = decCur; if (!r || ritAnswer.busy) return; ritAnswer.busy = true; setTimeout(function () { ritAnswer.busy = false; }, 350); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
  if (r.pack) {
    var it = r.pack; $('decC').className = yes ? 'r' : 'l';
    setTimeout(function () {
      var a = get('pkr', {}); a[ritWeek()] = yes ? 'si' : 'no'; put('pkr', a);
      if (yes) { var v = {}; v[me.name] = 1; var desc = typeof it.d === 'string' ? LXT(it.d) : LXT(it.d.f) + ' ' + it.d.c;
        var ex0 = findIdea(packIdeaId(it)); if (ex0) ideaAct({ t: 'idea', a: 'vote', id: ex0.id, on: true }); else ideaAct({ t: 'idea', a: 'add', i: { id: packIdeaId(it), r: '', k: /^(bobbob|oxo|stafford-caines|romantico|brunch)$/.test(it.s) ? 'cibo' : 'esperienza', p: clean(LXT(it.t), 60), o: clean(desc, 200), ts: Date.now(), v: v, q: '', u: it.l } });
        track('rituale-idea-si-' + it.s); var ex = findIdea(packIdeaId(it)); if (!(ex && isMatch(ex))) $('mh').textContent = LXT(OGGI_ON ? 'Proposto! Lo trovano in cima a Oggi.' : 'Piano proposto: gli altri lo trovano in «Decidete insieme».'); }
      else track('rituale-idea-no-' + it.s);
      ritShow(); try { renderNov(); } catch (e) {}
    }, 230); return;
  }
  if (r.mix) {
    var mx = mixCur(); $('decC').className = yes ? 'r' : 'l';
    setTimeout(function () {
      if (yes && mx) { var v = {}; v[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: uid(8), r: '', k: mx.s.k, p: cleanT(mx.s.p, 60), o: clean(mx.s.o || mx.s.why || '', 200), ts: Date.now(), v: v, q: clean(mx.s.shop || '', 60) } }); track('idea-weekend-si'); $('mh').textContent = LXT(OGGI_ON ? 'Proposto! Lo trovano in cima a Oggi.' : 'Piano proposto: gli altri lo trovano in «Decidete insieme».'); }
      mixDone(yes ? 'si' : 'no'); ritShow(); try { renderNov(); } catch (e) {}
    }, 230); return;
  } var c = $('decC'); c.className = yes ? 'r' : 'l';
  try { navigator.vibrate && navigator.vibrate(yes ? 18 : 8); } catch (e) {}
  setTimeout(function () {
    if (yes) { if (!(r.x && r.x[me.name] === '❤️')) react(r.id, '❤️'); track('rituale-si'); }
    else { var sk = get('rskip', {}); sk[r.id] = Date.now(); put('rskip', sk); }
    if (yes && ritMatch(r)) ritMatchIn(r); else ritShow();
    try { renderNov(); } catch (e) {}
  }, 230);
}
// 🎉 piccola festa per un match (niente se il telefono chiede meno movimento)
function confetti() {
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
  var C = ['#FF6A4D', '#FFC24D', '#4F46E5', '#E8445A', '#3BD3A8', '#F6E2B4'], box = el('div', 'cft');
  for (var i = 0; i < 28; i++) { var p = el('i'); p.style.left = (5 + Math.random() * 90) + '%'; p.style.background = C[i % C.length]; p.style.animationDelay = (Math.random() * 0.25) + 's'; p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); p.style.setProperty('--rt', (Math.random() * 720 - 360) + 'deg'); box.appendChild(p); }
  document.body.appendChild(box); setTimeout(function () { box.remove(); }, 1900);
}
function ritMatchIn(r) {
  if (OGGI_ON) return; // v329: una festa sola, quella dei piani (matchIn)
  var seen = get('rmatch', {}); if (seen[r.id]) { if (decMode === 'rit') ritShow(); return; } seen[r.id] = 1; put('rmatch', seen); track('rituale-match'); confetti();
  try { navigator.vibrate && navigator.vibrate([30, 60, 30]); } catch (e) {}
  decMode = 'rit'; var c = $('decC'), m = $('decM'); $('decT').textContent = '🗓 ' + LXT('Il piano del weekend'); m.classList.add('open'); $('decB').hidden = true; decCur = null; c.className = ''; c.textContent = '';
  c.appendChild(el('div', 'big', '💞')); c.appendChild(el('h3', null, LXT('È un match!')));
  c.appendChild(el('p', null, (ritMembers().length > 2 ? LXT('Lo volete tutti: ') : LXT('Lo volete entrambi: ')) + (clean(r.c, 80) || LXT('il Reel di ') + r.n)));
  var go = el('button', 'btn', '📅 ' + LXT('Fatene un piano')); go.style.marginTop = '14px'; go.onclick = function () { m.classList.remove('open'); openIdea(r.id); }; c.appendChild(go);
  var more = el('button', 'btn-o wide', LXT('Continua a votare')); more.style.marginTop = '8px'; more.onclick = function () { ritShow(); }; c.appendChild(more);
}
function decShow() {
  var c = $('decC'), q = toDecide(); c.className = ''; c.textContent = ''; decCur = q[0] || null;
  $('decB').hidden = !decCur;
  if (!decCur) { c.appendChild(el('div', 'e', '🎉')); c.appendChild(el('h3', null, 'Fatto!')); c.appendChild(el('p', null, 'Hai risposto a tutti i piani. Quelli che piacciono a tutti e due li trovi in cima ai Piani.')); return; }
  c.appendChild(el('div', 'e', (KINDS[decCur.k] || '💡').split(' ')[0]));
  c.appendChild(el('h3', null, decCur.p));
  if (decCur.o) c.appendChild(el('p', null, decCur.o));
  c.appendChild(el('p', null, 'Proposto da ' + decCur.n + (q.length > 1 ? ' · ne restano ' + q.length : '')));
}
function decAnswer(yes) {
  var i = decCur; if (!i) return; var c = $('decC'); c.className = yes ? 'r' : 'l';
  try { navigator.vibrate && navigator.vibrate(yes ? 18 : 8); } catch (e) {}
  setTimeout(function () {
    if (yes) ideaAct({ t: 'idea', a: 'vote', id: i.id, on: true });
    else { var sk = get('iskip', {}); sk[i.id] = Date.now(); put('iskip', sk); renderIdeas(); }
    if (!$('decC').querySelector('.big')) decShow();
  }, 230);
}
function matchIn(i) {
  var seen = get('imatch', {}); if (seen[i.id]) return; seen[i.id] = 1; put('imatch', seen); confetti();
  try { if (me && me.role && me.role !== 'host' && !get('p2fest', 0)) { put('p2fest', 1); track('invitato-prima-festa'); } } catch (e) {} // v376: invitati arrivati alla festa ÷ invitati entrati
  // 📊 v367 · i numeri che contano (solo conteggi, mai cosa o chi): quanto ci mette una proposta a diventare un «sì» di tutti e due, e le settimane con almeno un piano deciso
  try { var hh = (Date.now() - (+i.ts || Date.now())) / 36e5; track('si-insieme-' + (hh < 1 ? 'entro-1h' : hh < 24 ? 'entro-24h' : hh < 72 ? 'entro-3g' : 'oltre-3g')); var wk = Math.floor((Date.now() / 864e5 + 3) / 7); if (get('mweek', '') !== wk) { put('mweek', wk); track('settimana-con-piano'); } } catch (e) {}
  if (OGGI_ON && !i.w && !(tab === 'ideas' && $('ideas').classList.contains('show'))) { ideaSeen++; ideaTab(); } // 🔴 Piani si accende solo per un piano appena deciso (manca la data)
  try { navigator.vibrate && navigator.vibrate([30, 60, 30]); } catch (e) {}
  var c = $('decC'), m = $('decM'); m.classList.add('open', 'fest'); $('decB').hidden = true; decCur = null; c.className = ''; c.textContent = '';
  if (titoOn()) { var duo = el('div', 'big tyduo'); var t1 = el('div', 'tyd'); t1.appendChild(titoSvg('tbig hop')); t1.appendChild(el('b', null, LXT('Evvai! 🎉 Ora la data: la segno io ✏️'))); var t2 = el('div', 'tyd'); t2.appendChild(titySvg('tywrite')); t2.appendChild(el('b', null, LXT('Ora la data: la segno io ✏️'))); duo.appendChild(t1); c.appendChild(duo); }
  else c.appendChild(el('div', 'big', '💞'));
  c.appendChild(el('h3', null, (circleSize() > 2 ? 'Siete tutti d’accordo!' : 'Siete d’accordo!')));
  c.appendChild(el('p', null, (circleSize() > 2 ? 'Lo volete tutti: ' : 'Lo volete entrambi: ') + i.p));
  if (i.u) { var bk = document.createElement('a'); bk.className = 'btn'; bk.href = i.u; bk.target = '_blank'; bk.rel = 'noopener'; bk.textContent = '🎟 ' + LXT('Prenota adesso') + ' ↗'; bk.style.cssText = 'display:block;text-align:center;text-decoration:none;margin-top:14px'; bk.onclick = function () { track('idea-match-prenota-' + (i.id.split('-').pop() || '')); }; c.appendChild(bk); track('idea-match-' + (i.id.split('-').pop() || '')); }
  // 🗺️ v329: la festa unica porta anche la mappa (per posti, cene ed esperienze; non per le cose da comprare)
  if (OGGI_ON && i.k !== 'compra') { var mp = document.createElement('a'); mp.className = 'ogmap'; var gt = gitaDi(i); mp.href = gt ? gitaUrl(gt) : gmaps(i.p + ' ' + (cityGet() || '')); mp.target = '_blank'; mp.rel = 'noopener'; var mi = el('span', 'ogmapi'); mi.innerHTML = DW_MAP; mp.appendChild(mi); var mt = el('span'); mt.appendChild(el('b', null, LXT(gt ? 'Come arrivare' : 'Apri la mappa'))); mt.appendChild(el('small', null, i.p)); mp.appendChild(mt); mp.onclick = function () { track('festa-mappa'); }; c.appendChild(mp); }
  if (i.w) { var wd = el('p', 'ogday', '📅 ' + fmtDay(i.w)); c.appendChild(wd); }
  // 🔐 v381 · dopo il primo accordo c'è qualcosa da perdere: una volta sola, la copia di sicurezza (il codice di recupero)
  try { if (OGGI_ON && srvOn() && !cloudOn() && !get('bkask', 0)) { put('bkask', 1); var bq = el('div', 'bkask'); bq.appendChild(el('b', null, '🔐 ' + LXT('Volete una copia di sicurezza?'))); bq.appendChild(el('small', null, LXT('Se perdi o cambi telefono, ritrovi piani e Reel con un codice di recupero. È cifrata: nemmeno noi la apriamo.'))); var bb = el('button', 'btn-o', LXT('Attivala')); bb.type = 'button'; bb.onclick = function () { track('copia-da-festa'); cloudStart(); bq.remove(); }; bq.appendChild(bb); c.appendChild(bq); track('copia-proposta'); } } catch (e) {}
  var go = el('button', i.u ? 'btn-o wide' : 'btn', '📅 ' + LXT(i.w ? 'Cambia giorno' : 'Scegliamo quando')); go.style.marginTop = i.u ? '8px' : '14px'; go.onclick = function () { m.classList.remove('open'); showPane('ideas'); pickDay(i); };
  c.appendChild(go);
  var q0 = c.querySelector('.bkask'); if (q0) c.appendChild(q0); // v410: prima il giorno, poi la copia
  if (OGGI_ON && ogDuo()) { var wq = el('button', 'btn-o wide', '💬 ' + ogWriteLbl()); wq.style.marginTop = '8px'; wq.onclick = function () { m.classList.remove('open'); ogWrite(i.p); }; c.appendChild(wq); }
}
$('decSi').addEventListener('click', function () { if (decMode === 'rit') ritAnswer(true); else decAnswer(true); });
$('decNo').addEventListener('click', function () { if (decMode === 'rit') ritAnswer(false); else decAnswer(false); });
$('decX').addEventListener('click', function () { $('decM').classList.remove('open'); });
(function () { var x0 = null, c = $('decC');
  c.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  c.addEventListener('touchmove', function (e) { if (x0 === null || !decCur) return; var dx = e.touches[0].clientX - x0; c.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 20 + 'deg)'; }, { passive: true });
  c.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; c.style.transform = ''; if (decCur && Math.abs(dx) > 80) { if (decMode === 'rit') ritAnswer(dx > 0); else decAnswer(dx > 0); } });
})();
function fmtDay(w) { try { var d = new Date(w + 'T12:00:00'); return d.toLocaleDateString(window.LX_LANG === 'en' ? 'en-GB' : window.LX_LANG === 'es' ? 'es-ES' : 'it-IT', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return w; } }
function pickDay(i, cb) {
  // una finestra con i giorni più usati e il calendario del telefono ben visibile (il calendario «nascosto» su iPhone non si apriva)
  var old = $('dayM'); if (old) old.remove();
  var M = el('div', 'mod open'); M.id = 'dayM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card'); M.appendChild(C); C.appendChild(el('h2', null, '📅 ' + LXT(cb ? 'Quale giorno ti va?' : 'Quando?'))); var pp = el('p', null, i.p); pp.style.marginTop = '0'; C.appendChild(pp);
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var set = function (v) { M.remove(); if (cb) { if (v) cb(v); return; } if (v && !i.w) track('piano-giorno-scelto'); if (v !== (i.w || '')) { ideaAct({ t: 'idea', a: 'when', id: i.id, w: v }); if (v) $('mh').textContent = '📅 ' + i.p + ': ' + fmtDay(v) + '. Lo vede tutto il cerchio.'; } };
  var now = new Date(), plus = function (n) { return new Date(now.getFullYear(), now.getMonth(), now.getDate() + n); }, toDow = function (w) { var n = (w - now.getDay() + 7) % 7; return plus(n || 7); };
  var row = el('div', 'backc');
  // v402: una gita si fa nel weekend; niente 25 e 26 dicembre (nel Regno Unito i treni quasi non circolano)
  var gite = []; if (gitaDi(i)) for (var g = 1; g < 22 && gite.length < 4; g++) { var gd = plus(g); if ((gd.getDay() === 6 || gd.getDay() === 0) && !(gd.getMonth() === 11 && (gd.getDate() === 25 || gd.getDate() === 26))) gite.push(['', gd]); }
  (gite.length ? gite : [['Oggi', plus(0)], ['Domani', plus(1)], ['', toDow(6)], ['', toDow(0)]]).forEach(function (o) { var b = el('button', null, o[0] ? o[0] + ' · ' + fmtDay(iso(o[1])) : fmtDay(iso(o[1])).replace(/^./, function (z) { return z.toUpperCase(); })); b.type = 'button'; b.onclick = function () { set(iso(o[1])); }; row.appendChild(b); });
  C.appendChild(row);
  var lb = el('label', 'hint', 'Oppure scegli un altro giorno:'); lb.style.display = 'block'; lb.style.margin = '12px 0 6px'; C.appendChild(lb);
  var inp = el('input'); inp.type = 'date'; inp.id = 'dayIn'; inp.value = i.w || ''; inp.min = iso(now); inp.style.cssText = 'width:100%;min-height:52px;font-size:17px'; lb.htmlFor = 'dayIn'; C.appendChild(inp);
  var duo = el('div', 'duo'); duo.style.marginTop = '14px';
  var x = el('button', 'btn-o', i.w && !cb ? 'Togli la data' : 'Annulla'); x.type = 'button'; x.onclick = function () { if (i.w && !cb) set(''); else M.remove(); }; duo.appendChild(x);
  var ok = el('button', 'btn go', 'Salva'); ok.type = 'button'; ok.onclick = function () { if (inp.value) set(inp.value); else inp.focus(); }; duo.appendChild(ok);
  C.appendChild(duo); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  document.body.appendChild(M);
}

function toCal(i) {
  var d = i.w.replace(/-/g, ''), nd = new Date(i.w + 'T12:00:00'); nd.setDate(nd.getDate() + 1);
  var d2 = nd.toISOString().slice(0, 10).replace(/-/g, ''), r = i.r && find(i.r);
  var ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Reelta//IT\r\nBEGIN:VEVENT\r\nUID:' + i.id + '@reelta\r\nDTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z\r\nDTSTART;VALUE=DATE:' + d + '\r\nDTEND;VALUE=DATE:' + d2 + '\r\nSUMMARY:' + i.p.replace(/[,;\\]/g, ' ') + '\r\nDESCRIPTION:' + ((i.o || '') + (r ? ' ' + r.u : '')).replace(/[,;\\\r\n]/g, ' ') + '\r\nBEGIN:VALARM\r\nTRIGGER:-P1D\r\nACTION:DISPLAY\r\nDESCRIPTION:' + i.p.replace(/[,;\\]/g, ' ') + '\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';
  var f; try { f = new File([ics], 'reelta-piano.ics', { type: 'text/calendar' }); } catch (e) {}
  if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: i.p }).catch(function () {}); return; }
  if (isIOS) { location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); return; }
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'reelta-piano.ics'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
// promemoria gentile: al massimo una volta a settimana, solo se ci sono piani fermi da un po'
function planNudge() {
  if (!ideas.length || Date.now() - (+get('inudge', 0)) < 7 * 864e5) return;
  var today = new Date().toISOString().slice(0, 10);
  var soon = ideas.filter(function (i) { if (!i.w || i.d) return false; var dd = (new Date(i.w + 'T12:00:00') - Date.now()) / 864e5; return dd >= -1 && dd <= 2; });
  var old = ideas.filter(function (i) { return !i.d && !i.w && Date.now() - i.ts > 10 * 864e5; });
  var dec = OGGI_ON ? [] : toDecide(); // v331: le proposte da votare stanno in Oggi (con il numero sul tasto): niente finestra «aspetta il tuo sì, sì o passo»
  if (!soon.length && !old.length && !dec.length) return;
  put('inudge', Date.now());
  var t, b;
  if (soon.length) { t = '📅 ' + soon[0].p; b = soon[0].w === today ? 'È oggi! Tutto pronto?' : '📅 ' + fmtDay(soon[0].w) + ' · Tutto pronto?'; }
  else if (dec.length) { t = '💘 ' + (dec.length === 1 ? '1 piano aspetta' : dec.length + ' piani aspettano') + ' il tuo sì'; b = 'Ci metti 10 secondi: sì o passo, e scoprite cosa vi piace a tutti e due.'; }
  else { t = '💡 ' + (old.length === 1 ? '1 piano è fermo' : old.length + ' piani sono fermi') + ' da un po’'; b = '“' + old[0].p + '” e gli altri: scegliete una data, così succede davvero.'; }
  if (document.querySelector('.mod.open')) { put('inudge', 0); return; }
  ask(t, b, dec.length && !soon.length ? 'Decidiamo' : 'Vedi i piani').then(function (y) { if (!y) return; if (OGGI_ON && dec.length && !soon.length) { showPane('oggi'); return; } showPane('ideas'); if (dec.length && !soon.length) decOpen(); });
}
// 💞 il primo piano in 60 secondi: 5 idee vere, 👍 o 👎 come in un gioco. Le idee hanno lo stesso codice sui due telefoni:
// dove dite entrambi 👍 nasce subito il vostro primo piano (e si sceglie la data).
function stItems() { var c = (typeof cityGet === 'function' && cityGet()) || ''; var L = (c && !isLon(c) && packFor(c).length) ? packFor(c) : packLon(); return L.filter(function (x) { return !/^stafford-/.test(x.s); }).slice(0, 5); }
function stKind(x) { return /[🍝🍕🍣🍜🥐🍸🫖🍔🌮🍷🍰🍦☕🥂🍽🧁🥟🍤🫕]/u.test(x.e) ? 'cibo' : /[✈🚆🚂🏖🏔🗺]/u.test(x.e) ? 'viaggio' : 'esperienza'; }
function starterOn() { return me && circleSize() >= 2 && !ideas.some(function (i) { return !/^st-/.test(i.id); }) && stItems().length >= 3; }
function starterOpen() {
  var L = stItems(), n = 0, yes = 0; if (!L.length) return; put('starter', 1); track('primo-piano-apri');
  var old = $('stM'); if (old) old.remove();
  var M = el('div', 'mod open'); M.id = 'stM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card stcard'); M.appendChild(C); document.body.appendChild(M);
  var show = function () {
    C.textContent = '';
    if (n >= L.length) {
      C.appendChild(el('div', 'ste', yes ? '💞' : '🙂'));
      C.appendChild(el('h2', null, yes ? LXT('Fatto!') : LXT('Nessuna idea vi ha convinto?')));
      C.appendChild(el('p', null, yes ? LXT('Dove anche l’altra persona dice 👍, nasce il vostro primo piano: lo trovate in Piani, pronto per scegliere il giorno.') : LXT('Nessun problema: mandate un Reel che vi piace e toccate ✨ Piano sotto il video.')));
      var ok = el('button', 'btn wide', LXT('Vai ai piani')); ok.type = 'button'; ok.onclick = function () { M.remove(); showPane('ideas'); renderIdeas(); }; C.appendChild(ok);
      track('primo-piano-fine-' + yes); return;
    }
    var x = L[n]; C.appendChild(el('div', 'stp', (n + 1) + '/' + L.length));
    var em = el('div', 'ste', x.e); C.appendChild(em); C.appendChild(el('h2', null, x.t));
    // il video vero dell'idea (stesso archivio delle Idee in città, già pronto sul server): copertina e tocco per guardarlo
    if (srvOn() && navigator.onLine !== false && !get('riserv', 0)) { var nn = n; mbCall({ a: 'pack', qs: [packQ(x)], lang: 'en', reg: 'GB' }, 20000).then(function (y) { var v = y && y.items && y.items[0]; if (!v || nn !== n || !em.isConnected) return; var a = el('a', 'stv'); a.href = 'https://www.youtube.com/shorts/' + v.id; a.target = '_blank'; a.rel = 'noopener'; var im = document.createElement('img'); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; a.appendChild(im); a.appendChild(el('span', 'covp', '▶')); em.replaceWith(a); }, function () {}); }
    C.appendChild(el('p', null, typeof x.d === 'string' ? x.d : (window.LX_T || String)(x.d.f) + ' ' + x.d.c));
    C.appendChild(el('div', 'sth', LXT('Vi andrebbe di farlo insieme?')));
    var row = el('div', 'strow');
    var no = el('button', 'btn-o', '👎 ' + LXT('No')); no.type = 'button'; no.onclick = function () { n++; show(); };
    var si = el('button', 'btn', '👍 ' + LXT('Sì')); si.type = 'button'; si.onclick = function () {
      var id = 'st-' + x.s, ex = findIdea(id);
      if (ex) ideaAct({ t: 'idea', a: 'vote', id: id, on: true });
      else ideaAct({ t: 'idea', a: 'add', i: { id: id, r: '', k: stKind(x), p: x.t, o: typeof x.d === 'string' ? x.d : '', n: me.name, ts: Date.now(), v: (function () { var v = {}; v[me.name] = 1; return v; })(), f: {}, d: false, w: '' } });
      yes++; n++; show();
    };
    row.appendChild(no); row.appendChild(si); C.appendChild(row);
    var sk = el('button', 'linkb', LXT('Più tardi')); sk.type = 'button'; sk.onclick = function () { M.remove(); }; C.appendChild(sk);
  };
  show();
}
// si apre da solo una volta, quando siete in due e non avete ancora piani
function starterAuto() { try { if (window.LX_NOSTART || OGGI_ON) return; if (!get('starter', 0) && starterOn() && !document.querySelector('.mod.open') && !document.hidden) starterOpen(); } catch (e) {} }
// si apre solo quando entrate in Piani (vedi showPane), mai all’avvio
function ideaGuide() {
  var g = el('div', 'iempty');
  if (starterOn()) { var sb = el('button', 'aibtn love'); sb.type = 'button'; sb.appendChild(el('b', null, '💞 ' + LXT('Il vostro primo piano in 60 secondi') + ' →')); sb.appendChild(el('span', null, LXT('5 idee vere vicino a voi: 👍 o 👎. Dove siete d’accordo, nasce il piano.'))); sb.onclick = starterOpen; g.appendChild(sb); }
  g.appendChild(el('h3', null, 'Dai Reel ai piani'));
  var ol = el('ol', 'isteps'); ['🎬 Vedete un Reel che vi piace', '✨ Toccate Piano sotto il video', '💘 Dite sì o passo: se piace a entrambi, si fa', '📅 Scegliete la data e mettetela in calendario'].forEach(function (t) { ol.appendChild(el('li', null, t)); }); g.appendChild(ol);
  var ex = el('div', 'card idea ex'); ex.appendChild(el('span', 'tag', 'ESEMPIO'));
  ex.appendChild(el('div', 'k', KINDS.viaggio)); ex.appendChild(el('h3', null, 'Weekend a Lisbona'));
  var ac = el('div', 'acts'); ['👍 2', '📍 Mappa', '✈️ Voli', '🏨 Hotel'].forEach(function (t) { ac.appendChild(el('span', 'r-btn', t)); }); ex.appendChild(ac);
  ex.setAttribute('aria-label', 'Esempio di piano'); g.appendChild(ex);
  var r2 = el('div', 'row2'), a = el('button', 'btn', '▶ ' + LXT('Apri Insieme')), b = el('button', 'btn-o', '+ Crea un piano');
  a.onclick = function () { showPane('main'); }; b.onclick = function () { openIdea(); };
  r2.appendChild(a); r2.appendChild(b); g.appendChild(r2);
  return g;
}

// 💘 swipe come Tinder: a destra «sì», a sinistra «passo». Quando piace a tutti e due: «È un match!» (c'era già, ora si decide col pollice)
(function () {
  var C = $('decC'); if (!C) return; var x0 = 0, y0 = 0, dx = 0, on = false;
  var stamp = function (v) { var s = C.querySelector('.dstamp'); if (!s) { s = el('div', 'dstamp'); C.appendChild(s); } s.textContent = v > 0 ? LXT('SÌ!') : LXT('PASSO'); s.className = 'dstamp ' + (v > 0 ? 'y' : 'n'); s.style.opacity = String(Math.min(1, Math.abs(v) / 90)); };
  C.addEventListener('pointerdown', function (e) { if ($('decB').hidden || e.target.closest('a,button')) return; on = true; x0 = e.clientX; y0 = e.clientY; dx = 0; C.style.transition = 'none'; try { C.setPointerCapture(e.pointerId); } catch (x) {} });
  C.addEventListener('pointermove', function (e) { if (!on) return; dx = e.clientX - x0; var dy = e.clientY - y0; if (Math.abs(dy) > Math.abs(dx) * 1.5 && Math.abs(dx) < 12) return; C.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 18) + 'deg)'; stamp(dx); });
  var end = function () { if (!on) return; on = false; C.style.transition = ''; C.style.transform = ''; var s = C.querySelector('.dstamp'); if (s) s.remove(); if (Math.abs(dx) > 90) { track('swipe-' + (dx > 0 ? 'si' : 'passo')); $(dx > 0 ? 'decSi' : 'decNo').click(); } dx = 0; };
  C.addEventListener('pointerup', end); C.addEventListener('pointercancel', end);
})();

// 💞 v378 · la memoria della coppia: «Avete deciso insieme 7 volte. L'ultima: …»
function plansMemo() {
  if (!OGGI_ON || circleSize() < 2) return null;
  var ok = ideas.filter(function (i) { return isMatch(i); }); if (ok.length < 2) return null;
  ok.sort(function (a, b) { return String(b.w || '').localeCompare(String(a.w || '')) || (b.ts || 0) - (a.ts || 0); });
  var last = ok[0], d = el('div', 'plmemo');
  d.appendChild(el('b', null, '💞 ' + LXT('Avete deciso insieme') + ' ' + ok.length + ' ' + LXT('volte')));
  d.appendChild(el('small', null, LXT('L’ultima:') + ' ' + last.p + (last.w ? ' · ' + fmtDay(last.w) : '')));
  return d;
}
// 🔁 rifare un piano già fatto: torna una proposta, con il vostro Sì già messo
function planAgain(i) {
  var v = {}; v[me.name] = 1;
  ideaAct({ t: 'idea', a: 'add', i: { id: 'rf' + Date.now().toString(36), k: i.k, p: i.p, o: i.o || '', u: i.u || '', ts: Date.now(), v: v, q: i.q || '' } });
  track('piano-rifatto'); bkToast('🔁 ' + LXT('Riproposto! Quando dice Sì anche l’altro, scegliete il giorno.'));
}
// Piani vuoti: niente pagina bianca, una frase e il bottone giusto
function plansEmpty() {
  var g = el('div', 'iempty plempty');
  g.appendChild(el('p', null, LXT('Nessun piano ancora. Qui arrivano le cose che decidete insieme.')));
  var lon = typeof decidiOpen === 'function' && isLon(cityGet() || 'Londra'); /* v385: «Decidi per noi» esiste solo a Londra: altrove il bottone porta alle proposte di oggi */
  var b = el('button', 'btn go', lon ? '🎲 ' + LXT(ogDecLbl()) : '👀 ' + LXT('Guardate le proposte di oggi')); b.type = 'button';
  b.onclick = function () { track('piani-vuoti-decidi'); if (lon) decidiOpen(); else showPane('oggi'); };
  g.appendChild(b);
  if (lon) { var o = el('button', 'plalt', LXT('Oppure guardate le proposte di oggi') + ' →'); o.type = 'button'; o.onclick = function () { showPane('oggi'); }; g.appendChild(o); }
  return g;
}
