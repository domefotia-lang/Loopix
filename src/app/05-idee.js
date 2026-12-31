/* ---- ✨ Ispirazione: gli Shorts di YouTube più visti su un argomento, da mandare alla propria persona ---- */
// cosa cerchiamo davvero su YouTube per ogni categoria (in inglese: a Londra i video migliori sono in inglese)
var INSP_QEN = ['best restaurants', 'weekend trip from', 'quick easy recipe', 'date night ideas', 'cheap travel tips', 'gift ideas'];
var INSP_T = { it: ['Ristoranti da provare', 'Weekend fuori città', 'Ricette veloci', 'Cose da fare in coppia', 'Viaggi low cost', 'Idee regalo'], en: ['Restaurants to try', 'Weekend getaways', 'Quick recipes', 'Date ideas', 'Cheap travel', 'Gift ideas'], es: ['Restaurantes para probar', 'Escapadas de fin de semana', 'Recetas rápidas', 'Planes en pareja', 'Viajes baratos', 'Ideas de regalo'] };
/* ---- 🗓️ «Cosa facciamo oggi?»: con chi, quando, budget, dove → 6 idee vere vicino a voi (video se c'è, altrimenti il sito) ---- */
// quartieri di Londra: «Vicino a me» trova il più vicino sul telefono e manda solo il nome (mai la posizione)
var OG_AREAS = [['Westminster', 51.4995, -0.1357], ['Soho', 51.5137, -0.1337], ['Covent Garden', 51.5117, -0.124], ['Camden', 51.539, -0.1426], ['King’s Cross', 51.5308, -0.1238], ['Islington', 51.5362, -0.1033], ['Hackney', 51.545, -0.0553], ['Shoreditch', 51.5265, -0.0798], ['Stratford', 51.5416, -0.0033], ['Canary Wharf', 51.5054, -0.0235], ['Greenwich', 51.4826, -0.0077], ['Lewisham', 51.4615, -0.0138], ['Eltham', 51.4508, 0.0525], ['Woolwich', 51.4906, 0.0636], ['Bromley', 51.4039, 0.0198], ['Croydon', 51.3762, -0.0982], ['Brixton', 51.4613, -0.1156], ['Clapham', 51.4618, -0.1384], ['Battersea', 51.4791, -0.1625], ['Southwark', 51.5035, -0.0804], ['Wimbledon', 51.4214, -0.2064], ['Richmond', 51.4613, -0.3037], ['Kingston', 51.4123, -0.3007], ['Hammersmith', 51.4927, -0.2339], ['Chelsea', 51.4875, -0.1687], ['Kensington', 51.5006, -0.1937], ['Notting Hill', 51.5094, -0.1967], ['Marylebone', 51.5194, -0.1499], ['Hampstead', 51.556, -0.1781], ['Highgate', 51.5716, -0.1448], ['Walthamstow', 51.5908, -0.0134], ['Tottenham', 51.5975, -0.0681], ['Wembley', 51.5588, -0.2817], ['Ealing', 51.513, -0.3089], ['Ilford', 51.559, 0.0741], ['Romford', 51.5751, 0.1857], ['Bexleyheath', 51.4573, 0.1427], ['Sutton', 51.3618, -0.1945], ['Harrow', 51.5806, -0.3416], ['Enfield', 51.6523, -0.0807]];
var OG_EM = { food: '🍽️', kids: '🧸', outdoor: '🌳', culture: '🏛️', show: '🎭', night: '🌙', activity: '🎯' };
function ogPref() { var p = {}; try { p = JSON.parse(localStorage.getItem(LSG + 'oggi') || '{}') || {}; } catch (e) {} var w = p.when || 'oggi', dt = p.date || ''; if (w === 'data' && (!/^\d{4}-\d{2}-\d{2}$/.test(dt) || dt < ogIso(new Date()))) { w = 'oggi'; dt = ''; } // un giorno già passato non vale più
  return { who: p.who || 'coppia', when: w, date: dt, bud: p.bud || 'any', where: p.where || '', wl: p.wl || '' }; }
function ogIso(x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
function ogNear(cb) {
  if (!navigator.geolocation) { cb(''); return; }
  navigator.geolocation.getCurrentPosition(function (pos) {
    var la = pos.coords.latitude, lo = pos.coords.longitude, best = '', bd = 1e9;
    OG_AREAS.forEach(function (a) { var dd = Math.hypot((a[1] - la) * 111, (a[2] - lo) * 69); if (dd < bd) { bd = dd; best = a[0]; } });
    cb(bd < 15 ? best : (Math.round(la * 10) / 10) + ', ' + (Math.round(lo * 10) / 10)); // fuori Londra: solo una zona larga ~10 km
  }, function () { cb(''); }, { maximumAge: 6e5, timeout: 9000, enableHighAccuracy: false });
}
function ogForm() {
  var p = ogPref(), c = cityGet() || 'Londra', lon = isLon(c), F = el('div', 'ogf');
  F.appendChild(el('h3', null, '🗓️ ' + LXT('Cosa facciamo oggi?')));
  F.appendChild(el('p', 'refn', LXT('Scegli e trovo idee vere vicino a voi: con il video se c’è, altrimenti il sito.')));
  var row = function (lab, key, opts) {
    var r = el('div', 'ogr'); r.dataset.k = key; r.appendChild(el('span', 'ogl', LXT(lab))); var w = el('div', 'ogc');
    opts.forEach(function (o) { var b = el('button', 'chip', LXT(o[1])); b.type = 'button'; b.setAttribute('aria-pressed', String(p[key] === o[0])); b.onclick = function () { if (o[0] === 'near') { b.textContent = '📍 …'; ogNear(function (a) { if (!a) { b.textContent = '📍 ' + LXT('Vicino a me'); $('mh').textContent = LXT('Non riesco a sapere la zona: scegline una qui sotto.'); return; } p.where = a; p.wl = a; b.textContent = '📍 ' + a; mark(); }); return; } p[key] = o[0]; if (key === 'where') p.wl = ''; mark(); }; b._k = o[0]; w.appendChild(b); });
    if (key === 'where') mark(true); // lo stato iniziale segue le stesse regole dei tocchi (anche «vicino a me» e la zona detta a Tito)
    function mark(init) { w.querySelectorAll('.chip').forEach(function (b) { b.setAttribute('aria-pressed', String(key === 'where' ? (b._k === 'near' ? !!p.wl : p.where === b._k && !p.wl) : p[key] === b._k)); }); if (init) return; lsSet(LSG + 'oggi', JSON.stringify(p)); ogChanged(p); }
    r.appendChild(w); F.appendChild(r);
  };
  row('Con chi', 'who', [['coppia', '💑 In coppia'], ['bimbi', '🧸 Con i bambini'], ['amici', '🍻 Con amici']]);
  row('Quando', 'when', [['oggi', 'Oggi'], ['sera', 'Stasera'], ['domani', 'Domani'], ['weekend', 'Questo weekend'], ['data', '📅 Un altro giorno']]);
  // 📅 calendarietto: qualsiasi giorno nei prossimi 2 mesi
  (function () {
    var qr = F.lastChild, dc = [].filter.call(qr.querySelectorAll('.chip'), function (b) { return b._k === 'data'; })[0], t0 = new Date();
    var dIn = document.createElement('input'); dIn.type = 'date'; dIn.className = 'ogd'; dIn.min = ogIso(t0); dIn.max = ogIso(new Date(t0.getTime() + 60 * 864e5));
    dIn.value = p.date || ogIso(new Date(t0.getTime() + 2 * 864e5)); dIn.hidden = p.when !== 'data'; dIn.setAttribute('aria-label', LXT('Scegli il giorno'));
    var save = function (init) { lsSet(LSG + 'oggi', JSON.stringify(p)); if (init !== true) ogChanged(p); if (p.when === 'data' && p.date) dc.textContent = '📅 ' + fmtDay(p.date); else dc.textContent = '📅 ' + LXT('Un altro giorno'); };
    var oc = dc.onclick; dc.onclick = function () { oc(); p.date = p.date || dIn.value; dIn.hidden = false; save(); try { if (dIn.showPicker) dIn.showPicker(); else dIn.focus(); } catch (e) { dIn.focus(); } };
    [].forEach.call(qr.querySelectorAll('.chip'), function (b) { if (b !== dc) b.addEventListener('click', function () { dIn.hidden = true; save(); }); });
    dIn.addEventListener('change', function () { if (!dIn.value) return; p.date = dIn.value; p.when = 'data'; [].forEach.call(qr.querySelectorAll('.chip'), function (b) { b.setAttribute('aria-pressed', String(b === dc)); }); save(); });
    qr.appendChild(dIn); save(true);
  })();
  row('Budget', 'bud', [['any', 'Qualsiasi'], ['free', 'Gratis'], ['low', '£'], ['mid', '££'], ['high', '£££']]);
  var WH = lon ? [['Central London', 'Centro'], ['North London', 'Nord'], ['South London', 'Sud'], ['East London', 'Est'], ['West London', 'Ovest']] : [['centre', 'Centro'], ['around', 'Dintorni']];
  // 📍 una zona precisa (es. «Soho», detta a Tito) è un valore vero di «where»: ha la sua chip, selezionata, così modulo e ricerca dicono la stessa cosa
  var own = p.where && !p.wl && !WH.some(function (o) { return o[0] === p.where; }) ? [[p.where, '📍 ' + p.where]] : [];
  row('Dove', 'where', [['near', p.wl ? p.wl : '📍 Vicino a me']].concat(own, WH));
  if (p.wl) { var nb = F.querySelector('.ogr:last-child .chip'); if (nb) nb.textContent = '📍 ' + p.wl; }
  var go = withIco(el('button', 'btn wide', ''), 'spark', LXT('Trova idee')); go.type = 'button';
  go.onclick = function () { if (typeof TALK !== 'undefined' && TALK.via === '§oggi') { talkRun(); return; } /* arrivato da Tito: una sola fonte per modulo, riepilogo e ricerca */ var q = ogPref(); if (!q.where) { q.where = lon ? 'Central London' : 'centre'; lsSet(LSG + 'oggi', JSON.stringify(q)); } ogRun(q, F); };
  F.appendChild(go);
  return F;
}
function ogRun(p, F) {
  var L = $('inspL'), c = cityGet() || 'Londra', lon = isLon(c), city = lon ? 'London' : c;
  L.querySelectorAll('.og').forEach(function (x) { x.remove(); });
  var anchor = F.nextSibling, put0 = function (n) { L.insertBefore(n, anchor); };
  var hd = el('p', 'og ogh', '✨ ' + LXT('Sto cercando idee vere vicino a voi…')); put0(hd);
  // ⚡ v363 · subito, mentre l'AI cerca: 4 posti già scelti da Reelta (serbatoio di «Oggi», video top già controllati), con l'etichetta che lo dice
  var fastH = el('p', 'og ogh', '⭐ ' + LXT('Intanto, scelti da Reelta'));
  try { if (lon && typeof poolLoad === 'function') poolLoad(p.when === 'stasera', function (x) {
    var its = (x.items || []).concat(x.res || []).filter(function (v) { return v && v.id && !v.u && !v.al && !v.au && v.pl && v.pl.n; }).slice(0, 4); if (!its.length || !hd.isConnected) return;
    L.insertBefore(fastH, hd); its.forEach(function (v, i) {
      var card = el('div', 'insc og ogfast'), th = el('button', 'inth'); th.type = 'button'; var im = document.createElement('img'); im.loading = 'lazy'; im.alt = ''; im.src = 'https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg'; th.appendChild(im); th.appendChild(el('span', 'inpl', '▶'));
      th.onclick = function () { track('oggi-subito'); ogView(its.map(function (z) { return ogLV(z, city); }), i); };
      card.appendChild(th); card.appendChild(el('div', 'intt', v.pl.n)); card.appendChild(el('div', 'inch', [v.pl.a, ogTipo(v.pl)].filter(Boolean).join(' · ')));
      L.insertBefore(card, hd); });
  }, function () {}); } catch (e) {}
  for (var sk = 0; sk < 4; sk++) { var sc = el('div', 'insc skel og'); sc.appendChild(el('div', 'inth')); sc.appendChild(el('div', 'skl')); sc.appendChild(el('div', 'skl s2')); put0(sc); }
  hd.scrollIntoView({ behavior: 'smooth', block: 'start' });
  var where = p.where === 'centre' ? 'the centre' : p.where === 'around' ? 'the surroundings' : p.where;
  track('oggi-' + p.who + '-' + p.when);
  mbCall({ a: 'oggi', where: where, city: city, who: p.who, when: p.when, date: p.when === 'data' ? p.date : undefined, bud: p.bud, lang: window.LX_LANG || 'it' }, 20000).then(function (x) {
    L.querySelectorAll('.og.skel').forEach(function (n) { n.remove(); });
    if (!x || x.error || !x.items || !x.items.length) { hd.textContent = x && x.error === 'limite' ? LXT('Per oggi le ricerche sono finite: domani si ricaricano. Intanto guarda le idee qui sotto.') : lon ? LXT('L’AI è molto richiesta in questo momento: riprova tra un minuto. Intanto qui sotto ci sono le idee in città scelte da noi.') : LXT('L’AI è molto richiesta in questo momento: riprova tra un minuto.'); put0(aiAskBtn(ogPrompt(p, city))); return; }
    hd.textContent = '✨ ' + LXT('Idee per voi') + ' · ' + (p.wl || LXT({ 'Central London': 'Centro', 'North London': 'Nord', 'South London': 'Sud', 'East London': 'Est', 'West London': 'Ovest', centre: 'Centro', around: 'Dintorni' }[p.where] || p.where));
    var cards = [];
    x.items.forEach(function (v, i) {
      // sito e orari solo se l'AI li ha presi da una ricerca vera (x.live): a memoria possono essere vecchi o sbagliati → mappa, che mostra il posto vero
      var su = x.live && v.u ? v.u : '', link = su || gmaps(v.n + ' ' + (v.a || city)), k = 'og-' + v.n.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24);
      var o = { k: k, it: { s: k, e: OG_EM[v.k] || '🎯', t: v.n, d: [v.a, v.p, x.live ? v.t : ''].filter(Boolean).join(' · '), l: link, b: su ? 'Sito' : 'Mappa' }, st: { u: link } };
      var card = el('div', 'insc og'), th = el('button', 'inth pkth'); th.type = 'button'; th.appendChild(el('span', 'pke', o.it.e)); card.appendChild(th);
      card.appendChild(el('div', 'intt', v.n)); card.appendChild(el('div', 'inch', [v.a, v.p].filter(Boolean).join(' · ')));
      if (v.w) card.appendChild(el('div', 'ogw', v.w)); if (v.t && x.live) card.appendChild(el('div', 'inch', '🕒 ' + v.t));
      var a = document.createElement('a'); a.className = 'btn-o wide'; a.href = link; a.target = '_blank'; a.rel = 'noopener'; withIco(a, 'pin', LXT(su ? 'Sito' : 'Mappa') + ' ↗'); a.onclick = function () { track('oggi-link'); }; card.appendChild(a);
      var go = withIco(el('button', 'btn wide', ''), 'heart', LXT('Fatelo insieme')); go.type = 'button'; go.onclick = function () { ideaWhat(o); }; card.appendChild(go);
      th.onclick = function () { IV.list = cards.map(function (z) { return z.o; }); ideaView(i); };
      put0(card); cards.push({ o: o, th: th });
    });
    put0(el('p', 'refn og', LXT(x.live ? 'Idee trovate dall’AI con la ricerca Google: controlla orari e prezzi sul sito prima di andare.' : 'Idee scelte dall’AI tra posti stabili e conosciuti: controlla orari e prezzi sul sito prima di andare.')));
    // un video per ogni idea, se esiste (canale ufficiale prima)
    mbCall({ a: 'pack', qs: x.items.map(function (v) { return { q: (v.n + ' ' + (v.a || city)).slice(0, 60), o: [v.n.toLowerCase().slice(0, 40)] }; }), lang: lon ? 'en' : (window.LX_LANG || 'it'), reg: lon ? 'GB' : cityRegion(c) }).then(function (y) {
      if (!y || !y.items) return;
      y.items.forEach(function (vv, i) { var z = cards[i]; if (!vv || !z || !z.th.isConnected) return; z.o.st.u = 'https://www.youtube.com/shorts/' + vv.id; z.th.textContent = ''; var im = document.createElement('img'); im.src = 'https://i.ytimg.com/vi/' + vv.id + '/hqdefault.jpg'; im.alt = ''; im.loading = 'lazy'; z.th.appendChild(im); z.th.appendChild(el('span', 'inpl', '▶')); z.th.classList.remove('pkth'); });
    }, function () {});
  }, function () { L.querySelectorAll('.og.skel').forEach(function (n) { n.remove(); }); hd.textContent = navigator.onLine === false ? LXT('Sei offline: ecco le idee pronte. Quelle nuove tornano con la rete.') : LXT('Non sono riuscito a trovare idee adesso: riprova tra poco.'); put0(aiAskBtn(ogPrompt(p, city))); });
}
/* ---- 🎁 Regali: per chi, occasione, budget → 6 idee concrete, con la ricerca nel negozio.
   Al server arrivano solo le tre scelte. I regali salvati restano su questo telefono: gli altri del cerchio non li vedono (sorprese al sicuro). ---- */
var RG_AFF = { 'amazon.co.uk': '', 'amazon.it': '', 'amazon.es': '', 'amazon.com': '' }; // codici affiliato: vuoti finché non c'è il via libera
// idee pronte se l'AI è occupata (mai uno schermo vuoto): [italiano, inglese, ricerca, esperienza?, prezzo]
var RG_FB = {
  lei: [['Corso di fiori freschi e composizioni', 'Floristry workshop', 'flower arranging workshop', 1, '£45–80'], ['Profumo in formato da viaggio', 'Travel-size perfume set', 'perfume discovery set women', 0, '£20–40'], ['Spa per due con tè', 'Spa day for two with tea', 'spa day for two afternoon tea', 1, '£90–160'], ['Libro di ricette illustrato', 'Illustrated cookbook', 'illustrated cookbook gift', 0, '£15–30'], ['Lezione di ballo per due', 'Dance class for two', 'dance class for two couples', 1, '£40–70'], ['Pigiama in cotone di qualità', 'Quality cotton pyjamas', 'women cotton pyjama set gift', 0, '£35–70']],
  lui: [['Kit per cocktail a casa', 'Home cocktail kit', 'cocktail making kit gift', 0, '£25–50'], ['Giro in kart', 'Go-karting session', 'go karting experience', 1, '£40–70'], ['Portafoglio sottile in pelle', 'Slim leather wallet', 'slim leather wallet men', 0, '£20–45'], ['Degustazione di birre artigianali', 'Craft beer tasting', 'craft beer tasting experience', 1, '£25–45'], ['Coltello da cucina giapponese', 'Japanese kitchen knife', 'japanese chef knife gift', 0, '£40–90'], ['Biglietti per una partita', 'Tickets to a match', 'football match tickets', 1, '£40–100']],
  noi: [['Corso di cucina italiana per due', 'Italian cooking class for two', 'italian cooking class for two', 1, '£80–140'], ['Gioco da tavolo per coppie', 'Board game for couples', 'two player board game couples', 0, '£15–35'], ['Notte in un glamping', 'A night glamping', 'glamping night for two', 1, '£90–200'], ['Album di foto da riempire insieme', 'Photo album to fill together', 'couples photo album', 0, '£20–40'], ['Cinema con divani e coperte', 'Cinema with sofas and blankets', 'luxury cinema tickets for two', 1, '£30–50'], ['Set per fondue', 'Fondue set', 'fondue set', 0, '£30–60']],
  bimbi: [['Kit da piccolo scienziato', 'Junior science kit', 'kids science experiment kit', 0, '£15–30'], ['Giornata in una fattoria con animali', 'Day at a petting farm', 'petting farm day out', 1, '£10–25'], ['Costruzioni magnetiche', 'Magnetic building tiles', 'magnetic building tiles kids', 0, '£25–50'], ['Spettacolo per bambini a teatro', 'Children’s theatre show', 'children theatre show tickets', 1, '£15–30'], ['Libro pop-up', 'Pop-up book', 'pop up book kids', 0, '£10–20'], ['Lezione di arrampicata per bambini', 'Kids climbing session', 'kids indoor climbing session', 1, '£15–25']],
  amici: [['Candela profumata artigianale', 'Hand-poured scented candle', 'hand poured scented candle', 0, '£15–30'], ['Quiz serale al pub insieme', 'Pub quiz night together', 'pub quiz night', 1, '£0–10'], ['Tazza fatta a mano', 'Handmade mug', 'handmade ceramic mug', 0, '£15–25'], ['Lezione di yoga all’aperto', 'Outdoor yoga class', 'outdoor yoga class', 1, '£10–20'], ['Gioco di carte da festa', 'Party card game', 'party card game adults', 0, '£15–25'], ['Brunch offerto', 'A brunch on you', 'best brunch spots', 1, '£20–40']],
  casa: [['Pianta grande da interno', 'Large indoor plant', 'large indoor plant delivery', 0, '£30–70'], ['Coperta in lana', 'Wool throw blanket', 'wool throw blanket', 0, '£40–80'], ['Lampada da tavolo calda', 'Warm table lamp', 'table lamp living room', 0, '£30–60'], ['Corso di bricolage per la casa', 'DIY home workshop', 'diy home workshop', 1, '£40–80'], ['Set di bicchieri da vino', 'Wine glass set', 'wine glass set', 0, '£20–45'], ['Macchina per pasta fresca', 'Pasta maker', 'pasta maker machine', 0, '£30–60']]
};
function rgFallback(per) { var en = window.LX_LANG && window.LX_LANG !== 'it'; return (RG_FB[per] || RG_FB.noi).map(function (x) { return { n: en ? x[1] : x[0], s: x[2], k: x[3] ? 'experience' : 'thing', p: x[4], w: '' }; }); }
/* ---- 🤖 «Chiedi alla tua AI»: se la nostra AI è occupata (o lo preferisci), la domanda si apre già scritta nella tua AI (ChatGPT o Gemini).
   La domanda viene anche copiata: se l'app non la inserisce da sola, basta incollarla. A noi non costa niente, e decidi tu cosa mandare. ---- */
function aiAskBtn(prompt) {
  var b = withIco(el('button', 'btn-o wide og', ''), 'spark', LXT('Chiedi alla tua AI (ChatGPT o Gemini)')); b.type = 'button';
  b.onclick = function (e) { if (e) e.stopPropagation(); tuaAi(prompt); }; return b;
}
function tuaAi(prompt) {
  var cp = function () { try { if (navigator.clipboard) navigator.clipboard.writeText(prompt).catch(function () {}); } catch (e) {} };
  var go = function (u, k) { cp(); track('tua-ai-' + k); window.open(u, '_blank', 'noopener'); };
  sheet('🤖 ' + LXT('Chiedi alla tua AI'), LXT('La domanda è già pronta (e copiata): se non compare da sola, incollala.') + '\n\n«' + prompt + '»', [
    { t: 'ChatGPT', f: function () { go('https://chatgpt.com/?q=' + encodeURIComponent(prompt), 'chatgpt'); } },
    { t: 'Gemini', f: function () { go('https://gemini.google.com/app?q=' + encodeURIComponent(prompt), 'gemini'); } },
    { t: LXT('Copia la domanda'), f: function () { cp(); track('tua-ai-copia'); $('mh').textContent = LXT('Domanda copiata: incollala nella tua AI.'); } }
  ]);
}
function ogPrompt(p, city) {
  var en = window.LX_LANG === 'en', W = { 'Central London': 'Central London', 'North London': 'North London', 'South London': 'South London', 'East London': 'East London', 'West London': 'West London', centre: en ? 'the centre' : 'il centro', around: en ? 'the surroundings' : 'i dintorni' }[p.where] || p.wl || p.where;
  var who = { coppia: en ? 'a couple' : 'una coppia', bimbi: en ? 'a family with young children' : 'una famiglia con bambini piccoli', amici: en ? 'a group of friends' : 'un gruppo di amici' }[p.who];
  var when = p.when === 'data' && p.date ? (en ? 'on ' : 'il ') + fmtDay(p.date) : ({ oggi: en ? 'today' : 'oggi', sera: en ? 'this evening' : 'stasera', domani: en ? 'tomorrow' : 'domani', weekend: en ? 'this weekend' : 'questo weekend' }[p.when]);
  var bud = { any: en ? 'any budget' : 'qualsiasi budget', free: en ? 'free only' : 'solo gratis', low: en ? 'cheap' : 'economico', mid: en ? 'mid-range' : 'medio', high: en ? 'special occasion' : 'occasione speciale' }[p.bud];
  return en ? 'Suggest 6 real things to do ' + when + ' in or near ' + W + ', ' + city + ', for ' + who + ', ' + bud + '. For each: name, area, price, why it suits us and the official website. Only places that really exist and are open.'
    : 'Suggeriscimi 6 cose vere da fare ' + when + ' a ' + W + ' o vicino, ' + city + ', per ' + who + ', ' + bud + '. Per ognuna: nome, zona, prezzo, perché è adatta e il sito ufficiale. Solo posti che esistono davvero e sono aperti.';
}
function rgPrompt(p) {
  var en = window.LX_LANG === 'en';
  var per = { lei: en ? 'her (my partner)' : 'lei (la mia compagna)', lui: en ? 'him (my partner)' : 'lui (il mio compagno)', noi: en ? 'the two of us' : 'noi due', bimbi: (en ? 'children aged ' : 'bambini di ') + (p.eta || '4-6') + (en ? '' : ' anni'), amici: en ? 'a friend' : 'un amico', casa: en ? 'our home' : 'la casa' }[p.per];
  var occ = { pensiero: en ? 'just because' : 'un pensiero senza occasione', compleanno: en ? 'a birthday' : 'un compleanno', anniversario: en ? 'an anniversary' : 'un anniversario', natale: en ? 'Christmas' : 'Natale' }[p.occ];
  var bud = { any: en ? 'any reasonable budget' : 'qualsiasi budget ragionevole', low: en ? 'under £25' : 'sotto le 25 £', mid: en ? '£25–75' : 'tra 25 e 75 £', high: en ? '£75–250' : 'tra 75 e 250 £' }[p.bud];
  return en ? 'Suggest 6 concrete, original gift ideas for ' + per + ', for ' + occ + ', budget ' + bud + ', buyable in the UK. Mix things and experiences, no clichés, with a typical price.'
    : 'Suggeriscimi 6 idee regalo concrete e originali per ' + per + ', per ' + occ + ', budget ' + bud + ', acquistabili nel Regno Unito. Mescola oggetti ed esperienze, niente idee banali, con il prezzo indicativo.';
}
function rgPref() { var p = {}; try { p = JSON.parse(lsGet(LSG + 'regali') || '{}') || {}; } catch (e) {} return { per: p.per || 'lei', occ: p.occ || 'pensiero', bud: p.bud || 'any', eta: p.eta || '4-6' }; }
function rgReg() { var c = cityGet(); if (c && isLon(c)) return 'GB'; var r = ((navigator.language || '').split('-')[1] || '').toUpperCase(); return ['GB', 'IT', 'ES', 'US', 'IE'].indexOf(r) >= 0 ? r : (window.LX_LANG === 'it' ? 'IT' : window.LX_LANG === 'es' ? 'ES' : 'GB'); }
function rgShop(v, reg) {
  if (v.k === 'experience') return { u: reg === 'GB' || reg === 'IE' ? gyg(v.s || v.n) : 'https://www.google.com/search?q=' + encodeURIComponent((v.s || v.n) + ' gift experience'), b: LXT('Cerca l’esperienza') };
  var d = { GB: 'amazon.co.uk', IE: 'amazon.co.uk', IT: 'amazon.it', ES: 'amazon.es', US: 'amazon.com' }[reg] || 'amazon.co.uk';
  return { u: 'https://www.' + d + '/s?k=' + encodeURIComponent(v.s || v.n) + (RG_AFF[d] ? '&tag=' + encodeURIComponent(RG_AFF[d]) : ''), b: LXT('Cerca e confronta') };
}
function rgList() { return get('regaliS', []); }
function rgSaved(L) {
  var old = $('rgS'); if (old) old.remove(); var S = rgList(); if (!S.length) return;
  var B = el('div', 'ogf'); B.id = 'rgS'; B.appendChild(el('h3', null, '🤫 ' + LXT('I tuoi regali segreti (li vedi solo tu)')));
  B.appendChild(el('p', 'refn', LXT('Li vedi solo tu, su questo telefono.')));
  S.forEach(function (v) {
    var r = el('div', 'rgrow'), a = document.createElement('a'), sh = rgShop(v, rgReg()); a.href = sh.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = (v.k === 'experience' ? '🎟️ ' : '🎁 ') + v.n + (v.p ? ' · ' + v.p : '') + ' ↗'; r.appendChild(a);
    var x = el('button', 'lnk', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Togli')); x.onclick = function () { put('regaliS', rgList().filter(function (z) { return z.n !== v.n; })); rgSaved(L); }; r.appendChild(x); B.appendChild(r);
  });
  L.insertBefore(B, L.firstChild ? L.firstChild.nextSibling : null);
}
function giftPut(t, per, rid) {
  t = clean(t, 80); if (!t) return false;
  if (per === 'sorpresa') { var S = rgList().filter(function (z) { return z.n !== t; }); S.unshift({ n: t, k: 'thing', p: '', s: t }); put('regaliS', S.slice(0, 30)); track('regali-sorpresa'); return true; }
  var tk = t.toLowerCase(); if (gifts.some(function (y) { return !y.got && y.per === per && String(y.t || '').toLowerCase() === tk; })) { $('mh').textContent = '🎁 ' + LXT('È già nella lista regali.'); return true; } // niente doppioni dello stesso regalo per la stessa persona
  var out = applyGift({ a: 'gadd', g: { id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: t, per: per, r: rid || '', ts: Date.now() } }, me.name);
  if (out) { sendEv(out); track('regali-lista'); } return !!out;
}
// ➕ aggiungere alla lista: dal Reel (tieni premuto) o a mano. Il nome si può correggere, poi si sceglie per chi.
function giftAdd(pre) {
  pre = pre || {}; var per = pre.per || 'fam';
  $('actT').textContent = '🎁 ' + LXT('Nella lista regali'); $('actP').textContent = LXT('Cos’è? Scrivi il regalo, poi scegli per chi.');
  var B = $('actB'); B.textContent = '';
  var inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 80; inp.id = 'gIn'; inp.placeholder = LXT('es. Lego del treno'); inp.value = clean(pre.t || '', 80); inp.setAttribute('aria-label', LXT('Il regalo')); B.appendChild(inp);
  var w = el('div', 'ogc gper');
  GPER.concat([['sorpresa', '🤫', 'Sorpresa per qualcuno del cerchio']]).forEach(function (o) { var b = el('button', 'chip', o[1] + ' ' + LXT(o[2])); b.type = 'button'; b.dataset.per = o[0]; b.setAttribute('aria-pressed', String(per === o[0])); b.onclick = function () { per = o[0]; w.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); }); nt.textContent = per === 'sorpresa' ? LXT('Resta solo sul tuo telefono: gli altri non lo vedono.') : LXT('Lo vede tutto il cerchio.'); }; w.appendChild(b); });
  B.appendChild(w);
  var nt = el('p', 'refn', LXT('Lo vede tutto il cerchio.')); B.appendChild(nt);
  var go = el('button', 'btn wide', LXT('Aggiungi')); go.type = 'button'; go.style.marginTop = '8px';
  go.onclick = function () { if (!clean(inp.value, 80)) { inp.focus(); return; } giftPut(inp.value, per, pre.r); $('actM').classList.remove('open'); $('mh').textContent = per === 'sorpresa' ? LXT('🤫 Salvato solo sul tuo telefono · lo trovi in Idee → 🎁 Regali') : LXT('🎁 Nella lista regali · la trovi in Idee → 🎁 Regali'); };
  B.appendChild(go);
  $('actX').onclick = function () { $('actM').classList.remove('open'); };
  $('actM').classList.add('open'); if (!inp.value) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 300);
}
function rgShared(L) {
  if (LX_TOLTI.regali) { if ($('rgL')) $('rgL').remove(); return; }
  var old = $('rgL'), B = el('div', 'ogf'); B.id = 'rgL';
  B.appendChild(el('h3', null, '🎁 ' + LXT('La lista regali del cerchio')));
  B.appendChild(el('p', 'refn', gifts.length ? LXT('Lista condivisa nel cerchio: chi compra segna ✓ e gli altri lo vedono, così niente doppioni. Puoi mandarla anche a nonni e parenti: loro ti rispondono su cosa prendono.') : LXT('Tieni premuto un Reel → «Nella lista regali», oppure aggiungilo qui. La vedete tutti.')));
  GPER.forEach(function (g) {
    var G = gifts.filter(function (x) { return x.per === g[0]; }); if (!G.length) return;
    B.appendChild(el('div', 'gph', g[1] + ' ' + LXT(g[2])));
    G.forEach(function (v) {
      var r = el('div', 'rgrow' + (v.got ? ' got' : '')), ck = el('button', 'gck', v.got ? '✓' : ''); ck.type = 'button'; ck.setAttribute('aria-pressed', String(!!v.got)); ck.setAttribute('aria-label', v.got ? LXT('Preso: togli il segno') : LXT('Segna come preso'));
      ck.onclick = function () { ideaAct({ t: 'idea', a: 'ggot', id: v.id, on: !v.got }); if (!v.got) return; track('regali-preso'); };
      r.appendChild(ck);
      var a = document.createElement('a'), sh = rgShop({ k: 'thing', s: v.t, n: v.t }, rgReg()); a.href = sh.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = v.t + ' ↗'; a.onclick = function () { track('regali-lista-cerca'); }; r.appendChild(a);
      r.appendChild(el('span', 'gby', v.got ? LXT('preso da') + ' ' + (v.got === me.name ? LXT('te') : v.got) : (v.n === me.name ? '' : v.n)));
      var x = el('button', 'lnk', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Togli dalla lista')); x.onclick = function () { ask(LXT('Togliere dalla lista?'), v.t, LXT('Togli'), true).then(function (y) { if (y) ideaAct({ t: 'idea', a: 'gdel', id: v.id }); }); }; r.appendChild(x);
      B.appendChild(r);
    });
  });
  var ad = withIco(el('button', 'btn-o wide', ''), 'plus', LXT('Aggiungi un regalo')); ad.type = 'button'; ad.onclick = function () { giftAdd({}); }; B.appendChild(ad);
  if (gifts.some(function (g) { return !g.got; })) { var wa = el('button', 'btn-o wide', '📲 ' + LXT('Manda la lista a nonni e parenti')); wa.type = 'button'; wa.id = 'rgWa'; wa.onclick = function () { var t = rgListText(); if (!t) return; track('regali-lista-manda'); if (navigator.share) { navigator.share({ text: t }).catch(function () {}); return; } window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); }; B.appendChild(wa); }
  if (old) old.replaceWith(B); else L.insertBefore(B, L.firstChild);
}
// 🎄 a Natale (dal 20 novembre al 24 dicembre) i regali vanno in primo piano: in Cerca, negli esempi e come occasione già scelta
function giftXmas() { var d = new Date(window.LX_NOW || Date.now()), m = d.getMonth(), g = d.getDate(); return (m === 10 && g >= 20) || (m === 11 && g <= 24); }
function rgXmas() { var p = rgPref(); p.occ = 'natale'; lsSet(LSG + 'regali', JSON.stringify(p)); track('natale-apri'); inspLoad('§regali'); var L = $('inspL'); if (L && L.scrollIntoView) try { L.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
// 📲 la lista regali fuori dal cerchio (nonni, zii): un messaggio pronto con quello che manca, e il link a Reelta in fondo
function rgListText() {
  var miss = gifts.filter(function (g) { return !g.got; }); if (!miss.length) return '';
  var lab = {}; GPER.forEach(function (g) { lab[g[0]] = g[1] + ' ' + LXT(g[2]); });
  var out = ['🎁 ' + LXT('La nostra lista regali') + (giftXmas() ? ' 🎄' : ''), ''];
  GPER.forEach(function (g) { var G = miss.filter(function (x) { return x.per === g[0]; }); if (!G.length) return; out.push(lab[g[0]]); G.forEach(function (x) { out.push('• ' + x.t); }); out.push(''); });
  out.push(LXT('Dimmi cosa prendi, così non lo compriamo due volte.')); out.push(LXT('Fatta con Reelta:') + ' ' + homeUrl() + 'scopri.html');
  return out.join('\n');
}
function rgForm() {
  var p = rgPref(), F = el('div', 'ogf');
  F.appendChild(el('h3', null, giftXmas() && p.occ === 'natale' ? '🎄 ' + LXT('Idee regalo per Natale') : '🎁 ' + LXT('Idee regalo')));
  F.appendChild(el('p', 'refn', LXT('Scegli per chi e trovo 6 idee concrete, con il link per cercarle. Quello che salvi lo vedi solo tu.')));
  var row = function (lab, key, opts) {
    var r = el('div', 'ogr'); r.appendChild(el('span', 'ogl', LXT(lab))); var w = el('div', 'ogc');
    opts.forEach(function (o) { var b = el('button', 'chip', LXT(o[1])); b.type = 'button'; b.setAttribute('aria-pressed', String(p[key] === o[0])); b.onclick = function () { p[key] = o[0]; lsSet(LSG + 'regali', JSON.stringify(p)); if (key === 'per') { var ra = F.querySelector('.ogr[data-k="eta"]'); if (ra) ra.hidden = o[0] !== 'bimbi'; } w.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); }); }; w.appendChild(b); });
    r.appendChild(w); F.appendChild(r);
  };
  row('Per chi', 'per', [['lei', '💁‍♀️ Per lei'], ['lui', '🙋‍♂️ Per lui'], ['noi', '💑 Per noi due'], ['bimbi', '🧸 Per i bimbi'], ['amici', '🤝 Per un amico'], ['casa', '🏡 Per la casa']]);
  row('Età', 'eta', [['0-3', '0–3'], ['4-6', '4–6'], ['7-9', '7–9'], ['10-12', '10–12'], ['13-16', '13–16']]); F.lastChild.hidden = p.per !== 'bimbi';
  row('Occasione', 'occ', [['pensiero', 'Un pensiero'], ['compleanno', 'Compleanno'], ['anniversario', 'Anniversario'], ['natale', 'Natale']]);
  row('Budget', 'bud', [['any', 'Qualsiasi'], ['low', '£'], ['mid', '££'], ['high', '£££']]);
  var go = withIco(el('button', 'btn wide', ''), 'spark', LXT('Trova idee regalo')); go.type = 'button';
  go.onclick = function () { rgRun(rgPref(), F); };
  F.appendChild(go);
  return F;
}
function rgRun(p, F) {
  var L = $('inspL'), reg = rgReg();
  L.querySelectorAll('.og').forEach(function (x) { x.remove(); });
  var anchor = F.nextSibling, put0 = function (n) { L.insertBefore(n, anchor); };
  var hd = el('p', 'og ogh', '🎁 ' + LXT('Cerco idee regalo…')); put0(hd);
  for (var sk = 0; sk < 4; sk++) { var sc = el('div', 'insc skel og'); sc.appendChild(el('div', 'inth')); sc.appendChild(el('div', 'skl')); sc.appendChild(el('div', 'skl s2')); put0(sc); }
  hd.scrollIntoView({ behavior: 'smooth', block: 'start' });
  track('regali-' + p.per + '-' + p.occ);
  var shared = p.per === 'noi' || p.per === 'casa' || p.per === 'bimbi'; // per lei / per lui / per un amico: niente nel cerchio, è una sorpresa
  mbCall({ a: 'regali', per: p.per, eta: p.per === 'bimbi' ? p.eta : undefined, occ: p.occ, bud: p.bud, reg: reg, lang: window.LX_LANG || 'it' }, 16000).catch(function () { return { error: 'net' }; }).then(function (x) {
    L.querySelectorAll('.og.skel').forEach(function (n) { n.remove(); });
    var fb = !x || x.error || !x.items || !x.items.length; // AI occupata: idee pronte, scelte da noi
    if (fb) x = { items: rgFallback(p.per) };
    hd.textContent = fb ? '🎁 ' + LXT(navigator.onLine === false ? 'Idee regalo pronte (sei offline: quelle nuove tornano con la rete)' : 'Idee regalo pronte (l’AI è occupata: riprova tra poco per idee nuove)') : '🎁 ' + LXT('Idee regalo per voi');
    if (fb) put0(aiAskBtn(rgPrompt(p)));
    var cards = [];
    x.items.forEach(function (v, vi) {
      var sh = rgShop(v, reg), card = el('div', 'insc og'), th = el('button', 'inth pkth'); th.type = 'button'; (function () { var em = v.k === 'experience' ? '🎟️' : '🎁'; if (typeof titoOn === 'function' && titoOn()) { var tw = el('span', 'rgtito'); tw.appendChild(titoSvg('tmini')); tw.appendChild(el('span', 'rgtb', em)); th.appendChild(tw); } else th.appendChild(el('span', 'pke', em)); })(); /* v383: Tito tiene il regalo, al posto della sola emoji */ card.appendChild(th);
      var ko = 'rg-' + v.n.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24), o0 = { k: ko, it: { s: ko, e: v.k === 'experience' ? '🎟️' : '🎁', t: v.n, d: [v.p, v.w].filter(Boolean).join(' · '), l: sh.u, b: 'Cerca' }, st: { u: sh.u } };
      th.onclick = function () { IV.list = cards.map(function (z) { return z.o; }); ideaView(vi); };
      cards.push({ o: o0, th: th });
      card.appendChild(el('div', 'intt', v.n)); card.appendChild(el('div', 'inch', [v.k === 'experience' ? LXT('Esperienza') : LXT('Oggetto'), v.p].filter(Boolean).join(' · ')));
      if (v.w) card.appendChild(el('div', 'ogw', v.w));
      var a = document.createElement('a'); a.className = 'btn-o wide'; a.href = sh.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '🔍 ' + sh.b + ' ↗'; a.onclick = function () { track('regali-cerca'); }; card.appendChild(a);
      var gp = { bimbi: 'bimbi', casa: 'casa', noi: 'noi', amici: 'amici' }[p.per];
      if (gp) { var inL = gifts.some(function (z) { return z.t === clean(v.n, 80); }), gl = el('button', inL ? 'btn-o wide' : 'btn wide', inL ? '✓ ' + LXT('Nella lista regali') : '🎁 ' + LXT('Nella lista regali del cerchio')); gl.type = 'button'; gl.disabled = inL; gl.onclick = function () { giftPut(v.n, gp, ''); gl.textContent = '✓ ' + LXT('Nella lista regali'); gl.className = 'btn-o wide'; gl.disabled = true; }; card.appendChild(gl); } else {
      var saved = rgList().some(function (z) { return z.n === v.n; });
      var sv = el('button', saved ? 'btn-o wide' : 'btn wide', saved ? '✓ ' + LXT('Tenuto segreto') : '🤫 ' + LXT('Tienilo segreto (lo vedi solo tu)')); sv.type = 'button'; sv.disabled = saved;
      sv.onclick = function () { var S = rgList().filter(function (z) { return z.n !== v.n; }); S.unshift({ n: v.n, k: v.k, p: v.p, s: v.s }); put('regaliS', S.slice(0, 30)); sv.textContent = '✓ ' + LXT('Tenuto segreto'); sv.className = 'btn-o wide'; sv.disabled = true; rgSaved(L); track('regali-segreto'); };
      card.appendChild(sv);
      }
      if (shared) {
        var k = 'rg-' + v.n.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24), o = { k: k, it: { s: k, e: v.k === 'experience' ? '🎟️' : '🎁', t: v.n, d: [v.p, v.w].filter(Boolean).join(' · '), l: sh.u, b: 'Cerca' }, st: { u: sh.u } };
        var go = withIco(el('button', 'btn-o wide', ''), 'heart', LXT('Proponilo nel cerchio')); go.type = 'button'; go.onclick = function () { ideaWhat(o); track('regali-proponi'); }; card.appendChild(go);
      }
      put0(card);
    });
    put0(el('p', 'refn og', LXT('Idee scelte dall’AI: prezzi indicativi, controlla sul negozio prima di comprare.')));
    // un video per ogni idea regalo, se ne esiste uno pertinente (altrimenti resta l'icona)
    mbCall({ a: 'pack', qs: x.items.map(function (v) { return { q: (v.s || v.n).slice(0, 60), o: [] }; }), lang: 'en', reg: reg }).then(function (y) {
      if (!y || !y.items) return;
      y.items.forEach(function (vv, i) { var z = cards[i]; if (!vv || !z || !z.th.isConnected) return; z.o.st.u = 'https://www.youtube.com/shorts/' + vv.id; z.th.textContent = ''; var im = document.createElement('img'); im.src = 'https://i.ytimg.com/vi/' + vv.id + '/hqdefault.jpg'; im.alt = ''; im.loading = 'lazy'; z.th.appendChild(im); z.th.appendChild(el('span', 'inpl', '▶')); z.th.classList.remove('pkth'); });
    }, function () {});
  }, function () { L.querySelectorAll('.og.skel').forEach(function (n) { n.remove(); }); hd.textContent = navigator.onLine === false ? LXT('Sei offline: ecco le idee pronte. Quelle nuove tornano con la rete.') : LXT('Non sono riuscito a trovare idee adesso: riprova tra poco.'); });
}
// ✨ Idee per uscire: ora è una scheda fissa in basso (prima era una finestra). inspOpen(q) ci porta e, se serve, apre un argomento.
var xplQ = '', xplAuto = false, xplAns = '', xplStory = false;
// 🟣 storie in evidenza: temi pronti che girano ogni giorno (quelli di stagione e del giorno davanti), con l'anello sui non visti questa settimana
var STORIE = [
  ['natale', '🎄', 'Natale in città', 'mercatini di Natale e luci', 1, function (m, g) { return (m === 10 && g >= 20) || (m === 11 && g <= 26); }],
  ['capodanno', '🎆', 'Capodanno', 'cose da fare a Capodanno', 1, function (m, g) { return (m === 11 && g >= 27) || (m === 0 && g <= 1); }],
  ['gennaio', '☕', 'Al caldo, spendendo poco', 'cose da fare al chiuso spendendo poco', 1, function (m, g) { return m === 0 && g >= 2; }],
  ['vale', '💝', 'San Valentino', 'idee per San Valentino in coppia', 1, function (m, g) { return m === 1 && g <= 14; }],
  ['estate', '☀️', 'Fuori all’aperto', 'cose da fare all’aperto d’estate', 1, function (m) { return m >= 5 && m <= 7; }],
  ['domenica', '🍝', 'Pranzo della domenica', 'pranzo della domenica al ristorante', 1, null, 0],
  ['cena', '💕', 'Cena romantica', 'ristorante romantico per una cena', 1, null, 5],
  ['cocktail', '🍸', 'Cocktail bar', 'cocktail bar consigliati', 1, null, 6],
  ['bimbi', '🧒', 'Con i bimbi', 'cose da fare con i bambini', 1],
  ['pioggia', '☔', 'Se piove', 'cose da fare al chiuso quando piove', 1],
  ['gite', '🚆', 'Gite di un giorno', 'gite di un giorno in treno', 1],
  ['brunch', '☕', 'Brunch', 'migliori brunch', 1],
  ['partita', '⚽', 'Guardare la partita', 'pub e sports bar dove guardare la partita', 1],
  ['giocare', '🎮', 'Giocare', 'posti dove giocare: bowling, freccette, ping pong, giochi da tavolo', 1],
  ['pub', '🍺', 'Un buon pub', 'pub tradizionali consigliati', 1],
  ['parchi', '🌳', 'Passeggiate', 'passeggiate e parchi più belli', 1],
  ['show', '🎭', 'Spettacoli e mostre', 'spettacoli e mostre da vedere', 1],
  ['casa', '🏠', 'Serata a casa', 'idee per una serata a casa in coppia', 0],
  ['ricette', '🍳', 'Ricette veloci', 'ricette veloci per cena', 0],
  ['regali', '🎁', 'Regali per bimbi', 'idee regalo per bambini', 0],
  ['gadget', '🛍️', 'Gadget utili', 'gadget utili per la casa', 0]
];
function storieOggi() {
  var d = new Date(window.LX_NOW || Date.now()), m = d.getMonth(), g = d.getDate(), day = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5), wd = (day + 4) % 7;
  var top = [], rest = [];
  STORIE.forEach(function (t) { if (t[5]) { if (t[5](m, g)) top.push(t); return; } if (t[6] === wd || (t[6] === 5 && wd === 6)) top.push(t); else if (t[0] === 'domenica' && wd >= 1 && wd <= 4) return; /* il pranzo della domenica solo da venerdì a domenica */ else rest.push(t); });
  // ogni giorno un ordine diverso (sempre lo stesso per tutto il giorno)
  rest.sort(function (a, b) { var h = function (t) { var x = day * 31; for (var i = 0; i < t[0].length; i++) x = (x * 33 + t[0].charCodeAt(i)) % 9973; return x; }; return h(a) - h(b); });
  return top.concat(rest).slice(0, 8);
}
function storieWeek() { return Math.floor((new Date(window.LX_NOW || Date.now()).getTime() / 864e5 + 3) / 7); }
function storieSeen() { try { var o = JSON.parse(localStorage.getItem(LSG + 'storie') || '{}'); return o.w === storieWeek() ? o.s || [] : []; } catch (e) { return []; } }
function storieMark(id) { var s = storieSeen(); if (s.indexOf(id) < 0) s.push(id); try { localStorage.setItem(LSG + 'storie', JSON.stringify({ w: storieWeek(), s: s })); } catch (e) {} }
function storieBar() {
  var B = el('div', 'xst'); B.id = 'xSt'; B.setAttribute('aria-label', LXT('Storie in evidenza'));
  var seen = storieSeen();
  storieOggi().forEach(function (t) {
    var b = el('button', 'xsc' + (seen.indexOf(t[0]) < 0 ? ' new' : '')), r = el('span', 'xsr'); b.type = 'button'; b.dataset.id = t[0];
    r.appendChild(el('span', 'xse', t[1])); var tk = el('span', 'xsb'); tk.appendChild(r); tk.appendChild(el('span', 'xsl', LXT(t[2]))); b.appendChild(tk);
    b.onclick = function () { storieMark(t[0]); b.classList.remove('new'); track('storia'); withCity(!!t[4], function () { var q = LXT(t[3]); if (t[4]) q = inspCity(q); xplStory = true; xplAuto = true; xplAns = '-'; inspLoad(q, !!t[4]); }); };
    B.appendChild(b);
  });
  return B;
}
// 1 · 2 · 3: il passo a cui sei si accende (Chiedi → Guarda quando escono i video → Scegli quando salvi, votate o fate un piano)
function xCtx() { // «Giovedì · sera · 10° senza pioggia»
  var p = $('xCtx'); if (!p) return; var d = new Date(window.LX_NOW || Date.now()), h = d.getHours(), g = '';
  try { g = d.toLocaleDateString(window.LX_LANG || 'it', { weekday: 'long' }); g = g.charAt(0).toUpperCase() + g.slice(1); } catch (e) {}
  var m = LXT(h < 12 ? 'mattina' : h < 18 ? 'pomeriggio' : 'sera'), w = typeof TITO_WX !== 'undefined' && TITO_WX, t = '';
  if (w) { var ek = w.ek || w.k, et = typeof w.et === 'number' ? w.et : w.t; if (typeof et === 'number') t = Math.round(et) + '° ' + LXT(ek === 'rain' ? 'con pioggia' : ek === 'snow' ? 'con neve' : 'senza pioggia'); }
  p.textContent = [g, m, t].filter(Boolean).join(' · ');
}
function xStep(n) { var t = document.querySelectorAll('#xpl .xtk'); t.forEach(function (b, i) { b.classList.toggle('on', i === n - 1); b.classList.toggle('done', i < n - 1); b.setAttribute('aria-current', i === n - 1 ? 'step' : 'false'); }); }
// 💡 Tito suggerisce mentre scrivi: completa la richiesta con i dettagli che rendono i video più giusti (tutto sul telefono, niente al server)
var X_SUG = [
  [/cen|ristor|mangi|dinner|restaur|eat/, ['cena romantica', 'cena economica stasera', 'cena con i bimbi', 'cena speciale per un anniversario']],
  [/pranz|brunch|colaz|lunch|breakf/, ['brunch della domenica', 'pranzo veloce', 'colazione buona vicino']],
  [/regal|gift|natal|christmas|compl|birthday/, ['regalo per lei sotto 50 £', 'regalo per lui', 'regalo per un bimbo di 5 anni', 'regalo di Natale per i nonni']],
  [/bimb|bambin|kid|famigl|child/, ['cosa fare con i bimbi al chiuso', 'parco giochi bello', 'museo per bambini']],
  [/weekend|gita|viagg|trip|week/, ['gita di un giorno in treno', 'weekend romantico', 'weekend low cost']],
  [/drink|cocktail|bar|pub|aperit/, ['cocktail bar con vista', 'pub con camino', 'aperitivo economico']],
  [/ricett|cucin|recipe|cook/, ['ricette veloci per cena', 'dolce facile', 'ricetta vegetariana']],
  [/piov|rain|chiuso|indoor/, ['cose da fare al chiuso', 'cinema e cena', 'escape room']],
  [/karaok|escape|bowling|attiv|activit/, ['karaoke privato', 'escape room per due', 'bowling e cena']]
];
function xSugDraw(qi, go) {
  var S = $('xSug'); if (!S) return; var v = clean(qi.value, 60).toLowerCase(); S.textContent = '';
  if (v.length < 3) { S.hidden = true; return; }
  var out = [];
  X_SUG.forEach(function (r) { if (r[0].test(v)) r[1].forEach(function (t) { t = LXT(t); if (out.length < 3 && t.toLowerCase() !== v && out.indexOf(t) < 0) out.push(t); }); });
  if (!out.length) { S.hidden = true; return; }
  S.appendChild(titoSvg('tmini'));
  out.forEach(function (t) { var b = el('button', 'chip', t); b.type = 'button'; b.onclick = function () { track('cerca-suggerita'); S.hidden = true; go(t); }; S.appendChild(b); });
  S.hidden = false;
}
function xplBuild() {
  var C = $('inspM'); if (!C || C.children.length) return;
  // 🔍 «Chiedi. Guarda. Scegli.»: una sola barra per qualsiasi cosa (comprare, mangiare, viaggiare, fare, cucinare); escono i video e sotto il pulsante giusto
  var hero = el('div', 'xhero'); var h1 = el('h2', 'xh1 sr', LXT('Cosa facciamo? Vediamo.')); hero.appendChild(h1);
  // 🎟️ lo slogan diventa tre biglietti: ognuno porta dove si fa quella cosa
  var tk3 = el('div', 'xtk3'); [['chiedi', '🔍', 'Chiedi', function () { var q = $('inspQ'); if (q) { q.focus(); try { q.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} } }], ['guarda', '▶️', 'Guarda', function () { showPane('main'); }], ['scegli', '💘', 'Scegli', function () { showPane('ideas'); }]].forEach(function (o) {
    var b = el('button', 'xtk xtk-' + o[0] + (o[0] === 'chiedi' ? ' on' : '')); b.type = 'button'; b.appendChild(el('span', 'xtke', o[1])); b.appendChild(el('i', null, String(['chiedi', 'guarda', 'scegli'].indexOf(o[0]) + 1))); b.appendChild(el('b', null, LXT(o[2]))); b.onclick = function () { track('slogan-' + o[0]); o[3](); }; tk3.appendChild(b); });
  hero.appendChild(tk3); C.appendChild(hero);
  // v338: al posto dei tre passi, una riga di contesto che si scrive da sola (giorno, momento, meteo se c'è); i passi restano nascosti per chi li cerca
  var cx = el('p', 'xctx'); cx.id = 'xCtx'; hero.appendChild(cx); xCtx();
  var tp = el('div', 'fview'); tp.id = 'inspT';
  var qi = document.createElement('input'); qi.id = 'inspQ'; qi.maxLength = 100; qi.type = 'search'; qi.enterKeyHint = 'search'; qi.placeholder = LXT('Cosa cerchi?'); qi.setAttribute('aria-label', LXT('Cosa cerchi?'));
  var qb = el('button', 'btn', ''); qb.type = 'button'; qb.setAttribute('aria-label', LXT('Cerca')); qb.appendChild(icoEl('search'));
  var go = function (v) { v = clean(v, 100); if (v.length < 3) { qi.focus(); return; } qi.value = v; qi.blur(); xplAuto = true; xplAns = ''; pickHide(); xRecAdd(v, go); track('cerca'); talkGo(v, /ristorant|cena|pranzo|brunch|colazion|\bbar\b|pub|caff|cosa fare|parc|muse|mercat|event|concert|mostr|teatr|bimbi|famiglia|serata|appuntament|weekend|gita|restaurant|dinner|lunch|cafe|coffee|things to do|park|museum|market|kids|date|night out|show|comer|cenar|restaurante|parque|museo|plan/i.test(v)); };
  qb.onclick = function () { go(qi.value); }; qi.onkeydown = function (e) { if (e.key === 'Enter') go(qi.value); };
  var rr = el('div', 'xbar'); rr.appendChild(icoEl('search')); rr.appendChild(qi); rr.appendChild(qb); C.appendChild(rr);
  C.appendChild(pickTiles()); // v400: si sceglie con i tocchi (30-scelte.js); Tito nella barra per le richieste precise
  var sg = el('div', 'xex xsug'); sg.id = 'xSug'; sg.hidden = true; C.appendChild(sg); qi.addEventListener('input', function () { xSugDraw(qi, go); });
  // 🌉 ponte: chi è entrato da «Devo decidere» vede che c'è anche la Libreria
  var nR = (typeof feed !== 'undefined' ? feed.length : 0), br = el('button', 'lnk xbridge', '📚 ' + (nR >= 3 ? LXT('Hai') + ' ' + nR + ' ' + LXT('Reel salvati: ritrovali nella Libreria') : LXT('Hai Reel salvati? Mettili in ordine')) + ' →'); br.hidden = !smartLibBridge(); br.type = 'button'; br.onclick = function () { track('ponte-libreria'); showPane('main'); setTimeout(function () { var l = $('libOpen'); if (l) l.click(); else try { titoOnce('lib', LXT('Su Instagram o TikTok tocca Condividi → Copia link, poi qui 📋 Incolla: lo metto io sullo scaffale giusto e lo ritrovi quando ti serve.')); } catch (e) {} }, 350); }; /* v396: il ponte verso la Libreria sta sotto i risultati */
  setTimeout(function () { try { titoBar(); } catch (e) {} }, 0); setTimeout(function () { try { if (curPane() === 'xpl') titoWelcome(); } catch (e) {} }, 1200);
  C.appendChild(storieBar());
  if (giftXmas()) { var xb = el('button', 'xmas', ''); xb.type = 'button'; xb.id = 'xXmas'; xb.appendChild(el('b', null, '🎄 ' + LXT('Regali di Natale'))); xb.appendChild(el('span', null, LXT('Una lista per tutta la famiglia: basta doppioni!'))); xb.appendChild(el('i', 'xchev', '›')); xb.onclick = rgXmas; C.appendChild(xb); }
  // le ultime ricerche di questo telefono (mai mandate a nessuno), poi 4 esempi generici: il «commesso» fa la domanda giusta
  var rc = el('div', 'xex xrec'); rc.id = 'xRec'; C.appendChild(rc); xRecDraw(go); try { C.insertBefore(rc, rr.nextSibling); } catch (e) {} /* v425: le ricerche recenti subito sotto la barra, come nelle app dei negozi */
  // un'unica fila di scorciatoie (scorre di lato): niente doppioni con le storie, il riquadro di Natale e «Oggi»
  var ex = el('div', 'xex xone'); ex.id = 'xOne';
  var P = [['🗓️', 'Oggi', '§oggi'], ['🍕', 'Stasera cosa mangiamo?', '§stasera'], ['🍽️', 'Dove mangiare', ''], ['🛒', 'Qualcosa da comprare', ''], ['💞', 'Mettetevi d’accordo', '§accordo'], ['📍', 'Idee in città', '§pack'], ['❤️', 'I vostri gusti', '§gusti']];
  if (OGGI_ON) P = P.filter(function (x) { return x[2] !== '§stasera' && x[2] !== '§accordo'; }).map(function (x) { return x[2] === '§oggi' ? ['🗓️', 'Cosa fare oggi', '§oggi'] : x; }); // v330: Stasera e «Mettetevi d’accordo» sono dentro Oggi
  if (!giftXmas()) P.splice(1, 0, ['🎁', 'Un regalo', '']);
  P.forEach(function (t) { var b = el('button', 'chip', t[0] + ' ' + LXT(t[1])); b.type = 'button'; if (t[2] === '§accordo') b.id = 'xAcc'; if (t[2] === '§gusti') b.id = 'xGst'; if (t[2]) b.dataset.q = t[2];
    b.onclick = function () { track('cerca-esempio'); if (!t[2]) { go(LXT(t[1])); return; } ex.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); }); inspLoad(t[2]); var L = $('inspL'); if (L && L.scrollIntoView) try { L.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} };
    ex.appendChild(b); });
  ex.addEventListener('scroll', function () { ex.classList.toggle('fine', ex.scrollLeft + ex.clientWidth >= ex.scrollWidth - 4); }, { passive: true });
  C.appendChild(ex);
  var sv0 = el('div', 'ogf xsav'); sv0.id = 'xSav'; C.appendChild(sv0); xSavDraw();
  tp.hidden = true; C.appendChild(tp);
  try { C.appendChild(titoTips()); } catch (e) {} // Tito subito sotto le scorciatoie: niente vuoto in mezzo
  try { if (!OGGI_ON) C.appendChild(dayTicket()); } catch (e) {}
  var XT = el('div', 'xtalk'); XT.id = 'xTalk'; XT.hidden = true; C.appendChild(XT); /* 💬 Tito e Zuli chiedono qui, sopra i risultati */
  var L = el('div', 'insg'); L.id = 'inspL'; C.appendChild(L);
  var rf = el('p', 'refn', 'Video pubblici da YouTube. Reelta manda a YouTube solo l’argomento che scegli.'); rf.id = 'ytNote';
  // link sempre visibili: la nostra privacy, i Termini di YouTube e la privacy di Google (li chiede YouTube a chi usa le sue API)
  [['privacy.html', 'Privacy'], ['termini.html', 'Termini'], ['https://www.youtube.com/t/terms', 'Termini di YouTube'], ['https://policies.google.com/privacy', 'Privacy di Google']].forEach(function (x, i) { rf.appendChild(document.createTextNode(i ? ' · ' : ' ')); var a = document.createElement('a'); a.href = x[0]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = LXT(x[1]); rf.appendChild(a); });
  C.appendChild(br); C.appendChild(xShareCard()); C.appendChild(rf);
  var T = INSP_T[window.LX_LANG] || INSP_T.it;
  var ob = el('button', 'chip', '🗓️ ' + (window.LX_T || String)(OGGI_ON ? 'Cosa fare oggi' : 'Oggi')); ob.type = 'button'; ob.dataset.q = '§oggi'; ob.onclick = function () { inspLoad('§oggi'); }; tp.appendChild(ob);
  var gb = el('button', 'chip', '🎁 ' + (window.LX_T || String)('Regali')); gb.type = 'button'; gb.dataset.q = '§regali'; gb.onclick = function () { inspLoad('§regali'); }; tp.appendChild(gb);
  var pb = el('button', 'chip', '📍 ' + (window.LX_T || String)('Idee in città')); pb.type = 'button'; pb.dataset.q = '§pack'; pb.onclick = function () { inspLoad('§pack'); }; tp.appendChild(pb);
  // la sfumatura a destra dice «continua»: sparisce quando sei arrivato in fondo
  tp.addEventListener('scroll', function () { tp.classList.toggle('fine', tp.scrollLeft + tp.clientWidth >= tp.scrollWidth - 4); }, { passive: true });
  T.forEach(function (t, i) { if (INSP_QEN[i] === 'gift ideas') return; var b = el('button', 'chip', t); b.type = 'button'; b.dataset.q = t; b.onclick = function () { inspLoad(t, i === 0 || i === 1 || i === 3, INSP_QEN[i]); }; tp.appendChild(b); });
}
// quando le nostre ricerche finiscono: la stessa ricerca, già scritta, nelle app dei video (risultati veri, nessun limite)
function igTag(q) { // «Bob Bob Ricard London» → bobbobricard; frasi lunghe o città da sole → '' (nessun pulsante Instagram)
  var w = String(q || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(function (x) { return x && !/^(london|londra|londres|uk|the|il|la|lo|el)$/.test(x); });
  var t = w.join('').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return w.length >= 1 && w.length <= 3 && t.length >= 4 && t.length <= 24 ? t : '';
}
function elsewhere(q) {
  var w = el('div', 'ailinks elsew'), e = encodeURIComponent(q), tag = igTag(q);
  // Instagram: l'app su iPhone ignora la ricerca per parole e apre la sua home; capisce solo gli hashtag. Hashtag se il nome è corto e chiaro, altrimenti niente pulsante
  [['▶ YouTube', 'https://www.youtube.com/results?search_query=' + e, 'yt'], ['🎵 TikTok', 'https://www.tiktok.com/tag/' + encodeURIComponent(tag), 'tt'], ['📸 Instagram', 'https://www.instagram.com/explore/tags/' + encodeURIComponent(tag) + '/', 'ig']].forEach(function (x) {
    if ((x[2] === 'ig' || x[2] === 'tt') && !tag) return; /* v383: anche l'app di TikTok apre la ricerca vuota con le parole: solo hashtag */
    var a = el('a', 'chip', LXT('Guarda su') + ' ' + x[0]); a.href = x[1]; a.target = '_blank'; a.rel = 'noopener'; a.onclick = function () { track('altrove-' + x[2]); }; w.appendChild(a);
  });
  return w;
}
function inspOpen(q) { xplQ = q || ''; track('insp-apri'); showPane('xpl'); }
// loc: ricerche di posti (ristoranti, cose da fare, ricerca libera) → si aggiunge la città, così YouTube trova video del posto e non a caso
// 🪂 v357 · mai una schermata vuota: tre scorciatoie di oggi (diverse dalla ricerca appena fatta), un tocco e si riparte
function xNoRes(q0) {
  var R = el('div', 'chips xnores'), n = 0, lq = String(q0 || '').toLowerCase();
  storieOggi().forEach(function (t) { if (n >= 3) return; var q = LXT(t[3]); if (lq.indexOf(q.toLowerCase()) >= 0) return; n++;
    var b = el('button', 'chip', t[1] + ' ' + LXT(t[2])); b.type = 'button'; b.onclick = function () { track('cerca-vuota-scorciatoia'); withCity(!!t[4], function () { xplStory = true; xplAuto = true; xplAns = '-'; inspLoad(t[4] ? inspCity(q) : q, !!t[4]); }); }; R.appendChild(b); });
  return R;
}
// ⚡ v370 · mentre il server cerca (una ricerca nuova ci mette 6–8 s), al posto dei riquadri grigi 4 posti già scelti da Reelta, con l'etichetta che lo dice.
// Solo per posti e uscite a Londra (il serbatoio è di posti); quando arrivano i risultati veri, spariscono da soli.
function xFast(L, q) {
  try {
    if (!isLon(cityGet() || 'Londra') || typeof poolLoad !== 'function') return;
    var k = (inspAct(q, q) || {}).k; if (k === 'compra' || k === 'ricetta' || k === 'come') return;
    poolLoad(false, function (x) {
      if (!L.isConnected || !L.querySelector('.insc.skel')) return; // i risultati veri sono già arrivati
      var its = (x.items || []).concat(x.res || []).filter(function (v) { return v && v.id && !v.u && !v.al && !v.au && v.pl && v.pl.n && (k !== 'cibo' || (typeof ogFood === 'function' && ogFood(v))); }).slice(0, 4); if (!its.length) return;
      var first = L.querySelector('.insc.skel'), H = el('p', 'xfh', '⭐ ' + LXT('Intanto, scelti da Reelta')); L.insertBefore(H, first);
      its.forEach(function (v, i) {
        var card = el('div', 'insc ogfast xfast'), th = el('button', 'inth'); th.type = 'button'; var im = document.createElement('img'); im.loading = 'lazy'; im.alt = ''; copV(im, v.id); th.appendChild(im); th.appendChild(el('span', 'inpl', '▶'));
        th.onclick = function () { track('cerca-subito'); ogView(its.map(function (z) { return ogLV(z, 'London'); }), i); };
        card.appendChild(th); card.appendChild(el('div', 'intt', v.pl.n)); card.appendChild(el('div', 'inch', [v.pl.a, ogTipo(v.pl)].filter(Boolean).join(' · '))); L.insertBefore(card, first);
      });
      var sk = L.querySelectorAll('.insc.skel'); for (var j = 2; j < sk.length; j++) sk[j].remove(); // restano 2 riquadri grigi: i risultati veri stanno arrivando
      track('cerca-subito-mostrati');
    }, function () {});
  } catch (e) {}
}
// ⚡ v397 · i posti ci sono già: ogni 2 secondi chiedo se i video sono pronti (nessuna quota). Dopo ~25 s resto con i posti
function piuVideo(RQ, L, x, mostra) {
  var n = 0, prima = L.querySelector('.insc.inpos'), rq = JSON.parse(JSON.stringify(RQ)); rq.att = 1;
  var fine = function (y) { if (!prima || !prima.isConnected) return; // intanto ha cercato altro
    y = y || { k: x.k, items: [], np: x.np, city: x.city, label: x.label, shop: x.shop }; y.via = 'cerca'; y.due = 1; y.feat = x.feat; y.ord = {}; x.np.forEach(function (p, i) { y.ord[p.ref] = i; }); track(y.items.length ? 'cerca-video-dopo' : 'cerca-video-no'); mostra(y); };
  var giro = function () { if (!prima || !prima.isConnected) return; if (++n > 11) return fine(null);
    mbCall(rq, 8000).then(function (y) { if (y && y.items && !y.piu) fine(y); else setTimeout(giro, 2000); }, function () { setTimeout(giro, 2500); }); };
  setTimeout(giro, 2500);
}
function inspCity(q) { var c = cityGet(); if (!c) return q; var cn = isLon(c) ? 'London' : c, l = q.toLowerCase(); return l.indexOf(cn.toLowerCase()) >= 0 || l.indexOf(c.toLowerCase()) >= 0 ? q : q + ' ' + cn; }
function inspLoad(q, loc, qx) {
  pickHide();
  if (typeof TALK !== 'undefined' && TALK.via !== q && TALK.q !== q) { TALK.q = ''; TALK.via = ''; talkHide(); } // un'altra ricerca (scorciatoie, storie): il riepilogo di Tito e Zuli sparisce
  document.querySelectorAll('#inspT .chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.q === q)); });
  if (q === '§pack') { packLoad(); return; }
  if (q === '§regali') { var L1 = $('inspL'); L1.textContent = ''; L1.appendChild(rgForm()); rgSaved(L1); rgShared(L1); track('regali-apri'); return; }
  if (q === '§accordo') { var La = $('inspL'); La.textContent = ''; La.appendChild(accordoForm()); track('accordo-apri'); return; }
  if (q === '§stasera') { if (OGGI_ON) showPane('oggi'); else seraOpen(); return; }
  if (q === '§gusti') { var Lg = $('inspL'); Lg.textContent = ''; Lg.appendChild(gustiForm()); return; }
  if (q === '§oggi') { var L0 = $('inspL'); L0.textContent = ''; L0.appendChild(ogForm()); packLoad(true); return; }
  if (q.charAt(0) === '§') xplAuto = false;
  var L = $('inspL'); L.textContent = ''; var tTip = $('titoTip'); if (tTip) tTip.hidden = true; /* un Tito solo alla volta: mentre ci sono le risposte parla lui lì */
  if (q.charAt(0) !== '§') { L.appendChild(qBubble(qx || q, xplAns)); var tl0 = titoLine(xplAns ? LXT('Ok! Cerco i video migliori per te…') : LXT('Ci penso: cerco i video migliori…'), true, titoMood(qx || q)); L.appendChild(tl0);
    // v378 · mentre il server lavora, Tito dice cosa sta facendo (a tempo: frasi generiche e vere, nessun finto progresso)
    [[1600, 'Guardo quali video sono fatti bene…'], [3400, 'Scelgo i migliori per voi…'], [6500, 'Ci siamo quasi…']].forEach(function (s) { setTimeout(function () { if (!tl0.isConnected) return; var p0 = tl0.querySelector('p'); if (p0) p0.textContent = LXT(s[1]); }, s[0]); }); }
  for (var sk = 0; sk < 4; sk++) { var sc = el('div', 'insc skel'); sc.appendChild(el('div', 'inth')); sc.appendChild(el('div', 'skl')); sc.appendChild(el('div', 'skl s2')); L.appendChild(sc); }
  if (q.charAt(0) !== '§') xFast(L, qx || q);
  var qq = loc ? inspCity(qx || q) : (qx || q);
  // un oggetto da comprare: cerco recensioni e confronti, non video qualsiasi dove compare per caso
  var buy = !loc && (inspAct(qx || q, qq) || {}).k === 'compra' && !/recension|review|reseña|migliori|best|mejores/i.test(qq);
  var qe = qq; if (buy) qq = qq + ' ' + ({ it: 'recensione', es: 'reseña' }[window.LX_LANG] || 'review');
  var featP = featFor(qe);
  var RG2 = (function () { try { var c0 = cityGet(); if (c0) { var r0 = cityRegion(c0); if (r0) return r0; } } catch (e) {} return ((navigator.language || '').split('-')[1] || '').slice(0, 2); })(), ins /* v355: i video del paese della città scelta (a Londra video britannici), non della lingua del telefono */ = function () { return mbCall({ a: 'insp', q: qq, lang: window.LX_LANG || 'it', reg: RG2 }); };
  // 🔍 dalla barra: l'AI capisce la richiesta (una domanda se serve), sceglie i video giusti e confronta; se non risponde, la ricerca di prima
  // v397: «fast» = il server manda subito i 3 posti veri (~3 s) e cerca i video in sottofondo; poi li chiediamo (piuVideo)
  var RQ = { a: 'cerca', q: clean(q, 80), ans: xplAns, pref: gustiPref(), lang: window.LX_LANG || 'it', reg: RG2 || 'GB', fast: 1 };
  var call = xplAuto ? mbCall(RQ, 28000).then(function (c) {
    if (c && c.ask) { c.via = 'cerca'; return c; }
    if (c && c.items && (c.items.length >= 3 || (c.np && c.np.length))) { c.via = 'cerca'; return c; } // v391: posti veri senza video (np) contano: niente riempitivi da altre ricerche
    if (c && c.items && c.items.length) { c.via = 'cerca'; return ins().then(function (y) { var ids = {}; c.items.forEach(function (v) { ids[v.id] = 1; }); ((y && y.items) || []).forEach(function (v) { if (!ids[v.id] && c.items.length < 6) { ids[v.id] = 1; c.items.push(v); } }); return c; }, function () { return c; }); } // v357: pochi video «solo i migliori»? si completa con le ispirazioni (stesso controllo)
    return ins(); }, ins) : ins();
  var mostra = function (x) {
    var fatti = {}; if (x && x.due) L.querySelectorAll('.insc[data-ref]').forEach(function (c) { var b = c.querySelector('.xpb'); if (b && b.dataset.done) fatti[c.dataset.ref] = b; }); // chi l'ha già mandato a votare lo ritrova così
    if (x && x.due) { L.style.minHeight = L.offsetHeight + 'px'; setTimeout(function () { L.style.minHeight = ''; }, 400); } // la pagina non salta quando arrivano i video
    L.textContent = '';
    if (q.charAt(0) !== '§') L.appendChild(qBubble(qx || q, xplAns && xplAns !== '-' ? xplAns : ''));
    if (x && x.ask) { xplAuto = false; L.appendChild(askCard(x.ask, function (a) { xplAns = a; xplAuto = true; track('cerca-domanda'); inspLoad(q, loc, qx); })); return; }
    if (!x || !x.due) { xplAnsShown = xplAns; xplAns = ''; }
    if (!x || x.error || !x.items) { L.appendChild(el('p', null, x && x.error === 'insp-off' ? 'L’ispirazione non è ancora attiva: arriva a breve.' : x && x.error === 'limite' ? 'Per oggi le nostre ricerche sono finite (domani si ricaricano): intanto guarda i video veri direttamente lì.' : 'Non sono riuscito a cercare adesso: intanto guarda i video veri direttamente lì.')); if (!x || x.error !== 'insp-off') L.appendChild(elsewhere(qe)); return; }
    if (!x.items.length && !(x.np && x.np.length)) { L.appendChild(el('p', null, LXT('Qui non ho trovato video all’altezza. Intanto prova una di queste:'))); L.appendChild(xNoRes(q)); try { titoOnce('vuoto', LXT('Qui non ho trovato video giusti. Prova a dirlo con altre parole, per esempio «ristorante romantico Soho» invece di «cena».')); } catch (e) {} L.appendChild(elsewhere(qe)); track('cerca-vuota'); return; }
    // via i video fuori tema: tengo quelli che nel titolo o nel canale nominano qualcosa della ricerca (se ne restano almeno 4)
    var STOP = { best: 1, from: 1, tips: 1, ideas: 1, with: 1, easy: 1, quick: 1, london: 1, londra: 1, londres: 1 }, W = qq.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(function (w) { return w.length > 3 && !STOP[w]; });
    var keep = x.items.filter(function (v) { var t = (v.t + ' ' + v.ch).toLowerCase(); return !W.length || W.some(function (w) { return t.indexOf(w) >= 0 || t.indexOf(w.slice(0, -1)) >= 0; }); });
    var items = x.via === 'cerca' ? x.items : keep.length >= 4 ? keep : x.items;
    if (buy && x.via !== 'cerca') { var RV = /recension|review|reseña|miglior|best|mejor|vs\b|confronto|comparison|unboxing|prova|test|consigli|guida|guide|quale|which|top \d/i, rv = items.filter(function (v) { return RV.test(v.t); }); if (rv.length >= 3) items = rv; }
    var act = actPick(x, qx || q, qq);
    L.appendChild(titoLine(x.via === 'cerca' && x.cmp ? LXT('Ecco cosa ho trovato: prima il mio confronto onesto, poi i video veri.') : x.piu ? LXT('Ecco 3 posti veri. Intanto cerco un bel video per ognuno…') : LXT('Ecco i video veri che ho trovato: tocca per guardarli.')));
    if (x.via === 'cerca' && x.cmp) { x.cmp.city = x.city || ''; L.appendChild(cmpCard(x.cmp, x.k, x.items && x.items[0] ? 'https://www.youtube.com/shorts/' + x.items[0].id : '')); if (!xplStory) xplAuto = false; track('cerca-confronto'); }
    if (x.via === 'cerca' && items && items.length) try { act1(); } catch (e) {}
    if (items && items.length) try { xStep(2); } catch (e) {}
    var RFN = x.via === 'cerca' && items && items.length && !xplStory ? refineCard(q, loc, qx, x.k) : null, posti = x.via === 'cerca' && (items || []).length + ((x.np && x.np.length) || 0) <= 3 && !!((x.np && x.np.length) || (items || []).some(function (v) { return v.pl && v.pl.n; }));
    L.classList.toggle('posti', posti); if (RFN && !posti) L.appendChild(RFN); // v395: con 3 posti, prima i posti (larghi, uno sotto l'altro) e «Affina» in fondo
    mapMem(x.items); mapMem(x.np); var city = x.city || '', plOf = function (v) { var p = v.pl; if (!p || !p.n) return null; return { u: gmaps([p.n, p.a, city].filter(Boolean).join(' ')), d: '📍 ' + [p.a, p.t].filter(Boolean).join(' · '), pr: p.p || '' }; };
    if (items && items.length > 3) { var strong = items.filter(vidStrong); if (strong.length >= 3) items = strong.concat(items.filter(function (v) { return !vidStrong(v); }).filter(function (v) { return (+v.vw || 0) >= 2000; })); }
    var ord = x.ord || {}, CS = [], metti = function (c, ref) { if (ref) { c.dataset.ref = ref; if (fatti[ref]) { var nb = c.querySelector('.xpb'); if (nb) nb.replaceWith(fatti[ref]); } } CS.push([ref && ord[ref] !== undefined ? ord[ref] : 9 + CS.length, c]); };
    if (x.ord) items = items.slice().sort(function (a, b) { return (ord[a.ref] === undefined ? 9 : ord[a.ref]) - (ord[b.ref] === undefined ? 9 : ord[b.ref]); });
    var LV = items.map(function (v) { var u = 'https://www.youtube.com/shorts/' + v.id, pp = plOf(v); var gt = gitaV(v); return { k: 'yt-' + v.id, gita: gt, it: { s: 'yt-' + v.id, e: '▶', t: pp ? v.pl.n : v.t, d: pp ? pp.d.replace(/^📍 $/, '📍 ' + (city || v.ch)) : v.ch, pr: pp ? pp.pr : '', l: gt ? gitaUrl(gt) : pp ? pp.u : act ? act.u : loc ? gmaps(qq) : u, b: gt ? 'Come arrivare' : pp ? 'Mappa' : act ? act.t : loc ? 'Mappa' : 'YouTube' }, st: { u: u } }; });
    var FT = (x.feat || []).map(function (f) { return { k: 'ft-' + f.id, it: { s: 'ft-' + f.id, e: '⭐', t: f.name, d: '⭐ ' + LXT('In evidenza'), l: f.action_url, b: f.action_label || 'Prenota' }, st: { u: f.video_url } }; });
    if (FT.length) { LV = FT.concat(LV); FT.forEach(function (o2, fi) { var c = el('div', 'insc feat'), th = el('button', 'inth'); th.type = 'button'; th.appendChild(el('span', 'inpl', '▶')); th.onclick = function () { IV.list = LV; ideaView(fi); track('feat-guarda'); }; c.appendChild(th); c.appendChild(el('div', 'ftag', '⭐ ' + LXT('In evidenza'))); c.appendChild(el('div', 'intt', o2.it.t)); var ab = el('a', 'btn wide inact', LXT(o2.it.b) + ' ↗'); ab.href = o2.it.l; ab.target = '_blank'; ab.rel = 'noopener'; ab.onclick = function () { track('feat-azione'); }; c.appendChild(ab); L.appendChild(c); }); }
    // v395: se qualche posto non ha un video buono, si vede l'elenco con tutti i posti (a schermo intero sparirebbero)
    if (xplAuto && x.np && x.np.length) { xplAuto = false; setTimeout(function () { if (curPane() === 'xpl') L.scrollIntoView({ behavior: RMO ? 'auto' : 'smooth', block: 'start' }); }, 80); }
    if (xplAuto && !LV.length) xplAuto = false; // v391: solo schede dei posti, nessun video da aprire
    if (xplAuto) { xplAuto = false; IV.list = LV; setTimeout(function () { ideaView(0, 1); }, 60); track(xplStory ? 'storia-video' : 'cerca-video'); }
    xplStory = false;
    items.forEach(function (v, vi) {
      var u = 'https://www.youtube.com/shorts/' + v.id, sent = feed.some(function (r) { return r.u === u; });
      var c = el('div', 'insc'), th = el('button', 'inth'); th.type = 'button'; th.setAttribute('aria-label', (window.LX_T || String)('Guarda') + ': ' + v.t);
      var im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; copV(im, v.id); th.appendChild(im); th.appendChild(el('span', 'inpl', '▶'));
      th.onclick = function () { IV.list = LV; ideaView(vi); track('insp-guarda'); }; // a schermo intero, come le storie: si scorre al video dopo
      c.appendChild(th);
      var pp = plOf(v); /* v407: niente scritte sopra la copertina di YouTube; zona, prezzo e visualizzazioni stanno sotto */ if (pp) { var pc = el('div', 'plc'); pc.appendChild(el('b', null, '📍 ' + v.pl.n)); var meta = [v.pl.a, v.pl.p, v.pl.t].filter(Boolean).join(' · '); if (meta) pc.appendChild(el('div', 'plm', meta)); if (!gitaV(v)) pc.appendChild(el('div', 'plsrc', '✨ ' + LXT('Dal video: verifica su Mappa e prezzi'))); c.appendChild(pc); }
      c.appendChild(el('div', 'intt', v.t)); c.appendChild(el('div', 'inch', '▶ YouTube · ' + v.ch + (fmtViews(v.vw) ? ' · 👁 ' + fmtViews(v.vw) : ''))); // v406: si vede sempre che il video viene da YouTube
      var go = el('button', 'btn-o sm inmand', sent ? '✓ Nel cerchio' : '➕ Mandalo'); go.type = 'button'; go.disabled = sent;
      go.onclick = function () { postAll(u, ''); go.textContent = '✓ ' + (window.LX_T || String)('Mandato'); go.disabled = true; track('insp-manda'); };
      var AR = el('div', 'inacts'); c.appendChild(AR); c.appendChild(go); var gm = gitaV(v); if (pp) { var mp = el('a', 'btn-o inact', gm ? '🚆 ' + LXT('Come arrivare') : '📍 ' + LXT('Mappa e prezzi')); mp.href = gm ? gitaUrl(gm) : pp.u; mp.target = '_blank'; mp.rel = 'noopener'; mp.onclick = function () { track(gm ? 'gita-come-arrivare' : 'cerca-locale-mappa'); }; AR.appendChild(mp); AR.appendChild(planBtn({ k: x.k === 'come' ? 'altro' : x.k, p: v.pl.n, o: [v.pl.a, v.pl.p, v.pl.t].filter(Boolean).join(' · '), q: gm ? 'gita: ' + gm : [v.pl.n, v.pl.a, city].filter(Boolean).join(' ') })); } else if (act) { var ab = el('a', 'btn inact', act.b); ab.href = act.u; ab.target = '_blank'; ab.rel = 'noopener'; ab.onclick = function () { track('insp-' + act.k); }; AR.appendChild(ab); } if (!AR.childNodes.length) AR.remove(); metti(c, v.ref);
    });
    // 📊 v390 · contatore anonimo del pilot: quanti posti veri ha dato la ricerca (0–3) e se è passata dalla ricerca nuova
    if (x.via === 'cerca' && /^(cibo|esperienza)$/.test(x.k || '') && !x.piu) { var nP = Math.min(3, (items || []).filter(function (v) { return v.pl && v.pl.n; }).length + ((x.np && x.np.length) || 0)); track('cerca-posti-' + nP + (x.np ? '-nuova' : '')); }
    // v391 · ricerca universale: i posti veri (verificati su Google Maps) senza un video buono restano come scheda, con mappa e voto. Il posto conta più del video
    if (x.via === 'cerca' && x.np && x.np.length) x.np.slice(0, 3).forEach(function (p) {
      if (!p || !p.n) return; var c = el('div', 'insc inpos'), pc = el('div', 'plc'); if (x.piu) { c.classList.add('incerca'); c.appendChild(el('div', 'inth')); } pc.appendChild(el('b', null, '📍 ' + p.n)); var mt = [p.a, p.t].filter(Boolean).join(' · '); if (mt) pc.appendChild(el('div', 'plm', mt)); c.appendChild(pc);
      c.appendChild(el('div', 'inch', x.piu ? '🎬 ' + LXT('Cerco un bel video di questo posto…') : LXT('Posto verificato su Google Maps · ancora nessun video buono')));
      var AR = el('div', 'inacts'), mp = el('a', 'btn-o inact', '📍 ' + LXT('Mappa e prezzi')); mp.href = gmaps([p.n, p.a, city].filter(Boolean).join(' ')); mp.target = '_blank'; mp.rel = 'noopener'; mp.onclick = function () { track('cerca-posto-mappa'); }; AR.appendChild(mp);
      AR.appendChild(planBtn({ k: x.k === 'come' ? 'altro' : x.k, p: p.n, o: [p.a, p.t].filter(Boolean).join(' · '), q: [p.n, p.a, city].filter(Boolean).join(' ') })); c.appendChild(AR); metti(c, p.ref);
    });
    CS.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (z) { L.appendChild(z[1]); }); // i posti già mostrati restano al loro posto
    if (x.piu) piuVideo(RQ, L, x, mostra);
    // v386 · pochi video per un posto (es. Reggio Calabria: ne esiste 1 buono): completo con la mappa, invece di lasciare la pagina quasi vuota. Solo un link: niente dati salvati
    if (x.via === 'cerca' && /^(cibo|esperienza|viaggio)$/.test(x.k || '') && items.length + ((x.np && x.np.length) || 0) < 3 && (city || x.shop)) { var mc = el('div', 'insc inmap'), ma = el('a', 'btn wide', '📍 ' + (x.k === 'cibo' ? LXT('Altri ristoranti su Google Maps') : LXT('Altri posti su Google Maps'))); ma.href = gmaps(x.shop || (qq + ' ' + city)); ma.target = '_blank'; ma.rel = 'noopener'; ma.onclick = function () { track('cerca-mappa-piu'); }; mc.appendChild(el('p', 'refn', items.length ? LXT('Qui ho trovato pochi video davvero buoni. Sulla mappa ne vedi altri, con foto e recensioni:') : LXT('Sulla mappa vedi i posti con foto e recensioni:'))); mc.appendChild(ma); L.appendChild(mc); }
    if (RFN && posti) L.appendChild(RFN);
    if (!x.piu) try { titoCrazySearch(L, q); } catch (e) {}
  };
  call.then(function (x) { return featP.then(function (F) { if (x && F.length) x.feat = F; return x; }); }).then(mostra, function () { L.textContent = ''; L.appendChild(el('p', null, navigator.onLine === false ? LXT('Sei offline: la ricerca torna con la rete.') : 'Non sono riuscito a cercare adesso: intanto guarda i video veri direttamente lì.')); L.appendChild(elsewhere(qe)); });
}
/* ---- 📍 Idee in città: cose da fare in due (o in gruppo) dove vivi, con il link per prenotare. Contiamo chi lo tocca. ---- */
// dal video alla realtà: sotto ogni video trovato, dove comprarlo o prenotarlo, in base a cosa si cerca.
// I codici affiliato (RG_AFF e simili) si aggiungono solo dopo il via libera: finché sono vuoti è un link normale.
// ⭐ In evidenza: video di attività che ce l'hanno chiesto (approvati a mano), per parole chiave. Arrivano solo link pubblici, mai email.
// 🔖 Salvati per dopo: video trovati in Cerca, solo su questo telefono (con il loro pulsante Compra/Prenota)
function savList() { try { var a = JSON.parse(lsGet(LSG + 'salvati') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && typeof x.k === 'string' && typeof x.t === 'string'; }).slice(0, 30) : []; } catch (e) { return []; } }
function savHas(k) { return savList().some(function (x) { return x.k === k; }); }
function savToggle(o) {
  var a = savList(), had = a.some(function (x) { return x.k === o.k; });
  a = a.filter(function (x) { return x.k !== o.k; });
  if (!had) a.unshift({ k: o.k, t: clean(o.it.t, 90), d: clean(o.it.d || '', 60), u: o.st && /^https:\/\//.test(o.st.u) ? String(o.st.u).slice(0, 300) : '', l: /^https:\/\//.test(o.it.l || '') ? String(o.it.l).slice(0, 400) : '', b: clean(o.it.b || '', 30), ts: Date.now() });
  lsSet(LSG + 'salvati', JSON.stringify(a.slice(0, 30))); xSavDraw(); return !had;
}
function xSavDraw() {
  var B = $('xSav'); if (!B) return; B.textContent = ''; var a = savList(); B.hidden = !a.length; if (!a.length) return;
  B.appendChild(el('h3', null, '🔖 ' + LXT('Salvati per dopo')));
  a.slice(0, 8).forEach(function (x) {
    var r = el('div', 'rgrow'), t = el('button', 'lnk savt', x.t); t.type = 'button';
    t.onclick = function () { IV.list = savList().filter(function (y) { return y.u; }).map(function (y) { return { k: y.k, it: { s: y.k, e: '▶', t: y.t, d: y.d, l: y.l, b: y.b }, st: { u: y.u } }; }); ideaView(Math.max(0, IV.list.findIndex(function (y) { return y.k === x.k; }))); track('cerca-salvati-apri'); };
    r.appendChild(t);
    if (x.l) { var a2 = el('a', 'chip', LXT(x.b || 'Apri') + ' ↗'); a2.href = x.l; a2.target = '_blank'; a2.rel = 'noopener'; a2.onclick = function () { track('cerca-salvati-azione'); }; r.appendChild(a2); }
    var d = el('button', 'lnk', '✕'); d.type = 'button'; d.setAttribute('aria-label', LXT('Togli dai salvati')); d.onclick = function () { lsSet(LSG + 'salvati', JSON.stringify(savList().filter(function (y) { return y.k !== x.k; }))); xSavDraw(); }; r.appendChild(d);
    B.appendChild(r);
  });
}
function xRecList() { try { var a = JSON.parse(lsGet(LSG + 'recenti') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }).slice(0, 4) : []; } catch (e) { return []; } }
function xRecAdd(v, go) { var GEN = [LXT('Un regalo'), LXT('Dove mangiare'), LXT('Cosa fare questo weekend'), LXT('Qualcosa da comprare')]; if (GEN.indexOf(v) >= 0) return; var a = xRecList().filter(function (x) { return x.toLowerCase() !== v.toLowerCase(); }); a.unshift(v); lsSet(LSG + 'recenti', JSON.stringify(a.slice(0, 3))); xRecDraw(go); }
function xRecDraw(go) {
  var R = $('xRec'); if (!R) return; R.textContent = ''; var a = xRecList(); R.hidden = !a.length;
  a.forEach(function (t) { var w = el('span', 'chip xrc'), b = el('button', null, '🕘 ' + t); b.type = 'button'; b.onclick = function () { go(t); }; var x = el('button', 'xrx', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Togli dalle ricerche recenti')); x.onclick = function () { lsSet(LSG + 'recenti', JSON.stringify(xRecList().filter(function (y) { return y !== t; }))); xRecDraw(go); }; w.appendChild(b); w.appendChild(x); R.appendChild(w); });
}
function askCard(a, cb) {
  var c = el('div', 'ogf askc'), h = el('h3', 'askh'); if (titoOn()) h.appendChild(titoSvg('tmini hop')); else h.appendChild(document.createTextNode('💬 ')); h.appendChild(el('span', null, a.q)); c.appendChild(h); // è Tito che chiede
  var w = el('div', 'xex'); (a.o || []).forEach(function (o) { var b = el('button', 'chip', o); b.type = 'button'; b.onclick = function () { cb(o); }; w.appendChild(b); });
  var sk = el('button', 'lnk', LXT('Salta, mostrami i video')); sk.type = 'button'; sk.onclick = function () { cb('-'); }; c.appendChild(w); c.appendChild(sk); return c;
}
// ⚖️ confronto rapido scritto dall'AI dai video trovati: pro, contro, prezzo indicativo, e il link per cercarlo
// 📅 dal risultato al piano: entra in Piani (con data, calendario, «com'è andata?» e il ricordo); vote = il mio sì già dato
function xPlan(o) { var v = {}; if (o.vote) v[me.name] = 1; var k = KINDS[o.k] ? o.k : 'altro', id = uid(8); ideaAct({ t: 'idea', a: 'add', i: { id: id, r: '', k: k, p: cleanT(o.p, 60), o: clean(o.o || '', 200), ts: Date.now(), v: v, q: clean(o.q || '', 60) } }); track(o.vote ? 'cerca-facciamolo' : 'cerca-votate'); return id; }
function planBtn(o) { var duo = typeof circleSize === 'function' && circleSize() >= 2 && typeof names !== 'undefined' && names.length > 1; var b = el('button', duo ? 'btn xpb xpv' : 'btn-o sm xpb', duo ? '🗳️ ' + LXT('Fatela votare') : '📅 ' + LXT('Facciamolo')); b.type = 'button'; b.onclick = function () { if (b.dataset.done) { showPane('ideas'); return; } xPlan({ k: o.k, p: o.p, o: o.o, q: o.q, vote: true }); b.dataset.done = '1'; track(duo ? 'cerca-voto' : 'cerca-piano'); b.textContent = duo ? '✓ ' + LXT('Mandata a votare · apri') : '✓ ' + LXT('Nei Piani · apri'); try { titoOnce('piano', duo ? LXT('Fatto! Il tuo sì c’è già: appena dice sì anche l’altra persona, è deciso.') : LXT('Bella scelta! L’ho messo nei Piani: scegliete il giorno e ve lo ricordo io.'), [{ t: LXT('Vai ai Piani'), f: function () { titoHide(); showPane('ideas'); } }, { t: LXT('Dopo'), f: titoHide }]); } catch (e) {} }; return b; }
// 🎛️ «affina parlando»: più economico, più vicino… rifà la scelta sugli stessi video cercati, senza ricominciare
function refineCard(q, loc, qx, k) {
  var c = el('div', 'ogf afn'); c.appendChild(el('h3', null, '🎛️ ' + LXT('Affina i risultati')));
  if (xplAnsShown && xplAnsShown !== '-') c.appendChild(el('p', 'refn', '✓ ' + LXT('Adesso:') + ' ' + xplAnsShown));
  var CH = k === 'cibo' ? ['Più economico', 'Più elegante', 'Vicino al centro', 'Senza glutine', 'Vegetariano'] : k === 'compra' ? ['Più economico', 'Il migliore', 'Per principianti', 'Più piccolo'] : k === 'viaggio' ? ['Più economico', 'Con i bimbi', 'Weekend breve', 'Al mare'] : ['Più economico', 'Con i bimbi', 'Al chiuso', 'Più vicino'];
  var go = function (t) { t = clean(t, 40); if (t.length < 2) return; xplAuto = true; xplAns = t; track('cerca-affina'); inspLoad(q, loc, qx); var L = $('inspL'); if (L && L.scrollIntoView) try { L.scrollIntoView({ block: 'start' }); } catch (e) {} };
  var w = el('div', 'xex'); CH.forEach(function (t) { var b = el('button', 'chip', LXT(t)); b.type = 'button'; b.onclick = function () { go(LXT(t)); }; w.appendChild(b); }); c.appendChild(w);
  var r = el('div', 'afr'), i = el('input'); i.type = 'text'; i.maxLength = 40; i.placeholder = LXT('Oppure scrivilo tu: es. vicino a Soho, sotto 40 £'); i.id = 'afnQ'; var b = el('button', 'btn sm', LXT('Affina')); b.type = 'button'; b.onclick = function () { go(i.value); }; i.onkeydown = function (e) { if (e.key === 'Enter') go(i.value); };
  r.appendChild(i); r.appendChild(b); c.appendChild(r);
  return c;
}
var xplAnsShown = '';
// ⚙️ i tuoi gusti: restano sul telefono e accompagnano ogni ricerca (così l'app non chiede ogni volta)
function gustiGet() { try { var o = JSON.parse(localStorage.getItem(LSG + 'gusti') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
// 🎟️ «Il biglietto di oggi per voi due»: tre video veri al giorno, scelti dai gusti di tutti e due.
// Un «sì» lo mette nei Piani con il tuo voto; se dice sì anche l'altra persona, è fatta (con Tito e Zuli).
// Una sola ricerca al giorno per coppia: la richiesta è uguale sui due telefoni, così il server risponde dalla cache.
var TK_Q = ['cose da fare insieme questo weekend', 'ristoranti per una cena a due', 'idee per una serata diversa', 'posti belli da scoprire in città', 'esperienze da fare in coppia', 'mercatini ed eventi questa settimana', 'brunch e caffè speciali', 'musei e mostre da vedere', 'locali con musica dal vivo', 'passeggiate e parchi più belli', 'cocktail bar consigliati', 'cose insolite da fare in città', 'cibo di strada e mercati', 'attività al chiuso per due'];
function tkPref() { var all = {}, o = gustiOthers(); Object.keys(o).forEach(function (n) { all[n] = o[n]; }); if (me && me.name) all[me.name] = gustiGet(); return clean(Object.keys(all).sort().map(function (n) { var t = gustiLine(all[n] || {}); return t ? n + ': ' + t : ''; }).filter(Boolean).join(' | '), 220); }
function tkDay() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
// 👁 video «forti»: tante visualizzazioni o un canale con tanti iscritti (i piccoli e blandi restano fuori se ce ne sono abbastanza)
function vidPop(v) { return Math.log10(1 + (+v.vw || 0)) + 0.8 * Math.log10(1 + (+v.sub || 0)); }
function vidStrong(v) { return (+v.vw || 0) >= 20000 || (+v.sub || 0) >= 50000; }
function vidPick(a, n) { var s = a.filter(vidStrong); return (s.length >= n ? s : a.slice()).sort(function (x, y) { return vidPop(y) - vidPop(x); }); }
function fmtViews(n) { n = +n || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : n ? String(n) : ''; }
function tkLoad(cb, fail) {
  var key = LSG + 'tkday', c = null, today = tkDay(); try { c = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
  if (c && c.d === today && c.items && c.cv === 2) { cb(c); return; } // v334: le copie vecchie (senza riserva) si riscaricano una volta
  if (navigator.webdriver && !window.LX_TK) { fail && fail(); return; }
  var city = cityGet() || '', q = LXT(TK_Q[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % TK_Q.length]) + (city ? ' ' + city : '');
  mbCall({ a: 'cerca', q: q, ans: '-', pref: tkPref(), lang: window.LX_LANG || 'it', reg: ((navigator.language || '').split('-')[1] || '').slice(0, 2) || 'GB' }, 28000).then(function (x) {
    if (!x || !x.items || !x.items.length) { fail && fail(); return; } var raw = x.items.slice(); x.items = vidPick(x.items, 3); var all = x.items.filter(function (v) { return v.pl && v.pl.n; }).concat(x.items.filter(function (v) { return !(v.pl && v.pl.n); })); raw.forEach(function (v) { v.wd = ideaWild(v.t, v.wd) ? 1 : 0; }); var W1 = all.filter(function (v) { return v.wd; }), S2 = all.filter(function (v) { return !v.wd; }); var it = (W1.length && S2.length >= 2 ? S2.slice(0, 1).concat(W1.slice(0, 1), S2.slice(1, 2)) : all.slice(0, 3));
    var v = { d: today, k: x.k || 'esperienza', city: x.city || city, items: it, res: all.concat(raw.filter(function (v) { return all.indexOf(v) < 0; })).slice(0, 20), cv: 2 }; /* v333: anche i video meno forti restano di riserva per «Proponi altro» */ try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} cb(v);
  }).catch(function () { fail && fail(); });
}
var TK_VK = LSG + 'tkseen';
function tkPick(x) { // 3 video della rosa di oggi mai visti su questo telefono (uno «pazzo» se c'è); visti tutti → storico svuotato e si rimescola
  var seen = []; try { seen = JSON.parse(localStorage.getItem(TK_VK) || '[]'); } catch (e) {} if (!Array.isArray(seen)) seen = [];
  var skip = get('tkskip', {}), P = x.pool.filter(function (v) { return v && v.id && !skip[v.id]; }), U = P.filter(function (v) { return seen.indexOf(v.id) < 0; });
  if (U.length < 3) { seen = seen.filter(function (id) { return !P.some(function (v) { return v.id === id; }); }); U = P.slice(); }
  U = p2Mescola(U); var W1 = U.filter(function (v) { return v.wd; }), S2 = U.filter(function (v) { return !v.wd; });
  var it = W1.length && S2.length >= 2 ? [S2[0], W1[0], S2[1]] : U.slice(0, 3);
  it.forEach(function (v) { if (seen.indexOf(v.id) < 0) seen.push(v.id); }); try { localStorage.setItem(TK_VK, JSON.stringify(seen.slice(-300))); } catch (e) {}
  return it;
}
function dayTicket() {
  var W = el('div', 'tkday'); W.id = 'tkDay'; W.hidden = true;
  var duo = typeof circleSize === 'function' && circleSize() > 1;
  var draw = function (x) {
    W._x = x; W.textContent = ''; W.hidden = false;
    var xp = x.pool || x.res; if (xp && xp.length > 3 && !W._pick) { W._pick = tkPick({ pool: xp }); } // una volta per apertura (ridisegnare dopo un sì non cambia le idee)
    if (W._pick) x = { d: x.d, k: x.k, city: x.city, pool: x.pool, res: x.res, cv: x.cv, items: W._pick };
    var H = el('div', 'tkdh'); H.appendChild(el('b', null, '🎟️ ' + LXT(duo ? 'Il biglietto di oggi per voi due' : 'Il biglietto di oggi per te'))); H.appendChild(el('small', null, LXT(duo ? 'Tre idee vere: se dite sì tutti e due, è fatta.' : 'Tre idee vere, scelte dai tuoi gusti.'))); W.appendChild(H);
    var R = el('div', 'tkdr'), skip = get('tkskip', {}), tkWild = 0;
    var LV = x.items.map(function (v) { var u = 'https://www.youtube.com/shorts/' + v.id; return { k: 'yt-' + v.id, it: { s: 'yt-' + v.id, e: '▶', t: v.pl && v.pl.n ? v.pl.n : v.t, d: v.pl && v.pl.n ? '📍 ' + [v.pl.a, v.pl.t].filter(Boolean).join(' · ') : v.ch, l: v.pl && v.pl.n ? gmaps([v.pl.n, v.pl.a, x.city].filter(Boolean).join(' ')) : u, b: v.pl && v.pl.n ? 'Mappa' : 'YouTube' }, st: { u: u } }; });
    x.items.forEach(function (v, vi) {
      if (skip[v.id]) return;
      var id = 'tk' + v.id.replace(/[^\w]/g, '').slice(0, 11), ex = findIdea(id), mine = ex && ex.v && ex.v[me.name], oth = ex ? Object.keys(ex.v || {}).filter(function (n) { return n !== me.name; }) : [];
      var c = el('div', 'tkdc'), th = el('button', 'tkth'); th.type = 'button'; th.setAttribute('aria-label', LXT('Guarda') + ': ' + v.t);
      var im = document.createElement('img'); im.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; im.alt = ''; im.loading = 'lazy'; th.appendChild(im); th.appendChild(el('span', 'inpl', '▶'));
      th.onclick = function () { IV.list = LV; ideaView(vi); track('biglietto-guarda'); }; c.appendChild(th);
      var name = v.pl && v.pl.n ? v.pl.n : v.t; c.appendChild(el('div', 'tkdt', name)); var wd = ideaWild(v.t, v.wd), sg = wd && !tkWild ? ideaSig(true) : null; if (sg) { tkWild = 1; c.appendChild(sg); } // Tito parla solo sull'idea davvero pazza, una volta
      if (oth.length && !mine) c.appendChild(el('div', 'tkdo', '💞 ' + oth.join(', ') + ' ' + LXT('ha detto sì!')));
      var B = el('div', 'tkdb');
      if (mine) { var ok = el('button', 'tkok', isMatch(ex) ? '💞 ' + LXT('Fatta! Apri') : '✓ ' + LXT('Nei Piani')); ok.type = 'button'; ok.onclick = function () { showPane('ideas'); }; B.appendChild(ok); }
      else {
        var si = el('button', 'tksi', '👍 ' + LXT('Ci sto')); si.type = 'button';
        si.onclick = function () { var vv = {}; vv[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: id, r: '', k: KINDS[x.k] ? x.k : 'esperienza', p: clean(name, 60), o: 'https://www.youtube.com/shorts/' + v.id, ts: Date.now(), v: vv, q: '' } }); track('biglietto-si'); draw(x); };
        var no = el('button', 'tkno', LXT('Passa')); no.type = 'button'; no.onclick = function () { skip[v.id] = 1; put('tkskip', skip); track('biglietto-passo'); draw(x); };
        B.appendChild(si); B.appendChild(no);
      }
      c.appendChild(B); R.appendChild(c);
    });
    if (!R.childNodes.length) { W.appendChild(el('p', 'refn', '✓ ' + LXT('Per oggi è tutto: domani Tito ne porta altri tre.'))); return; }
    W.appendChild(R);
    // 🤪 sotto le tre idee «serie» di Zuli, Tito mette la sua idea pazza del giorno (si tocca Tito per cambiarla)
    try { if (titoOn()) { var z = el('div', 'tkdz'), zf = titoCrazySvg('tmini tczf'), zb = el('div', 'tkdzb'); zb.appendChild(el('b', null, LXT('E se invece…'))); var zfill = function () { zb.querySelectorAll('.chip').forEach(function (k) { k.remove(); }); titoCrazyPick(1).forEach(function (o) { var k = el('button', 'chip', o[0]); k.type = 'button'; k.onclick = function () { track('biglietto-pazza'); titoCrazyGo(o); }; zb.appendChild(k); }); }; zfill();
      zf.setAttribute('role', 'button'); zf.setAttribute('tabindex', '0'); zf.setAttribute('aria-label', LXT('Tito: un’altra idea pazza')); zf.addEventListener('click', function () { zf.classList.remove('tczjump'); void zf.getBoundingClientRect(); zf.classList.add('tczjump'); zfill(); track('biglietto-pazza-cambia'); });
      z.appendChild(zf); z.appendChild(zb); W.appendChild(z); } } catch (e) {}
  };
  W._draw = draw; setTimeout(function () { tkLoad(draw); }, 0);
  return W;
}
// 🍕 «Stasera cosa mangiamo?»: 5 posti veri con il loro video; ognuno scorre sul suo telefono (❤️ / ❌).
// Ogni ❤️ è un voto nei Piani: il primo posto che piace a tutti e due vince («Siete d'accordo!», con Tito e Zuli).
// Una sola ricerca a sera per coppia: stessa richiesta sui due telefoni → il server risponde dalla cache.
function seraLoad(cb, fail) {
  var key = LSG + 'sera', c = null, today = tkDay(); try { c = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
  if (c && c.d === today && c.items && c.items.length && c.cv === 2) { cb(c); return; }
  if (navigator.webdriver && !window.LX_TK) { fail && fail(); return; }
  var city = cityGet() || '', g = gustiGet(), q = LXT('ristoranti per cena stasera') + (city ? ' ' + city : '');
  mbCall({ a: 'cerca', q: q, ans: LXT('Cena') + ' ' + (g.b || '££'), pref: tkPref(), lang: window.LX_LANG || 'it', reg: ((navigator.language || '').split('-')[1] || '').slice(0, 2) || 'GB' }, 28000).then(function (x) {
    var it = x && x.items ? x.items.filter(function (v) { return v.pl && v.pl.n; }).slice(0, 20) : []; // v334: 10 nel mazzo + riserva
    if (!it.length) { fail && fail(); return; }
    var v = { d: today, city: x.city || city, items: it, cv: 2 }; try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} cb(v);
  }).catch(function () { fail && fail(); });
}
function seraOpen() {
  var old = $('smM'); if (old) old.remove(); track('stasera-apri');
  var M = el('div', 'mod open smm'); M.id = 'smM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true'); M.setAttribute('aria-label', LXT('Stasera cosa mangiamo?'));
  var B = el('div', 'card box'); M.appendChild(B); M.onclick = function (e) { if (e.target === M) M.remove(); };
  var H = el('div', 'smh'); H.appendChild(titoSvg('tmini')); var ht = el('div'); ht.appendChild(el('b', null, '🍕 ' + LXT('Stasera cosa mangiamo?'))); ht.appendChild(el('small', null, LXT('❤️ se ti va, ❌ se passi: il primo che piace a tutti e due vince!'))); H.appendChild(ht);
  var x = el('button', 'tkx', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = function () { M.remove(); }; H.appendChild(x); B.appendChild(H);
  var S = el('div', 'smst'); B.appendChild(S); S.appendChild(el('p', 'refn', '⏳ ' + LXT('Tito sta cercando i posti di stasera…')));
  document.body.appendChild(M);
  seraLoad(function (c) {
    var i = 0, LV = c.items.map(function (v) { var u = 'https://www.youtube.com/shorts/' + v.id; return { k: 'yt-' + v.id, it: { s: 'yt-' + v.id, e: '▶', t: v.pl.n, d: '📍 ' + [v.pl.a, v.pl.t].filter(Boolean).join(' · '), pr: v.pl.p || '', l: gmaps([v.pl.n, v.pl.a, c.city].filter(Boolean).join(' ')), b: 'Mappa' }, st: { u: u } }; });
    var idOf = function (v) { return 'sm' + v.id.replace(/[^\w]/g, '').slice(0, 11); };
    var show = function () {
      S.textContent = '';
      if (i >= c.items.length) {
        var liked = c.items.filter(function (v) { var e = findIdea(idOf(v)); return e && e.v && e.v[me.name]; });
        S.appendChild(el('div', 'smend', liked.length ? '✓ ' + LXT('Fatto! Ora tocca agli altri: appena dite sì allo stesso posto, è fatta.') : LXT('Nessuno ti convince? Domani Tito ne porta altri.')));
        var go = el('button', 'btn wide', '💘 ' + LXT('Apri Piani')); go.type = 'button'; go.onclick = function () { M.remove(); showPane('ideas'); }; S.appendChild(go); return;
      }
      var v = c.items[i], ex = findIdea(idOf(v)), oth = ex ? Object.keys(ex.v || {}).filter(function (n) { return n !== me.name; }) : [];
      var card = el('div', 'smc'), th = el('button', 'smth'); th.type = 'button'; th.setAttribute('aria-label', LXT('Guarda') + ': ' + v.pl.n);
      var im = document.createElement('img'); im.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; im.alt = ''; th.appendChild(im); th.appendChild(el('span', 'inpl', '▶'));
      th.onclick = function () { IV.list = LV; ideaView(i); }; card.appendChild(th);
      if (oth.length) card.appendChild(el('div', 'smo', '💞 ' + oth.join(', ') + ' ' + LXT('l’ha già scelto!')));
      card.appendChild(el('div', 'smn', v.pl.n)); card.appendChild(el('div', 'smd', ['📍 ' + (v.pl.a || c.city), v.pl.t, v.pl.p].filter(Boolean).join(' · ')));
      card.appendChild(el('div', 'smk', (i + 1) + ' / ' + c.items.length)); S.appendChild(card);
      var R = el('div', 'smb'), no = el('button', 'smno', '❌'), si = el('button', 'smsi', '❤️'); no.type = si.type = 'button'; no.setAttribute('aria-label', LXT('Passo')); si.setAttribute('aria-label', LXT('Mi va'));
      var pick = function (yes) {
        card.classList.add(yes ? 'gor' : 'gol'); try { if (navigator.vibrate) navigator.vibrate(yes ? 15 : 8); } catch (e) {}
        if (yes) { var vv = {}; vv[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: idOf(v), r: '', k: 'cibo', p: clean(v.pl.n, 60), o: gmaps([v.pl.n, v.pl.a, c.city].filter(Boolean).join(' ')), ts: Date.now(), v: vv, q: '' } }); track('stasera-si'); var e2 = findIdea(idOf(v)); if (e2 && isMatch(e2)) { M.remove(); return; } }
        setTimeout(function () { i++; show(); }, navigator.webdriver ? 0 : 260);
      };
      no.onclick = function () { pick(false); }; si.onclick = function () { pick(true); }; R.appendChild(no); R.appendChild(si); S.appendChild(R);
      var x0 = null; card.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      card.addEventListener('touchmove', function (e) { if (x0 === null) return; var dx = e.touches[0].clientX - x0; card.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 20) + 'deg)'; }, { passive: true });
      card.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = (e.changedTouches[0] || {}).clientX - x0; x0 = null; if (dx > 80) pick(true); else if (dx < -80) pick(false); else card.style.transform = ''; });
    };
    show();
  }, function () { S.textContent = ''; S.appendChild(el('p', 'refn', LXT('Non riesco a trovare posti adesso: riprova tra un attimo, o scegli la tua città in Impostazioni.'))); });
}
function gustiOthers() { try { var o = JSON.parse(localStorage.getItem(LSG + 'gustiO') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
var GUSTI_T = [['pizza', '🍕', 'Pizza'], ['indiano', '🍛', 'Indiano'], ['sushi', '🍣', 'Sushi'], ['pub', '🍺', 'Pub'], ['cocktail', '🍸', 'Cocktail'], ['brunch', '🥞', 'Brunch'], ['parchi', '🌳', 'Parchi'], ['musei', '🎨', 'Musei'], ['teatro', '🎭', 'Teatro'], ['live', '🎶', 'Musica dal vivo'], ['mercatini', '🛍️', 'Mercatini'], ['sport', '⚽', 'Sport']];
function gustiLine(g) { var L = [], tl = function (k) { var t = GUSTI_T.find(function (x) { return x[0] === k; }); return t ? t[2] : ''; }; if (g.L && g.L.length) L.push(LXT('ci piace') + ': ' + g.L.map(tl).filter(Boolean).join(', ')); if (g.N && g.N.length) L.push(LXT('no') + ': ' + g.N.map(tl).filter(Boolean).join(', ')); if (g.w) L.push(g.w); if (g.b) L.push('budget ' + g.b); if (g.d) L.push(LXT('dieta') + ': ' + g.d); if (g.k) L.push(LXT('bimbi') + ': ' + g.k); if (g.z) L.push(LXT('zona') + ': ' + g.z); if (g.n) L.push(LXT('da evitare') + ': ' + g.n); return L.join('; '); }
// 🧠 i gusti di tutti e due: i miei + quelli che il partner ha condiviso (Zuli li «segna»)
function gustiPref() { var L = [], m = gustiLine(gustiGet()); if (m) L.push(m); var o = gustiOthers(); Object.keys(o).forEach(function (n) { if (n !== (me && me.name)) { var t = gustiLine(o[n] || {}); if (t) L.push(n + ': ' + t); } }); return clean(L.join(' | '), 220); }
function gustiShare(g) { if (!me || !me.name || !circleSize || circleSize() < 2) return; var x = { w: clean(g.w || '', 140), b: g.b || '', d: g.d || '', k: g.k || '', z: g.z || '', n: g.n || '', L: (g.L || []).slice(0, 12), N: (g.N || []).slice(0, 12) }; try { sendEv({ t: 'gusti', g: x, n: me.name }); } catch (e) {} }
function gustiIn(d, who) {
  var n = who || clean(d.n, 30); if (!n || !d.g || typeof d.g !== 'object' || (me && n === me.name)) return null;
  var ok = function (a) { return Array.isArray(a) ? a.filter(function (k) { return GUSTI_T.some(function (x) { return x[0] === k; }); }).slice(0, 12) : []; };
  var g = { L: ok(d.g.L), N: ok(d.g.N), w: clean(d.g.w, 140), b: ['£', '££', '£££'].indexOf(d.g.b) >= 0 ? d.g.b : '', d: clean(d.g.d, 30), k: clean(d.g.k, 30), z: clean(d.g.z, 30), n: clean(d.g.n, 30), ts: Date.now() };
  var o = gustiOthers(); o[n] = g; try { localStorage.setItem(LSG + 'gustiO', JSON.stringify(o)); } catch (e) {}
  return { t: 'gusti', g: g, n: n };
}
function gustiForm() {
  var g = gustiGet(); g.L = g.L || []; g.N = g.N || [];
  var F = el('div', 'ogf gst2'); F.appendChild(el('h3', null, '❤️ ' + LXT('I vostri gusti')));
  if (typeof tityLine === 'function' && titoOn()) F.appendChild(tityLine(LXT('Toccate gli adesivi: una volta ❤️ vi piace, due volte 🚫 no. Io segno tutto 📋')));
  else F.appendChild(el('p', 'refn', LXT('Toccate gli adesivi: una volta ❤️ vi piace, due volte 🚫 no.')));
  // ❤️ / 🚫 adesivi
  var T = el('div', 'gstk'); GUSTI_T.forEach(function (t) {
    var b = el('button', 'gsk'); b.type = 'button'; b.dataset.k = t[0];
    var paint = function () { var on = g.L.indexOf(t[0]) >= 0, no = g.N.indexOf(t[0]) >= 0; b.className = 'gsk' + (on ? ' on' : no ? ' no' : ''); b.setAttribute('aria-label', LXT(t[2]) + (on ? ' ❤️' : no ? ' 🚫' : '')); b.textContent = ''; b.appendChild(el('span', 'gse', t[1])); b.appendChild(el('b', null, LXT(t[2]))); if (on || no) b.appendChild(el('i', 'gsm', on ? '❤️' : '🚫')); };
    b.onclick = function () { var on = g.L.indexOf(t[0]), no = g.N.indexOf(t[0]); if (on >= 0) { g.L.splice(on, 1); g.N.push(t[0]); } else if (no >= 0) g.N.splice(no, 1); else g.L.push(t[0]); try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} paint(); };
    paint(); T.appendChild(b); });
  F.appendChild(T);
  // 💷 budget, 🧒 bimbi: biglietti
  var row = function (lab, opts, key, multi) { F.appendChild(el('div', 'gsl2', LXT(lab))); var w = el('div', 'gsr'); var cur = function () { return (g[key] || '').split(', ').filter(Boolean); };
    opts.forEach(function (o) { var b = el('button', 'gsp', o); b.type = 'button'; var pt = function () { b.setAttribute('aria-pressed', String(multi ? cur().indexOf(o) >= 0 : g[key] === o)); }; b.onclick = function () { if (multi) { var c = cur(), x = c.indexOf(o); if (x >= 0) c.splice(x, 1); else c.push(o); g[key] = c.join(', '); } else g[key] = g[key] === o ? '' : o; w.querySelectorAll('.gsp').forEach(function (y) { y._pt(); }); }; b._pt = pt; pt(); w.appendChild(b); }); F.appendChild(w); };
  row('Budget di solito', ['£', '££', '£££'], 'b', false);
  row('Bimbi (età)', ['0–3', '4–6', '7–9', '10–12', '13+'], 'k', true);
  // ✍️ il resto, a parole (facoltativo)
  F.appendChild(el('div', 'gsl2', LXT('Altro da dire a Tito? (facoltativo)')));
  var w = el('textarea'); w.id = 'gs_w'; w.maxLength = 140; w.rows = 2; w.placeholder = LXT('es. odiamo le code, zona Soho, niente scale per il passeggino'); w.value = [g.w, g.d, g.z, g.n].filter(Boolean).join('; '); F.appendChild(w);
  var multi = circleSize && circleSize() > 1, sh = null;
  if (multi) { sh = el('button', 'gssh'); sh.type = 'button'; sh.id = 'gs_sh'; var on = g.sh !== false; var pt = function () { sh.setAttribute('aria-pressed', String(on)); sh.textContent = (on ? '💞 ' : '🙈 ') + LXT(on ? 'Condiviso con il cerchio: Tito sceglie per tutti e due' : 'Solo per me'); }; sh.onclick = function () { on = !on; pt(); }; sh._on = function () { return on; }; pt(); F.appendChild(sh); }
  var o = gustiOthers(), on2 = Object.keys(o).filter(function (n) { return n !== (me && me.name) && gustiLine(o[n] || {}); });
  if (on2.length) { var ob = el('div', 'gso'); ob.appendChild(el('b', null, '📋 ' + LXT('Segnato da Tito:'))); on2.forEach(function (n) { ob.appendChild(el('p', null, n + ': ' + gustiLine(o[n]))); }); F.appendChild(ob); }
  var sv = el('button', 'btn wide', '✓ ' + LXT('Salva')); sv.type = 'button'; sv.id = 'gsSave';
  sv.onclick = function () { g.w = clean(w.value, 140); g.d = ''; g.z = ''; g.n = ''; if (sh) g.sh = sh._on(); try { localStorage.setItem(LSG + 'gusti', JSON.stringify(g)); } catch (e) {} if (!sh || sh._on()) gustiShare(g); track('gusti-salvati'); sv.textContent = '✓ ' + LXT('Segnato! Tito lo userà nelle ricerche'); };
  F.appendChild(sv); return F;
}
function cmpCard(m, k, vu) {
  var c = el('div', 'ogf cmpc'); c.appendChild(el('h3', null, '⚖️ ' + LXT('Confronto rapido')));
  // troppe scelte bloccano (Schwartz): Tito ne consiglia UNA, le altre si aprono con un tocco
  var more = null;
  (m.rows || []).slice(0, 3).forEach(function (r, ri) {
    var row = el('div', 'cmpr' + (ri === 0 && (m.rows || []).length > 1 ? ' pick' : '')), h = el('div', 'cmph');
    if (ri === 0 && (m.rows || []).length > 1) { var tg = el('div', 'cpick'); if (titoOn()) tg.appendChild(titoSvg('tmini')); tg.appendChild(el('span', null, LXT('Il consiglio di Tito'))); row.appendChild(tg); }
    h.appendChild(el('b', null, r.n)); if (r.p) h.appendChild(el('span', 'cmpp', r.p)); row.appendChild(h);
    var place = k === 'cibo' || k === 'viaggio' || k === 'esperienza';
    if (place && r.a) row.appendChild(el('div', 'cmpo', '📍 ' + r.a));
    if (r.pro) row.appendChild(el('div', 'cmpo', '👍 ' + r.pro)); if (r.con) row.appendChild(el('div', 'cmpo', '👎 ' + r.con));
    var a = actForK(k || 'compra', place ? [r.n, r.a, m.city].filter(Boolean).join(' ') : r.n); var rb = el('div', 'cmpb'); if (a) { var l = el('a', 'lnk', LXT(a.t) + ' ↗'); l.href = a.u; l.target = '_blank'; l.rel = 'noopener'; l.onclick = function () { track('cerca-confronto-link'); }; rb.appendChild(l); }
    if (place || k === 'compra') { var sbx = saperBox({ n: r.n + (place && r.a ? ', ' + r.a : ''), k: k, city: m.city || '' }); sbx.classList.add('mini'); row.appendChild(sbx); }
    rb.appendChild(planBtn({ k: k === 'come' ? 'altro' : k, p: r.n, o: [r.a, r.p, r.pro].filter(Boolean).join(' · '), q: place ? [r.n, r.a, m.city].filter(Boolean).join(' ') : '' })); row.appendChild(rb);
    if (ri === 1) { more = el('div', 'cmore'); more.hidden = true; var mb = el('button', 'btn-o sm cmoreb', LXT('Vedi le altre') + ' (' + (Math.min(3, (m.rows || []).length) - 1) + ')'); mb.type = 'button'; mb.onclick = function () { more.hidden = false; mb.remove(); track('confronto-altre'); }; c.appendChild(mb); c.appendChild(more); }
    (ri >= 1 ? more : c).appendChild(row);
  });
  if (m.tip) c.appendChild(el('p', 'refn', '💡 ' + m.tip));
  c.appendChild(el('p', 'refn cmpn', LXT(k === 'cibo' || k === 'viaggio' || k === 'esperienza' ? 'Riassunto dell’AI dai video: prezzi e indirizzi sono indicativi, controllali sulla mappa prima di andare.' : 'Riassunto dell’AI dai video: controlla prezzo e dettagli prima di comprare.')));
  if (circleSize() >= 2 && (m.rows || []).length >= 2) { var vt = el('button', 'btn wide', '🗳️ ' + LXT('Votate insieme')); vt.type = 'button'; vt.id = 'cmpVote'; vt.onclick = function () { try { xStep(3); } catch (e) {} if (vt.dataset.done) { showPane('ideas'); return; } (m.rows || []).slice(0, 4).forEach(function (r) { var pl = k === 'cibo' || k === 'viaggio' || k === 'esperienza'; xPlan({ k: k === 'come' ? 'altro' : k, p: r.n, o: [r.a, r.p, r.pro].filter(Boolean).join(' · '), q: pl ? [r.n, r.a, m.city].filter(Boolean).join(' ') : '', vote: false }); }); vt.dataset.done = '1'; vt.textContent = '✓ ' + LXT('Sono in Piani: votate sì o passo, dove siete d’accordo si fa'); try { titoOnce('voto', LXT('Fatto! Ognuno vota sì o passo nei Piani. Dove siete d’accordo, vi avviso io. 💞')); } catch (e) {} }; c.appendChild(vt); }
  if (vu) { var sh = withIco(el('button', 'btn-o wide', ''), 'heart', LXT('Decidete insieme: mandalo')); sh.type = 'button'; sh.onclick = function () { var txt = '⚖️ ' + (m.rows || []).map(function (r) { return r.n + (r.p ? ' (' + r.p + ')' : ''); }).join(' · '); postAll(vu, txt.slice(0, 280)); sh.textContent = '✓ ' + LXT('Mandato'); sh.disabled = true; track('cerca-confronto-manda'); }; c.appendChild(sh); }
  return c;
}
function featFor(q) {
  var w = String(q || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(function (x) { return x.length > 2; }).slice(0, 8);
  if (!w.length || !window.fetch || navigator.onLine === false) return Promise.resolve([]);
  var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 1500);
  return fetch(SRV.url + '/rest/v1/featured?select=id,name,video_url,action_url,action_label&tags=ov.' + encodeURIComponent('{' + w.map(function (x) { return '"' + x.replace(/"/g, '') + '"'; }).join(',') + '}') + '&limit=2', { headers: { apikey: SRV.key, Authorization: 'Bearer ' + SRV.key }, signal: ctl ? ctl.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : []; }).then(function (a) { return (Array.isArray(a) ? a : []).filter(function (f) { return /^https:\/\//.test(f.video_url || '') && /^https:\/\//.test(f.action_url || '') && f.name; }).map(function (f) { return { id: +f.id, name: clean(f.name, 60), video_url: String(f.video_url).slice(0, 300), action_url: String(f.action_url).slice(0, 300), action_label: clean(f.action_label || 'Prenota', 30) }; }); })
    .catch(function () { return []; }).then(function (a) { clearTimeout(t); return a; });
}
var INSP_BUY = /compr|acquist|regal|gift|present|\bbuy|shop|prezz|price|precio|amazon|prodott|product|gadget|review|recension|rese[ñn]a|unboxing|offert|\bdeals?\b|scont|discount|\bvs\b|da comprare|to buy|best .+ (for|under)|migliori? .+ (per|sotto)/;
var INSP_PLACE = /\bwhere\b|\bdove\b|d[oó]nde|\bnear\b|vicino|cerca de|\bin (london|londra|londres)\b|\ba londra\b|tramonto|sunset|\bview|panoram|walk|passeggiat|\bgiro\b|visit|\bhill\b|quartiere|neighbou?rhood|\bspot/;
var INSP_BUY_STRONG = /\bbuy\b|compr|acquist|amazon|to buy|order online|ordina online/; // solo un verbo di acquisto esplicito batte un posto o un ristorante
// il pulsante dei risultati: il tipo del server, ma se dice «compra» per un posto o un ristorante lo correggo (il server può sbagliare)
function actPick(x, q, qq) {
  var t = inspNorm(q);
  if (!(x && x.via === 'cerca' && x.k)) return inspAct(q, qq || q);
  var k = x.k === 'compra' && (INSP_FOOD.test(t) || INSP_PLACE.test(t)) && !INSP_BUY_STRONG.test(t) ? (INSP_FOOD.test(t) ? 'cibo' : null) : x.k;
  return k ? actForK(k, x.shop, q) : null;
}
var INSP_FOOD = /ristorant|cena|pranzo|brunch|colazion|\bbar\b|pub|caff|cocktail|pizz|sushi|restaurant|dinner|lunch|cafe|coffee|food|\beat\b|\beats\b|eating|mangi|comer|cenar|restaurante|mercat|market|parc|park|cosa fare|things to do|date|serata|night/; // un solo elenco: lo usano sia inspAct sia actPick
function inspNorm(q) { return String(q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } // «café» = «cafe»
function inspAct(q, qq) {
  var t = inspNorm(q), reg = rgReg();
  if (/hotel|soggiorn|vacanz|viaggi|weekend a|weekend in|gita|trip|holiday|getaway|stay|city break|vacacion|escapada/.test(t)) return { k: 'prenota-viaggio', t: 'Trova dove dormire', b: '🏨 ' + LXT('Trova dove dormire'), u: 'https://www.booking.com/searchresults.html?ss=' + encodeURIComponent(qq) };
  if (/tour|esperienz|bigliett|ticket|spa|corso|lezion|class|workshop|experience|attivit|activity|concert|show|mostr|teatr|museo|museum|escape room|kart|parco|zoo|actividad|entrada/.test(t)) return { k: 'prenota-esperienza', t: 'Prenota', b: '🎟️ ' + LXT('Prenota'), u: gyg(qq) };
  if (INSP_FOOD.test(t)) return { k: 'mappa', t: 'Mappa', b: '📍 ' + LXT('Vedi sulla mappa'), u: gmaps(qq) };
  if (/ricett|recipe|receta|cucinar|cook/.test(t)) return null;
  if (INSP_PLACE.test(t) && !INSP_BUY_STRONG.test(t)) return null; // un posto o un'uscita non si compra su Amazon (anche con «review», «best», «gift»): meglio nessun pulsante che quello sbagliato
  return amazonAct(q);
}
function amazonAct(q) {
  var d = { GB: 'amazon.co.uk', IE: 'amazon.co.uk', IT: 'amazon.it', ES: 'amazon.es', US: 'amazon.com' }[rgReg()] || 'amazon.co.uk';
  return { k: 'compra', t: 'Compra su Amazon', b: '🛒 ' + LXT('Compra su Amazon'), u: 'https://www.' + d + '/s?k=' + encodeURIComponent(q) + (RG_AFF[d] ? '&tag=' + encodeURIComponent(RG_AFF[d]) : '') };
}
// il pulsante giusto dal tipo capito dall'AI (🔍 Cerca)
function actForK(k, shop, q) {
  var x = clean(shop || q, 60);
  if (k === 'compra') return amazonAct(x); // il tipo è già deciso («compra»): niente nuovo smistamento per parole
  if (k === 'viaggio') return { k: 'prenota-viaggio', t: 'Trova dove dormire', b: '🏨 ' + LXT('Trova dove dormire'), u: 'https://www.booking.com/searchresults.html?ss=' + encodeURIComponent(x) };
  if (k === 'esperienza') return { k: 'prenota-esperienza', t: 'Prenota', b: '🎟️ ' + LXT('Prenota'), u: gyg(x) };
  if (k === 'cibo') return { k: 'mappa', t: 'Mappa', b: '📍 ' + LXT('Vedi sulla mappa'), u: gmaps(x) };
  return null;
}
// 📍 v404 · il posto ESATTO: con le sole parole «London Museum» Google Maps apriva tutti i musei di Londra. Se il server ci ha dato il codice del posto (Place ID) lo aggiungiamo,
// e lo ricordiamo sul telefono: così anche in Piani e nei messaggi la mappa apre quello giusto. Il nome deve combaciare per intero, zona e città comprese
function mapNo(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function mapMem(L) {
  var M = get('mapid', null) || {}, ch = false; (L || []).forEach(function (v) { var p = v && (v.pl || v), g = v && (v.g || (/^g:/.test(v.ref || '') ? v.ref.slice(2) : '')), k = p && mapNo(p.n); if (!k || !/^[\w-]{10,130}$/.test(g || '')) return; var a = mapNo(p.a); if (!M[k] || M[k][0] !== g || M[k][1] !== a) { delete M[k]; M[k] = [g, a]; ch = true; } });
  if (!ch) return; var K = Object.keys(M); K.slice(0, Math.max(0, K.length - 300)).forEach(function (k) { delete M[k]; }); put('mapid', M);
}
function mapId(q) { var M = get('mapid', null), s = mapNo(q), C = ['london', 'londra', 'londres', mapNo(cityGet() || '')], w = s.split(' '); if (!M) return ''; for (var n = w.length; n > 0; n--) { var e = M[w.slice(0, n).join(' ')], r = w.slice(n).join(' '); if (e && (!r || r === e[1] || C.indexOf(r) >= 0 || C.some(function (c) { return c && r === (e[1] + ' ' + c).trim(); }))) return e[0]; } return ''; }
function gmaps(q) { var g = ''; try { g = mapId(q); } catch (e) {} /* all'avvio (idee fisse) la memoria non è ancora pronta */ return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + (g ? '&query_place_id=' + g : ''); }
function gyg(q) { return 'https://www.getyourguide.com/s/?q=' + encodeURIComponent(q); }
var PACK_LON = [
  { s: 'stafford-bar', e: '🍸', t: 'American Bar al The Stafford', d: 'St James’s · cocktail in un bar leggendario', q: 'American Bar The Stafford London', l: gmaps('American Bar The Stafford London'), b: 'Prenota', v: 'https://www.instagram.com/reel/Dfo738_RFrq/' },
  { s: 'stafford-tea', e: '🫖', t: 'Afternoon tea al The Stafford', d: 'St James’s · lusso a 5 stelle', q: 'The Stafford London afternoon tea', l: gmaps('The Stafford London'), b: 'Prenota', v: 'https://www.instagram.com/reel/De39FyPRwj-/' },
  { s: 'stafford-caines', e: '⭐', t: 'Cena da Michael Caines al The Stafford', d: 'St James’s · una stella Michelin', q: 'Michael Caines at The Stafford', l: gmaps('Michael Caines at The Stafford London'), b: 'Prenota', v: 'https://www.instagram.com/reel/DZkBViYs7jP/' },
  { s: 'stafford-terrace', e: '🌿', t: 'La terrazza dell’American Bar', d: 'St James’s · cocktail all’aperto, nel cortile', q: 'American Bar terrace The Stafford London', l: gmaps('American Bar The Stafford London'), b: 'Prenota', v: 'https://www.instagram.com/reel/DeolyknIgQl/' },
  { s: 'candlelight', o: ['candlelight', 'fever'], e: '🎶', t: 'Concerto a lume di candela', d: 'Candlelight · musica tra mille candele', q: 'Candlelight concert London', l: 'https://feverup.com/en/london/candlelight', b: 'Biglietti' },
  { s: 'o2', o: ['the o2'], e: '🎤', t: 'Concerti all’O2', d: 'Greenwich · i grandi live', q: 'The O2 arena London gig night', l: 'https://www.theo2.co.uk/events', b: 'Biglietti' },
  { s: 'stadio', o: ['tottenham hotspur', 'spurs'], e: '⚽', t: 'Tour dello stadio Tottenham', d: 'Spogliatoi e tunnel dei giocatori', q: 'Tottenham Hotspur Stadium tour skywalk', l: gyg('Tottenham Hotspur Stadium tour'), b: 'Prenota' },
  { s: 'everyman', o: ['everyman'], e: '🎬', t: 'Cinema Everyman', d: 'Divani, coperte e drink in sala', q: 'Everyman cinema sofa London', l: 'https://www.everymancinema.com/', b: 'Biglietti' },
  { s: 'bobbob', o: ['bob bob ricard'], e: '🥂', t: 'Bob Bob Ricard', d: 'Soho · il tasto «Press for Champagne» al tavolo', q: 'Bob Bob Ricard restaurant', l: gmaps('Bob Bob Ricard Soho London'), b: 'Prenota' },
  { s: 'oxo', o: ['oxo tower', 'harvey nichols'], e: '🌃', t: 'Cena all’OXO Tower', d: 'South Bank · tavoli sul Tamigi', q: 'OXO Tower Brasserie view', l: gmaps('OXO Tower Restaurant London'), b: 'Prenota' },
  { s: 'skygarden', o: ['sky garden'], e: '🌇', t: 'Sky Garden', d: 'City · vista gratis, si prenota', q: 'Sky Garden London', l: 'https://skygarden.london/', b: 'Prenota' },
  { s: 'borough', o: ['borough market'], e: '🥙', t: 'Borough Market', d: 'Street food da dividere', q: 'Borough Market food London', l: gmaps('Borough Market London'), b: 'Portami lì' },
  { s: 'primrose', o: ['royal parks'], e: '🌅', t: 'Primrose Hill al tramonto', d: 'Gratis · la vista più romantica', q: 'Primrose Hill sunset London', l: gmaps('Primrose Hill London'), b: 'Portami lì' }
];
// 📅 v371 · calendario delle stagioni: l'app guarda la data e mostra la stagione giusta, da sola (Natale → Capodanno → gennaio → San Valentino…).
// I posti li sceglie Reelta e li verifica a mano (niente liste inventate dall'AI); i video li trova il server, solo con il filtro «solo i migliori».
// end: [mese, giorno] per le cose che chiudono prima della fine della stagione (es. un pop-up). Mesi da 0 (gennaio) a 11 (dicembre).
var SEASONS = [
  { id: 'natale', from: [10, 20], to: [11, 26], e: '🎄', n: 'Natale a Londra', items: [
    { s: 'winterwonderland', o: ['winter wonderland'], e: '🎡', t: 'Winter Wonderland a Hyde Park', d: 'Luci, giostre e vin brulé', q: 'Hyde Park Winter Wonderland', l: 'https://hydeparkwinterwonderland.com/', b: 'Biglietti' },
    { s: 'miracle', o: ['miracle'], end: [11, 30], e: '🍸', t: 'Miracle on Russell Street', d: 'Covent Garden · il bar di Natale più kitsch (fino al 30 dicembre)', q: 'Miracle on Russell Street London Christmas bar', l: gmaps('Miracle on Russell Street 9 Russell Street London'), b: 'Prenota' },
    { s: 'balthazar', o: ['balthazar'], e: '🗽', t: 'Balthazar: il Natale di New York', d: 'Covent Garden · skyline di Manhattan e musica dal vivo', q: 'Balthazar London Christmas New York', l: gmaps('Balthazar London Covent Garden'), b: 'Prenota' },
    { s: 'skate', o: ['somerset house', 'skate'], e: '⛸️', t: 'Pattinaggio a Somerset House', d: 'Sotto l’albero più bello di Londra', q: 'Skate at Somerset House', l: gmaps('Skate at Somerset House London'), b: 'Biglietti' },
    { s: 'kew', o: ['kew'], e: '✨', t: 'Christmas at Kew', d: 'Un sentiero di luci nei giardini', q: 'Christmas at Kew Gardens trail', l: gmaps('Kew Gardens London'), b: 'Biglietti' },
    { s: 'southbank-winter', o: ['southbank centre'], e: '🎪', t: 'Mercatino d’inverno al Southbank', d: 'Lungo il Tamigi · vin brulé e bancarelle', q: 'Southbank Centre Winter Market London', l: gmaps('Southbank Centre London'), b: 'Portami lì' },
    { s: 'battersea-xmas', o: ['battersea power station'], e: '🏭', t: 'Natale a Battersea Power Station', d: 'Battersea · bancarelle sotto le ciminiere', q: 'Battersea Power Station Christmas market', l: gmaps('Battersea Power Station London'), b: 'Portami lì' },
    { s: 'leicester-xmas', e: '🎠', t: 'Natale a Leicester Square', d: 'West End · un mercatino piccolo, per una sera veloce', q: 'Christmas in Leicester Square London market', l: gmaps('Leicester Square London'), b: 'Portami lì' },
    { s: 'clos-maggiore', e: '🌸', t: 'Clos Maggiore', d: 'Covent Garden · la sala sotto i fiori, tra le più romantiche di Londra', q: 'Clos Maggiore London conservatory', l: gmaps('Clos Maggiore Covent Garden London'), b: 'Prenota' }
  ] },
  { id: 'capodanno', from: [11, 27], to: [0, 1], e: '🎆', n: 'Capodanno a Londra', items: [
    { s: 'nye-fireworks', e: '🎆', t: 'I fuochi di Capodanno sul Tamigi', d: 'Westminster · controllate i biglietti prima di andare', q: 'London New Year fireworks Thames', l: gmaps('London Eye'), b: 'Portami lì' },
    { s: 'miracle', o: ['miracle'], end: [11, 30], e: '🍸', t: 'Miracle on Russell Street', d: 'Covent Garden · il bar di Natale più kitsch (fino al 30 dicembre)', q: 'Miracle on Russell Street London Christmas bar', l: gmaps('Miracle on Russell Street 9 Russell Street London'), b: 'Prenota' },
    { s: 'clos-maggiore', e: '🌸', t: 'Clos Maggiore', d: 'Covent Garden · la sala sotto i fiori, tra le più romantiche di Londra', q: 'Clos Maggiore London conservatory', l: gmaps('Clos Maggiore Covent Garden London'), b: 'Prenota' }
  ] },
  { id: 'gennaio', from: [0, 2], to: [0, 31], e: '☕', n: 'Gennaio al caldo', items: [
    { s: 'british-museum', o: ['british museum'], e: '🏛️', t: 'British Museum', d: 'Bloomsbury · un pomeriggio al caldo tra mummie e statue', q: 'British Museum London highlights', l: 'https://www.britishmuseum.org/', b: 'Prenota' },
    { s: 'nhm', o: ['natural history museum'], e: '🦕', t: 'Natural History Museum', d: 'South Kensington · dinosauri e la balena blu', q: 'Natural History Museum London Hintze Hall', l: 'https://www.nhm.ac.uk/', b: 'Prenota' },
    { s: 'tate-modern', o: ['tate'], e: '🖼️', t: 'Tate Modern', d: 'Bankside · arte moderna sul Tamigi', q: 'Tate Modern London', l: 'https://www.tate.org.uk/visit/tate-modern', b: 'Portami lì' }
  ] },
  { id: 'vale', from: [1, 1], to: [1, 14], e: '💝', n: 'San Valentino', items: [
    { s: 'clos-maggiore', e: '🌸', t: 'Clos Maggiore', d: 'Covent Garden · la sala sotto i fiori, tra le più romantiche di Londra', q: 'Clos Maggiore London conservatory', l: gmaps('Clos Maggiore Covent Garden London'), b: 'Prenota' },
    { s: 'peggy-porschen', e: '🧁', t: 'Peggy Porschen', d: 'Belgravia · il café rosa dei cupcake', q: 'Peggy Porschen Belgravia', l: gmaps('Peggy Porschen Belgravia London'), b: 'Portami lì' }
  ] }
];
function seasonNow() {
  var d = new Date(window.LX_NOW || Date.now()), k = d.getMonth() * 100 + d.getDate(), hit = null;
  SEASONS.forEach(function (x) { var a = x.from[0] * 100 + x.from[1], b = x.to[0] * 100 + x.to[1]; if (!hit && (a <= b ? k >= a && k <= b : k >= a || k <= b)) hit = x; });
  return hit;
}
function seasonItems() {
  var x = seasonNow(); if (!x) return []; var d = new Date(window.LX_NOW || Date.now()), k = d.getMonth() * 100 + d.getDate(), a = x.from[0] * 100 + x.from[1];
  return x.items.filter(function (it) { if (!it.end) return true; var e = it.end[0] * 100 + it.end[1]; return a <= e ? k <= e && k >= a : k <= e || k >= a; }); // chiuso prima della fine della stagione: sparisce da solo
}
var PACK_XMAS = SEASONS[0].items; // compatibilità: le prove e il vecchio codice la cercano ancora con questo nome
function xmasOn() { var x = seasonNow(); return !!x && x.id === 'natale'; }
// al server al massimo 16 ricerche per chiamata: con le stagioni la lista è più lunga, quindi la mandiamo a pezzi e rimettiamo insieme le risposte
function packCall(L, lang, reg) {
  var parts = []; for (var i = 0; i < L.length; i += 16) parts.push(L.slice(i, i + 16));
  return Promise.all(parts.map(function (P) { return mbCall({ a: 'pack', qs: P.map(packQ), lang: lang, reg: reg }).then(function (x) { return x && x.items ? x.items : P.map(function () { return null; }); }, function () { return P.map(function () { return null; }); }); }))
    .then(function (R) { var it = []; R.forEach(function (r) { it = it.concat(r); }); return { items: it }; });
}
// Stafford nascosta finché l'HR non dà il consenso scritto: per rimetterla basta STAFFORD_OK = true
var STAFFORD_OK = !!window.LX_STAFFORD; // i test la riaccendono per controllarla
function packLon() { var se = seasonItems(), has = {}; se.forEach(function (x) { has[x.s] = 1; }); return se.concat(PACK_LON.filter(function (x) { return !has[x.s]; })).filter(function (x) { return STAFFORD_OK || !/^stafford-/.test(x.s); }); }
// al server: la ricerca e i nomi dei canali ufficiali (vincono su tutti gli altri)
function packQ(x) { return x.o ? { q: x.q, o: x.o } : x.q; }
function isLon(c) { return /^(Londra|London|Londres)$/.test(c); }
// Fuori Londra: solo 2–3 grandi eventi in città (niente piccoli locali), poi le idee di Londra per chi ci viene.
function packFor(c) {
  if (isLon(c)) return [];
  var gs = function (x) { return 'https://www.google.com/search?q=' + encodeURIComponent(x); };
  return [
    { s: 'concerti', e: '🎤', t: 'Un grande concerto', d: { f: 'I prossimi live a', c: c }, q: 'concert ' + c + ' live crowd', l: gs('concerti ' + c + ' biglietti'), b: 'Biglietti' },
    { s: 'partita', e: '⚽', t: 'Una partita allo stadio', d: { f: 'Biglietti ufficiali a', c: c }, q: 'stadium atmosphere ' + c, l: gs('biglietti ufficiali partita ' + c), b: 'Biglietti' },
    { s: 'esperienze', e: '🎟️', t: 'Un’esperienza insieme', d: { f: 'Tour e attività a', c: c }, q: 'things to do ' + c, l: gyg(c), b: 'Prenota' }
  ];
}
var CITY_TZ = { 'Europe/London': 'Londra', 'America/New_York': 'New York', 'Europe/Paris': 'Parigi', 'Europe/Madrid': 'Madrid', 'Europe/Berlin': 'Berlino', 'Europe/Dublin': 'Dublino', 'Europe/Amsterdam': 'Amsterdam', 'America/Los_Angeles': 'Los Angeles', 'America/Chicago': 'Chicago', 'Europe/Lisbon': 'Lisbona' };
var CITY_IT = ['Milano', 'Roma', 'Napoli', 'Torino', 'Firenze', 'Bologna'];
var TZN = null; function tzName() { if (TZN === null) { try { TZN = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { TZN = ''; } } return TZN; } // v433: calcolato una volta sola
// il nome della città nella lingua dell'app (Londra / London / Londres…)
var CITY_N = { londra: 'Londra', london: 'Londra', londres: 'Londra', roma: 'Roma', rome: 'Roma', milano: 'Milano', milan: 'Milano', 'milán': 'Milano', parigi: 'Parigi', paris: 'Parigi', napoli: 'Napoli', naples: 'Napoli', 'nápoles': 'Napoli', firenze: 'Firenze', florence: 'Firenze', florencia: 'Firenze', venezia: 'Venezia', venice: 'Venezia', venecia: 'Venezia', torino: 'Torino', turin: 'Torino', 'turín': 'Torino' };
function cityShow(c) { var k = CITY_N[String(c || '').trim().toLowerCase()]; return k ? LXT(k) : c; }
function cityGet() { var c = ''; try { c = localStorage.getItem(LSG + 'city') || ''; } catch (e) {} return c || CITY_TZ[tzName()] || (tzName() === 'Europe/Rome' ? '' : 'Londra'); /* v411: Reelta oggi è a Londra: un fuso che non conosciamo non deve lasciare l'app vuota */ }
function citySet(c, auto) { lsSet(LSG + 'cityman', auto ? '' : '1'); lsSet(LSG + 'city', c); pkvBusy = 0; setTimeout(function () { try { storiesRender(); packPrefetch(); } catch (e) {} }, 0); track('citta-' + c.toLowerCase().replace(/[^a-z]+/g, '-').slice(0, 24)); }
// 📍 v390 · città automatica, senza disturbare: mai una richiesta di posizione all'apertura. Solo se il permesso è GIÀ dato,
// e mai sopra una città scelta a mano. Resta sul telefono solo il nome della città (il server non la salva). Al massimo ogni 6 ore
function cityAuto(force, done) {
  done = done || function () {};
  try {
    if ((navigator.webdriver && !force) || lsGet(LSG + 'cityman') === '1' || !navigator.permissions || !navigator.permissions.query || !navigator.geolocation) { done(''); return; }
    var at = +(lsGet(LSG + 'cityat') || 0); if (!force && Date.now() - at < 216e5) { done(''); return; }
    navigator.permissions.query({ name: 'geolocation' }).then(function (st) {
      if (!st || st.state !== 'granted') { done(''); return; }
      lsSet(LSG + 'cityat', String(Date.now()));
      cityNear(function (c) { var old = ''; try { old = localStorage.getItem(LSG + 'city') || ''; } catch (e) {} if (c && c !== old && lsGet(LSG + 'cityman') !== '1') { citySet(c, 1); try { bkToast('📍 ' + cityShow(c)); } catch (e) {} track('citta-auto'); done(c); } else done(''); });
    }, function () { done(''); });
  } catch (e) { done(''); }
}
function cityRegion(c) { return isLon(c) ? 'GB' : CITY_IT.indexOf(c) >= 0 || tzName() === 'Europe/Rome' ? 'IT' : tzName().indexOf('America/') === 0 ? 'US' : ((navigator.language || '').split('-')[1] || 'GB').slice(0, 2); }
// 📍 v383 · «Usa la mia posizione»: il telefono trova la città più vicina da questa lista e usa solo il nome (la posizione non esce dal telefono)
var CITY_LL = [['Londra',51.507,-0.128],['Manchester',53.48,-2.24],['Birmingham',52.48,-1.9],['Liverpool',53.41,-2.98],['Leeds',53.8,-1.55],['Glasgow',55.86,-4.25],['Edimburgo',55.95,-3.19],['Bristol',51.45,-2.59],['Brighton',50.82,-0.14],['Oxford',51.75,-1.26],['Cambridge',52.2,0.12],['Cardiff',51.48,-3.18],['Belfast',54.6,-5.93],['Dublino',53.35,-6.26],
  ['Milano',45.464,9.19],['Roma',41.903,12.496],['Napoli',40.852,14.268],['Torino',45.07,7.686],['Firenze',43.77,11.256],['Bologna',44.494,11.343],['Venezia',45.44,12.316],['Verona',45.438,10.992],['Padova',45.406,11.877],['Treviso',45.667,12.243],['Trieste',45.65,13.777],['Udine',46.063,13.235],['Trento',46.07,11.12],['Bolzano',46.498,11.354],['Genova',44.407,8.934],['Brescia',45.541,10.211],['Bergamo',45.698,9.677],['Como',45.81,9.085],['Monza',45.584,9.274],['Varese',45.82,8.825],['Pavia',45.185,9.159],['Parma',44.801,10.328],['Modena',44.647,10.925],['Reggio Emilia',44.698,10.631],['Piacenza',45.052,9.693],['Ferrara',44.836,11.62],['Ravenna',44.418,12.204],['Rimini',44.06,12.566],['Ancona',43.616,13.518],['Pesaro',43.91,12.913],['Perugia',43.111,12.389],['Pisa',43.716,10.401],['Livorno',43.548,10.311],['Lucca',43.843,10.505],['Siena',43.318,11.331],['Arezzo',43.463,11.88],['Pescara',42.464,14.214],["L'Aquila",42.35,13.4],['Campobasso',41.56,14.66],['Bari',41.117,16.872],['Foggia',41.462,15.545],['Taranto',40.464,17.247],['Lecce',40.352,18.169],['Brindisi',40.632,17.942],['Salerno',40.682,14.768],['Caserta',41.073,14.333],['Potenza',40.64,15.806],['Matera',40.666,16.604],['Cosenza',39.298,16.254],['Catanzaro',38.905,16.594],['Reggio Calabria',38.111,15.647],['Messina',38.193,15.554],['Catania',37.502,15.087],['Palermo',38.116,13.361],['Siracusa',37.075,15.286],['Agrigento',37.311,13.576],['Trapani',38.017,12.537],['Ragusa',36.925,14.73],['Cagliari',39.223,9.122],['Sassari',40.727,8.56],['Olbia',40.923,9.498],['Aosta',45.737,7.315],['Novara',45.446,8.622],['Alessandria',44.912,8.611],['Cuneo',44.384,7.542],['Asti',44.9,8.207],['Vicenza',45.545,11.535],['Latina',41.467,12.904],['Frosinone',41.64,13.34],['Viterbo',42.42,12.107],
  ['Parigi',48.857,2.352],['Madrid',40.417,-3.704],['Barcellona',41.385,2.173],['Lisbona',38.722,-9.139],['Berlino',52.52,13.405],['Amsterdam',52.37,4.895],['New York',40.713,-74.006]];
function cityNear(cb) {
  if (!navigator.geolocation) { cb(''); return; }
  navigator.geolocation.getCurrentPosition(function (pos) {
    var la = pos.coords.latitude, lo = pos.coords.longitude, best = '', bd = 1e9;
    CITY_LL.forEach(function (c) { var dx = (c[2] - lo) * Math.cos(la * Math.PI / 180), dy = c[1] - la, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = c[0]; } });
    cb(Math.sqrt(bd) * 111 < 70 ? best : ''); // più lontano di 70 km da tutte: meglio chiedere che sbagliare
  }, function () { cb(''); }, { maximumAge: 6e5, timeout: 10000, enableHighAccuracy: false });
}
// 📍 v383 · per i posti serve la città: se non la sappiamo la chiediamo prima, invece di lasciar indovinare all'AI (Roma, Venezia…)
function withCity(need, fn) { if (!need || cityGet()) { fn(); return; } track('citta-chiesta'); cityPick(function () { fn(); }); }
function cityPick(then) {
  var opts = (tzName() === 'Europe/Rome' ? CITY_IT : ['Londra', 'Milano', 'Roma', 'New York', 'Parigi', 'Madrid']).map(function (c) { return { t: '📍 ' + c, f: function () { citySet(c); then(c); } }; });
  opts.unshift({ t: '🛰️ ' + (window.LX_T || String)('Usa la mia posizione'), f: function () { track('citta-posizione'); cityNear(function (c) { if (c) { citySet(c, 1); try { bkToast('📍 ' + c); } catch (e) {} then(c); } else { var v = clean(prompt((window.LX_T || String)('Non ho trovato la città: scrivila tu') + ':') || '', 40).trim(); if (v.length >= 2) { citySet(v); then(v); } } }); } });
  opts.push({ t: '✏️ ' + (window.LX_T || String)('Un’altra città'), f: function () { var v = clean(prompt((window.LX_T || String)('Scrivi la tua città') + ':') || '', 40).trim(); if (v.length >= 2) { citySet(v); then(v); } } });
  sheet('📍 ' + (window.LX_T || String)('Dove siete?'), (window.LX_T || String)('Vi mostro idee per uscire nella vostra città.'), opts);
}
function packLoad(keep) {
  var L = $('inspL'), c = cityGet(); if (!keep) L.textContent = '';
  if (!c) { cityPick(function () { packLoad(); }); L.appendChild(el('p', 'refn', '📍 ' + (window.LX_T || String)('Scegli la tua città.'))); return; }
  var top = el('div'); top.style.cssText = 'grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:8px';
  top.appendChild(el('b', null, '📍 ' + cityShow(c))); var ch = el('button', 'chip', (window.LX_T || String)('Cambia città')); ch.type = 'button'; ch.onclick = function () { cityPick(function () { packLoad(); }); }; top.appendChild(ch); L.appendChild(top);
  var hL = null, loc = packFor(c), P = loc.concat(packLon()), cards = [], slug = c.toLowerCase().replace(/[^a-z]+/g, '-').slice(0, 16);
  P.forEach(function (it, i) {
    if (loc.length && i === loc.length) { var h = el('p', null, '✈️ ' + (window.LX_T || String)('Se venite a Londra')); h.style.cssText = 'grid-column:1/-1;font-weight:800;margin:10px 0 0'; L.appendChild(h); hL = h; }
    var k = it.s + (i < loc.length ? '-' + slug : '');
    var card = el('div', 'insc'), th = el('div', 'inth pkth'); th.appendChild(el('span', 'pke', it.e)); card.appendChild(th);
    card.appendChild(el('div', 'intt', it.t)); card.appendChild(el('div', 'inch', typeof it.d === 'string' ? it.d : (window.LX_T || String)(it.d.f) + ' ' + it.d.c));
    var a = document.createElement('a'); a.className = 'btn'; a.href = it.l; a.target = '_blank'; a.rel = 'noopener'; withIco(a, it.b === 'Biglietti' ? 'ticket' : it.b === 'Prenota' ? 'cal' : 'pin', (window.LX_T || String)(it.b) + ' ↗');
    a.onclick = function () { track('idea-link-' + k); }; card.appendChild(a);
    var go = withIco(el('button', 'btn-o wide', ''), 'plus', LXT('Mandalo')); go.type = 'button'; card.appendChild(go);
    var st = { u: it.l };
    go.onclick = function () { postAll(st.u, it.t); go.textContent = '✓ ' + (window.LX_T || String)('Mandato'); go.disabled = true; track('idea-manda-' + k); };
    if (it.v) st.u = it.v;
    if (it.v) th.appendChild(el('span', 'inpl', '▶'));
    th.onclick = function () { ideaView(Math.max(0, IV.list.indexOf(cards[i]))); };
    L.appendChild(card); cards.push({ th: th, st: st, it: it, k: k, card: card, sec: i < loc.length ? 0 : 1, reg: i < loc.length ? cityRegion(c) : 'GB' });
  });
  IV.list = cards;
  var wv = withIco(el('button', 'btn-o wide wvid', ''), 'play', (window.LX_T || String)('Guarda i video delle idee')); wv.type = 'button'; wv.style.gridColumn = '1/-1'; wv.onclick = function () { ideaView(0); }; L.insertBefore(wv, top.nextSibling);
  var ft = el('p', 'refn', (window.LX_T || String)('Idee scelte da Reelta. I video vengono dai canali ufficiali e da YouTube.')); L.appendChild(ft);
  track('idee-viste-' + (loc.length ? 'altra-citta' : 'londra'));
  var fill = function (off) { return function (x) {
    if (!x || !x.items) return;
    x.items.forEach(function (v, i) {
      var o = cards[off + i]; if (!v || !o || !o.th.isConnected) return;
      if (!o.it.v) o.st.u = 'https://www.youtube.com/shorts/' + v.id;
      var b = el('button', 'inth'); b.type = 'button'; b.setAttribute('aria-label', (window.LX_T || String)('Guarda') + ': ' + o.it.t);
      var im = document.createElement('img'); im.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; im.alt = ''; im.loading = 'lazy'; b.appendChild(im); b.appendChild(el('span', 'inpl', '▶'));
      b.onclick = function () { ideaView(Math.max(0, IV.list.indexOf(o))); };
      o.th.replaceWith(b); o.th = b; o.vid = true;
    });
  }; };
  // dove non c'è nessun video: scheda piccola, in fondo alla sua parte, con «guarda i video» su TikTok e Instagram (niente riquadro vuoto)
  var done = function () {
    if (!L.isConnected || !ft.isConnected) return;
    cards.forEach(function (o) {
      if (o.vid || o.it.v || o.nov) return; o.nov = true; o.card.classList.add('novid'); o.th.remove();
      var w = elsewhere(o.it.q || (o.it.t + ' ' + (o.sec ? 'London' : c))); w.classList.add('novl'); var yt = w.querySelector('a'); if (yt && /YouTube/.test(yt.textContent)) yt.remove(); w.querySelectorAll('a').forEach(function (a) { a.textContent = a.textContent.replace(LXT('Guarda su') + ' ', ''); }); /* il titolo dice già «Video su questo posto» */
      if (!w.querySelector('a')) { var mp = el('a', 'chip', '📍 ' + LXT('Apri la mappa')); mp.href = gmaps(o.it.t + ' ' + (o.sec ? 'London' : c)); mp.target = '_blank'; mp.rel = 'noopener'; w.appendChild(mp); o.card.appendChild(el('div', 'novh', LXT('Dove si trova:'))); } else o.card.appendChild(el('div', 'novh', LXT('Video su questo posto:'))); /* v383: niente bottoni che aprono ricerche vuote */
      o.card.appendChild(w);
    });
    [0, 1].forEach(function (sx) { var at = sx ? ft : hL; if (!at) return; cards.filter(function (o) { return o.sec === sx && o.nov; }).forEach(function (o) { L.insertBefore(o.card, at); }); });
    IV.list = cards.filter(function (o) { return !o.nov; });
  };
  var settle = function (pr) { return pr.then(function (x) { return x; }, function () { return null; }); };
  Promise.all([loc.length ? settle(mbCall({ a: 'pack', qs: loc.map(packQ), lang: window.LX_LANG || 'it', reg: cityRegion(c) })).then(fill(0)) : null, settle(packCall(packLon(), 'en', 'GB')).then(fill(loc.length))]).then(done);
}
/* ---- icone disegnate (stesso tratto della barra in basso) al posto delle emoji nei tasti ---- */
var ICO = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  next: '<path d="M6 5.5l8.5 6.5L6 18.5z"/><path d="M18 5.5v13"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  mark: '<path d="M6.5 4.5h11v15.5L12 16l-5.5 4z"/>',
  dots: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.2h9.2L17.5 7M10.3 10.5v5.5M13.7 10.5v5.5"/>',
  bag: '<path d="M5 8h14l-1.2 12.5H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  bed: '<path d="M3.5 18.5v-11M3.5 14h17v4.5M20.5 14v-2.5a3 3 0 0 0-3-3h-6v5.5"/><circle cx="7.5" cy="11" r="1.8"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  ticket: '<path d="M3.5 7.5h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4z"/><path d="M14.5 7.5v10" stroke-dasharray="2 2.2"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
  spark: '<path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/><path d="M18.5 3.5v3M17 5h3"/>',
  chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16 14.2a4.6 4.6 0 0 1 5 4.8"/>',
  copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  share: '<path d="M12 3.5v11M8 7.5l4-4 4 4M5 12.5v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/>'
};
function icoEl(n) { var w = document.createElement('span'); w.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (ICO[n] || '') + '</svg>'; return w.firstChild; }
var EMOJI_LEAD = /^[☀-➿\uD83C-􏰀-\uDFFF️‍⭐⬆↔-↪⏩-⏺\s]+/;
function withIco(b, n, label) {
  if (!b) return b; var t = label != null ? label : b.textContent.replace(EMOJI_LEAD, '').trim();
  b.textContent = ''; b.appendChild(icoEl(n)); b.appendChild(document.createTextNode(t)); b.classList.add('hasico'); return b;
}
function decorateStatic() {
  [['invWA', 'chat'], ['invSh', 'share'], ['invCp', 'copy'], ['kMore', 'users'], ['haveInv', 'mail'], ['gdDemo', 'play']].forEach(function (x) { try { if ($(x[0]) && !$(x[0]).querySelector('.ico')) withIco($(x[0]), x[1]); } catch (e) {} });
}
setTimeout(decorateStatic, 0);
/* ---- ▶ le idee come i Reel: video a tutto schermo dai canali ufficiali, sotto «Fatelo insieme» e «Prenota» ---- */
var IV = { list: [], i: 0 };
function ideaVidOf(o) { if (o.st && /^\.\/v\/[\w-]+\.mp4$/.test(o.st.u)) return o.st.u; return o.st && /^https:\/\/(www\.)?(youtube\.com|youtu\.be|instagram\.com|tiktok\.com|vm\.tiktok\.com|facebook\.com)\//.test(o.st.u) ? o.st.u : ''; }
// v395 · `cop`: si vede prima la copertina grande (nostra, quindi si scorre col dito ovunque); il lettore di YouTube si crea solo al tocco su «Guarda il video».
// Sopra un lettore già partito il dito lo prende YouTube, e le sue regole vietano di metterci sopra uno strato nostro
function ideaView(i, cop) {
  if (!IV.list.length) return; var V = $('ideaV');
  if (!V) {
    V = el('div'); V.id = 'ideaV'; V.setAttribute('role', 'dialog'); V.setAttribute('aria-modal', 'true');
    V.innerHTML = '<div class="ivtop"><button type="button" class="ivx" id="ivX" aria-label="Chiudi">✕</button><span id="ivN"></span><button type="button" class="ivsv" id="ivSv" aria-label="Salva per dopo" aria-pressed="false"></button></div><div class="ivst" id="ivS"></div><div class="ivp" id="ivP"><b id="ivT"></b><span id="ivD"></span><div class="ivb"><button type="button" class="btn" id="ivGo"></button><a class="btn-o" id="ivBk" target="_blank" rel="noopener"></a></div><div class="ivnav"><button type="button" class="btn-o" id="ivPr" aria-label="Precedente">‹</button><span id="ivC"></span><button type="button" class="btn-o" id="ivNx" aria-label="Successivo">›</button></div></div>';
    document.body.appendChild(V);
    $('ivX').onclick = ideaViewClose; $('ivPr').onclick = function () { ideaViewAt(IV.i - 1, 1); }; $('ivNx').onclick = function () { ideaViewAt(IV.i + 1, 1); }; $('ivNx').textContent = LXT('Prossimo') + ' ›'; $('ivNx').classList.add('ivnx');
    // 👆 gesti: su/giù o destra/sinistra su tutto il lettore (i bordi neri accanto al video, il titolo, la parte sotto) → video dopo/prima
    var g0 = null, g1 = null, gEnd = function () { if (!g0 || !g1) { g0 = null; return; } var dx = g1.x - g0.x, dy = g1.y - g0.y, g00 = g0; g0 = null; var ax = Math.abs(dx), ay = Math.abs(dy); var inV = g00.inV; if (Math.max(ax, ay) < 30) return; /* v345: basta un gesto più corto */ if (ay > ax && (!inV || ay < 60)) return; /* v383: in verticale si cambia video solo strisciando sul video, e con un gesto deciso */ IV.gt = Date.now(); ideaViewAt(IV.i + ((ay > ax ? dy : dx) < 0 ? 1 : -1), 1); track('idee-video-gesto'); };
    V.addEventListener('touchstart', function (e) { var t = e.target, sr = $('ivS') ? $('ivS').getBoundingClientRect() : null, y0 = e.touches[0].clientY; g0 = t && t.closest && t.closest('a,button,input,iframe,video') ? null : { x: e.touches[0].clientX, y: y0, inV: !sr || (y0 >= sr.top && y0 <= sr.bottom) }; g1 = g0; }, { passive: true }); /* v383: sotto il video si scorre il testo, non si salta al video dopo */
    V.addEventListener('touchmove', function (e) { if (g0) g1 = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
    V.addEventListener('touchend', gEnd, { passive: true }); V.addEventListener('touchcancel', gEnd, { passive: true }); // Android/Samsung: se il browser inizia a scorrere manda «cancel» invece di «end»
    document.addEventListener('keydown', function (e) { if (!V.classList.contains('open')) return; if (e.key === 'Escape') ideaViewClose(); if (e.key === 'ArrowDown' || e.key === 'ArrowRight') ideaViewAt(IV.i + 1, 1); if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ideaViewAt(IV.i - 1, 1); });
  }
  $('ivSv').onclick = function () { var o = IV.list[IV.i]; if (!o || !o.it) return; var on = savToggle(o); $('ivSv').setAttribute('aria-pressed', String(on)); $('ivSv').textContent = ''; $('ivSv').appendChild(icoEl('mark')); $('mh').textContent = on ? LXT(OGGI_ON ? '🔖 Salvato · lo ritrovi in ☰ → Cerca con Tito' : '🔖 Salvato · lo trovi in Cerca') : ''; track(on ? 'cerca-salva' : 'cerca-salva-togli'); };
  withIco($('ivGo'), 'heart', LXT('Fatelo insieme')); $('ivGo').onclick = function () { ideaWhat(IV.list[IV.i]); };
  V.classList.add('open'); track('idee-video-apri'); ideaViewAt(i || 0, cop);
  if (IV.list.length > 1 && !get('ivSw', 0)) { put('ivSw', 1); var tp = el('p', 'ivtipi', '👆 ' + LXT(cop ? 'Scorri per il video dopo' : 'Scorri di lato fuori dal video, o tocca › per il video dopo')); $('ivP').insertBefore(tp, $('ivP').firstChild); /* v389: nel testo sotto, fuori dal riquadro di YouTube */ setTimeout(function () { tp.remove(); }, 7000); } // una volta sola
}
// la copertina di un video: verticale e nitida (oar2) per gli Shorts, quella normale per gli altri
function ivCopertina(S, yid, nome) {
  var c = el('div', 'ivcop'), im = document.createElement('img'); c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', LXT('Guarda il video') + ': ' + nome);
  im.alt = ''; im.draggable = false; im.onerror = function () { im.onerror = null; im.src = 'https://i.ytimg.com/vi/' + yid + '/hqdefault.jpg'; }; im.src = 'https://i.ytimg.com/vi/' + yid + '/oar2.jpg'; c.appendChild(im);
  c.appendChild(el('span', 'ivcopb', '▶ ' + LXT('Guarda il video')));
  var via = function () { if (Date.now() - (IV.gt || 0) < 350) return; track('idee-copertina-guarda'); ideaViewAt(IV.i); }; // il dito che ha appena scorso non fa partire il video
  // al dito si risponde quando si alza (non al click: dopo uno scorrimento alcuni telefoni non lo mandano, e un click in ritardo finirebbe sul lettore appena nato)
  var p0 = null; c.addEventListener('touchstart', function (e) { p0 = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  c.addEventListener('touchend', function (e) { var t = e.changedTouches[0], p = p0; p0 = null; if (!p || Math.max(Math.abs(t.clientX - p.x), Math.abs(t.clientY - p.y)) > 12) return; if (e.cancelable) e.preventDefault(); via(); });
  c.onclick = via; c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); via(); } }; S.appendChild(c);
}
function ideaViewAt(i, cop) {
  var n = IV.list.length; if (!n) return; IV.i = (i + n) % n; var o = IV.list[IV.i], it = o.it, S = $('ivS'); var keep = ivKeep(S); S.style.backgroundImage = '';
  var u = ideaVidOf(o); try { var sn = JSON.parse(localStorage.getItem(LSG + 'ivseen') || '{}'); if (!sn[o.k]) { sn[o.k] = 1; localStorage.setItem(LSG + 'ivseen', JSON.stringify(sn)); } } catch (e) {}
  if (cop && ivYid(u)) { if (keep) ivCmd('pauseVideo'); ivCopertina(S, ivYid(u), LXT(it.t)); }
  else if (u && /^\.\/v\//.test(u)) { // video del locale caricato da noi (con il loro permesso): parte da solo, in loop; un tocco per l'audio
    var vd = document.createElement('video'); vd.src = u; vd.autoplay = true; vd.muted = true; vd.loop = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.style.objectFit = 'cover';
    var sb = el('button', 'ivsnd', '🔇'); sb.type = 'button'; sb.setAttribute('aria-label', LXT('Audio')); sb.onclick = function () { vd.muted = !vd.muted; sb.textContent = vd.muted ? '🔇' : '🔊'; if (!vd.muted) vd.play().catch(function () {}); };
    vd.onclick = function () { sb.click(); }; var wr = el('div', 'ivvw'); wr.appendChild(vd); wr.appendChild(sb); S.appendChild(wr); vd.play().catch(function () {}); track('idea-guarda-' + o.k);
  } else if (u && /instagram\.com\/(reels?|p|tv)\/([\w-]+)/.test(u)) { // reel di Instagram: il riquadro ufficiale intero, con il nome dell'account, senza ritagli
    var igid = /instagram\.com\/(?:reels?|p|tv)\/([\w-]+)/.exec(u)[1], igw = el('div', 'ivig'), igf = document.createElement('iframe');
    igf.src = 'https://www.instagram.com/p/' + igid + '/embed/'; igf.title = LXT(it.t); igf.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; igf.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups'); igf.referrerPolicy = 'strict-origin-when-cross-origin';
    igw.appendChild(igf); S.appendChild(igw); track('idea-guarda-' + o.k);
    var tip = el('div', 'ivtip', '▶ ' + LXT('Tocca il video per farlo partire')); S.appendChild(tip); setTimeout(function () { tip.classList.add('off'); }, 3500);
  } else if (u) {
    var yid = ivYid(u);
    S.style.backgroundImage = yid ? 'url(https://i.ytimg.com/vi/' + yid + '/hqdefault.jpg)' : ''; // v367: la copertina subito, mentre YouTube si prepara (prima: nero)
    if (yid && keep) { // v340: stesso lettore, video nuovo → su iPhone l'audio già concesso resta acceso (niente nuovo permesso)
      keep.style.display = ''; IV.yf.title = 'Reel di ' + LXT(it.t); IV.yf.__pz = false; IV.yf.dataset.vid = yid;
      ytCarica(IV.yf, yid);
      var ovk = keep.querySelector('.ovl'); if (ovk) ovk.href = u; track('idea-guarda-' + o.k); track('audio-riuso'); ivGestures(S, keep, o);
    } else {
      if (IV.yw) { IV.yw.remove(); IV.yw = IV.yf = null; }
      var m = mediaRaw({ u: u, n: LXT(it.t), id: 'iv' + IV.i }, true); S.appendChild(m); track('idea-guarda-' + o.k); ivGestures(S, m, o);
      if (yid) { IV.yw = m; IV.yf = m.querySelector('iframe'); if (IV.yf) { IV.yf.dataset.vid = yid; var yf = IV.yf;
        yf.addEventListener('load', function () { try { yf.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'iv' }), '*'); } catch (e) {} });
        // v347: se il proprietario non lascia vedere il video fuori da YouTube (errori 100/101/150), si passa da soli al prossimo
        ivGuardia(S, yf, u, it);
        yf.__onErr = function (c) { if (!$('ideaV').classList.contains('open') || IV.yf !== yf) return; if (!/^(100|101|150)$/.test(String(c)) || IV.list.length < 2) { ivRiserva(S, yf, 'err' + c); return; } track('idee-video-bloccato'); try { bkToast('⏭️ ' + LXT('Questo video si vede solo su YouTube: passo al prossimo')); } catch (e) {} ideaViewAt(IV.i + 1); }; } }
    }
  }
  else { var ph = el('div', 'ivph'); ph.appendChild(el('span', null, it.e)); S.appendChild(ph); }
  $('ivN').textContent = '📍 ' + LXT(cityGet() || '');
  $('ivT').textContent = LXT(it.t); $('ivD').textContent = typeof it.d === 'string' ? LXT(it.d) : LXT(it.d.f) + ' ' + it.d.c;
  // 💷 il prezzo in vista, non nascosto dietro la mappa (feedback: «non si capisce che il prezzo è nella mappa»)
  if (it.pr) { var pz = el('span', 'ivpr', '💷 ' + it.pr); $('ivD').insertBefore(pz, $('ivD').firstChild); }
  var oldS = $('ivSap'); if (oldS) oldS.remove();
  if (/^yt-/.test(o.k) && it.b === 'Mappa') { var sp = saperBox({ n: LXT(it.t), v: /^yt-[\w-]{11}$/.test(o.k) ? o.k.slice(3) : '', city: cityGet(), k: 'cibo' }); sp.id = 'ivSap'; sp.classList.add('mini'); $('ivD').parentNode.insertBefore(sp, $('ivD').nextSibling); }
  var bk = $('ivBk'); bk.href = it.l; withIco(bk, it.b === 'Biglietti' || it.b === 'Prenota' ? 'ticket' : it.b === 'Trova dove dormire' ? 'bed' : it.b === 'Dove comprarlo' || it.b === 'Compra su Amazon' ? 'bag' : 'pin', (it.b === 'Mappa' ? LXT('Mappa, orari e recensioni') : LXT(it.b)) + ' ↗'); bk.onclick = function () { track('idea-link-' + o.k); track('cerca-azione-' + (it.b === 'Compra su Amazon' ? 'compra' : it.b === 'Mappa' ? 'mappa' : 'prenota')); };
  var sv = $('ivSv'); if (sv) { sv.textContent = ''; sv.appendChild(icoEl('mark')); sv.setAttribute('aria-pressed', String(savHas(o.k))); sv.setAttribute('aria-label', LXT('Salva per dopo')); }
  var srch = /^(yt|ft)-/.test(o.k) && it.l && !/youtube\.com/.test(it.l); bk.className = srch ? 'btn' : 'btn-o'; $('ivGo').classList.toggle('btn-o', srch); $('ivGo').classList.toggle('btn', !srch); bk.hidden = !it.l;
  $('ivC').textContent = (IV.i + 1) + ' / ' + n;
}
// 👆 gesti sul video (come nelle storie): scorri = video dopo/prima, un tocco = pausa/play, doppio tocco = 🔖 salva.
// Il riquadro di YouTube «mangia» i tocchi, quindi ci mettiamo sopra uno strato trasparente e comandiamo il video noi.
function ivGestures(S, m, o) {
  var fr = m.querySelector ? m.querySelector('iframe') : null; if (!fr || !/youtube/.test(fr.src || '')) return;
  return; // v389: regole di YouTube → niente strato per i tocchi né pulsanti sopra il suo lettore. Pausa, audio e schermo intero sono i suoi; ⏭ e 🔖 stanno fuori dal video
  var gz = el('div', 'ivgz'), tm = null, last = 0;
  var flash = function (t) { var f = el('div', 'ivfl', t); S.appendChild(f); setTimeout(function () { f.remove(); }, 700); };
  var cmd = function (fn) { try { fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: [] }), '*'); } catch (e) {} };
  gz.addEventListener('click', function () {
    var now = Date.now();
    if (now - last < 300) { clearTimeout(tm); last = 0; var sv = $('ivSv'); if (sv && sv.getAttribute('aria-pressed') !== 'true') sv.click(); flash('🔖'); track('idee-video-doppio'); return; }
    last = now; clearTimeout(tm); tm = setTimeout(function () { /* v383: si guarda lo stato vero del video: se non sta andando (Android che blocca la partenza da sola), il tocco lo fa partire invece di metterlo in pausa */ var playing = fr.__st === 1 || fr.__st === 3; fr.__pz = playing; cmd(playing ? 'pauseVideo' : 'playVideo'); if (!playing && !vMuted) cmd('unMute'); flash(playing ? '⏸' : '▶'); }, 300);
  });
  S.appendChild(gz);
  // ⤢ v345 · il nostro «grande»: nasconde i tasti sotto e il video prende tutto lo schermo (quello di YouTube su iPhone non funziona)
  var fs = el('button', 'ivfs'); fs.type = 'button'; fs.setAttribute('aria-label', LXT('Schermo intero'));
  fs.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  fs.onclick = function (e) { e.stopPropagation(); var on = $('ideaV').classList.toggle('big'); fs.classList.toggle('on', on); track(on ? 'idee-video-grande' : 'idee-video-piccolo'); };
  if ($('ideaV').classList.contains('big')) fs.classList.add('on');
  S.appendChild(fs);
}
function ideaViewClose() { var V = $('ideaV'); if (!V) return; V.classList.remove('open', 'big'); ivKeep($('ivS')); ivCmd('pauseVideo'); if (IV.yf) IV.yf.__tk = (IV.yf.__tk || 0) + 1; /* chiuso: non deve ripartire da solo */ try { storiesRender(); } catch (e) {} }
// v340: un solo lettore YouTube che resta vivo (nascosto e in pausa) e cambia video. Su iPhone il permesso dell'audio vale per il lettore,
// non per il singolo video: dato una volta, i video dopo (e quelli rivisti) partono già con l'audio, anche chiudendo e riaprendo il lettore.
function ivYid(u) { var e = embedFor(u) || '', m = /youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/.exec(e); return m ? m[1] : ''; }
function ivCmd(fn, args) { var f = IV.yf; if (!f || !f.contentWindow) return; try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: args || [] }), '*'); } catch (e) {} }
// v391 · copertina di riserva: se il video non dà segni di vita entro 6 secondi (o dà errore) si vede la copertina con «Guarda su YouTube»
function ivGuardia(S, yf, u, it) { if (navigator.webdriver && !window.LX_GW) return; setTimeout(function () { if (IV.yf === yf && yf.isConnected && !yf.__vivo && $('ideaV').classList.contains('open')) ivRiserva(S, yf, 'muto'); }, window.LX_GW || 6000); }
function ivRiserva(S, yf, why) {
  var id = yf.dataset.vid || ''; if (!id || S.querySelector('.ivko')) return;
  yf.__ko = 1; var w = yf.closest('.mwrap') || yf.parentNode; if (w) w.style.display = 'none';
  var a = el('a', 'ivko'); a.href = 'https://www.youtube.com/watch?v=' + id; a.target = '_blank'; a.rel = 'noopener'; a.style.backgroundImage = 'url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)';
  var b = el('span', 'ivkob'); b.appendChild(el('b', null, '▶')); b.appendChild(el('span', null, LXT('Guarda su YouTube'))); a.appendChild(b);
  a.appendChild(el('small', null, LXT('Qui non parte: si apre su YouTube, poi torni qui'))); a.onclick = function () { track('video-riserva-apre'); }; S.appendChild(a); track('video-errore-yt-' + why);
}
function ivKeep(S) { var k = IV.yw && IV.yw.isConnected && IV.yw.parentNode === S && IV.yf && IV.yf.isConnected && !IV.yf.__ko ? IV.yw : null; if (!k) IV.yw = IV.yf = null;
  Array.prototype.slice.call(S.childNodes).forEach(function (c) { if (c !== k) S.removeChild(c); }); if (k) k.style.display = 'none'; return k; }
// «Fatelo insieme»: proporlo alla propria persona (diventa un piano da decidere), scegliere già il giorno, o mandare il video nel cerchio
function ideaWhat(o) {
  try { if (curPane() === 'xpl') xStep(3); } catch (e) {}
  var it = o.it, id = ('pi-' + o.k).slice(0, 40), desc = typeof it.d === 'string' ? LXT(it.d) : LXT(it.d.f) + ' ' + it.d.c;
  var mk = function () { var x = findIdea(id); if (x) { if (!x.v[me.name]) ideaAct({ t: 'idea', a: 'vote', id: id, on: true }); return findIdea(id); } var v = {}; v[me.name] = 1; ideaAct({ t: 'idea', a: 'add', i: { id: id, r: '', k: o.gita ? 'viaggio' : /^(bobbob|oxo|stafford-caines|romantico|brunch)/.test(o.k) ? 'cibo' : 'esperienza', p: clean(LXT(it.t), 60), o: clean(desc, 200), ts: Date.now(), v: v, q: o.gita ? 'gita: ' + o.gita : '', u: o.gita ? '' : it.l } }); return findIdea(id); };
  sheet('💞 ' + LXT('Cosa volete fare?'), LXT(it.t), [
    { ic: 'heart', t: LXT('Proponilo alla tua persona'), f: function () { mk(); track('idea-proponi-' + o.k); $('mh').textContent = LXT(OGGI_ON ? 'Proposto! Lo trovano in cima a Oggi.' : 'Piano proposto: gli altri lo trovano in «Decidete insieme».'); ideaViewClose(); try { $('inspM').classList.remove('open'); } catch (e) {} } },
    { ic: 'cal', t: LXT('Scegliete il giorno'), f: function () { var x = mk(); track('idea-giorno-' + o.k); ideaViewClose(); try { $('inspM').classList.remove('open'); } catch (e) {} if (x) { showPane('ideas'); pickDay(x); } } },
    { ic: 'plus', t: LXT('Manda il video nel cerchio'), f: function () { postAll(o.st.u, LXT(it.t)); track('idea-manda-' + o.k); } }
  ]);
}
/* ---- 📍 le idee come «storie» in cima al feed: sempre a portata di dito, prima quelle con il video ufficiale del locale ---- */
var PK_SHORT = { 'stafford-bar': 'American Bar', 'stafford-tea': 'Afternoon tea', 'stafford-caines': 'Michael Caines', 'stafford-terrace': 'Terrazza', winterwonderland: 'Winter Wonderland', skate: 'Pattinaggio', kew: 'Kew', miracle: 'Miracle', balthazar: 'Balthazar', 'southbank-winter': 'Southbank', 'battersea-xmas': 'Battersea', 'leicester-xmas': 'Leicester Sq', 'clos-maggiore': 'Clos Maggiore', 'nye-fireworks': 'Fuochi', 'british-museum': 'British Museum', nhm: 'Dinosauri', 'tate-modern': 'Tate Modern', 'peggy-porschen': 'Peggy Porschen', candlelight: 'Candlelight', o2: 'O2', stadio: 'Tottenham', everyman: 'Cinema', bobbob: 'Bob Bob Ricard', oxo: 'OXO Tower', skygarden: 'Sky Garden', borough: 'Borough', primrose: 'Primrose Hill', concerti: 'Concerti', partita: 'Partita', esperienze: 'Esperienze' };
var PKV = {}, pkvBusy = 0;
function packList() {
  var c = cityGet(), loc = c && !isLon(c) ? packFor(c) : [], slug = (c || '').toLowerCase().replace(/[^a-z]+/g, '-').slice(0, 16);
  var L = loc.map(function (it) { return { it: it, k: it.s + '-' + slug }; }).concat(packLon().map(function (it) { return { it: it, k: it.s }; }));
  L.forEach(function (o) { o.st = { u: o.it.v || (PKV[o.it.q] ? 'https://www.youtube.com/shorts/' + PKV[o.it.q] : o.it.l) }; });
  return L.filter(function (o) { return o.it.v; }).concat(L.filter(function (o) { return !o.it.v; }));
}
function packPrefetch() {
  if (pkvBusy || !srvOn()) return; pkvBusy = 1; var c = cityGet(), loc = c && !isLon(c) ? packFor(c) : [];
  var got = function (qs) { return function (x) { if (x && x.items) x.items.forEach(function (v, i) { if (v && v.id) PKV[qs[i]] = v.id; }); try { storiesRender(); } catch (e) {} }; };
  var q1 = packLon().map(function (x) { return x.q; }); packCall(packLon(), 'en', 'GB').then(got(q1), function () {});
  if (loc.length) { var q2 = loc.map(function (x) { return x.q; }); mbCall({ a: 'pack', qs: loc.map(packQ), lang: window.LX_LANG || 'it', reg: cityRegion(c) }).then(got(q2), function () {}); }
}
function storiesEl() {
  var c0 = cityGet(); if (!feed.length || !c0 || !isLon(c0) || newCount() > 0) return null; // prima il contenuto: le idee in cima solo per chi vive a Londra, a feed avviato, senza Reel nuovi da vedere
  var L = packList(); if (!L.length || !me || !me.name) return null;
  var seen = {}; try { seen = JSON.parse(localStorage.getItem(LSG + 'ivseen') || '{}'); } catch (e) {}
  var row = el('div', 'stor'); row.id = 'stor'; row.setAttribute('aria-label', LXT('Idee per uscire'));
  L.forEach(function (o, i) {
    var b = el('button', 'sto' + (seen[o.k] ? ' seen' : '')); b.type = 'button'; b.setAttribute('aria-label', LXT(o.it.t));
    var ring = el('span', 'stor-r'), face = el('span', 'stor-f'), yid = /youtube\.com\/shorts\/([\w-]+)/.exec(o.st.u);
    if (yid) { var im = document.createElement('img'); im.src = 'https://i.ytimg.com/vi/' + yid[1] + '/default.jpg'; im.alt = ''; im.loading = 'lazy'; face.appendChild(im); } else face.textContent = o.it.e;
    ring.appendChild(face); b.appendChild(ring); b.appendChild(el('span', 'stor-n', LXT(PK_SHORT[o.it.s] || o.it.t)));
    if (o.it.v) b.appendChild(el('span', 'stor-v', '▶'));
    b.onclick = function () { track('storia-' + o.k); IV.list = packList(); ideaView(i); };
    row.appendChild(b);
  });
  return row;
}
function storiesRender() { var W = $('storW'); if (!W) return; var n = storiesEl(), sl = $('stor') ? $('stor').scrollLeft : 0; W.textContent = ''; if (n) { W.appendChild(n); n.scrollLeft = sl; } }
function packAuto() {
  if (navigator.webdriver || !srvOn() || document.querySelector('.mod.open') || !me || !me.name) return false;
  var seen = 1; try { seen = localStorage.getItem(LSG + 'packSeen'); } catch (e) {} if (seen) return false;
  lsSet(LSG + 'packSeen', '1');
  track('idee-auto'); inspOpen(); return true;
}
function lazyMedia(r) {
  var ph = el('div', 'mph'); ph._r = r;
  if (!('IntersectionObserver' in window)) { mediaIn(ph); ph._on = true; return ph; }
  if (!feedNear) {
    feedNear = new IntersectionObserver(function (es) { es.forEach(function (e) { var p = e.target; if (e.isIntersecting && !p._on) { p._on = true; p.textContent = ''; mediaIn(p); } }); }, { root: $('feed'), rootMargin: '150% 0px' });
    feedFar = new IntersectionObserver(function (es) { es.forEach(function (e) { var p = e.target; if (!e.isIntersecting && p._on && p.isConnected) { p._on = false; p.textContent = ''; } }); }, { root: $('feed'), rootMargin: '500% 0px' });
  }
  setTimeout(function () { feedNear.observe(ph); feedFar.observe(ph); }, 0);
  return ph;
}
