/* ---- 💬 Parla con Tito & Tity: scrivi come parli, loro capiscono e chiedono solo quello che manca ----
   Non è un motore nuovo. Dalle parole si riempiono i parametri dei motori che Reelta ha già e si lancia quello giusto:
   - 🎁 Regali (rgRun: per, eta, occ, bud) quando si cerca un regalo;
   - 🗓️ Oggi (ogRun: who, when, date, bud, where; la città è quella scelta) quando si cerca cosa fare in un giorno preciso;
   - 🔍 Cerca (inspLoad: q, ans, pref) per tutto il resto.
   Regola d'oro (v322b): un motore specifico si usa SOLO se può applicare TUTTI i filtri detti. Se no si usa Cerca,
   con tutti i filtri, e si dice perché. Niente equivalenze false («famiglia» non è «bimbi», «mamma» non è «partner»).
   Una domanda alla volta, al massimo due, solo se serve. Ogni risposta si corregge con un tocco e le altre restano.
   Niente viene inventato: prezzi, orari e indirizzi veri restano su «Mappa e prezzi» o sul sito. */
var TALK = { q: '', loc: false, s: {}, m: {}, src: {}, drop: [], asked: 0, k: '', via: '' };
function talkCur() { var r = rgReg(); return r === 'GB' ? '£' : r === 'US' ? '$' : '€'; }
function talkNow() { return new Date(window.LX_NOW || Date.now()); }
// che tipo di ricerca è
function talkKind(t) {
  t = String(t || '').toLowerCase();
  if (/regal|gift|regalo|present for|presente para/.test(t)) return 'regalo';
  if (/ristor|mangi|cena|cenare|pranz|brunch|colazion|aperitiv|pizz|sushi|trattori|osteri|restaur|\beat\b|dinner|lunch|breakfast|food|comer|cenar|almuerz|desayun/.test(t)) return 'cibo';
  if (/viagg|vacanz|weekend fuori|trip|holiday|getaway|viaje|vacacion|escapada/.test(t)) return 'viaggio';
  if (/compr|acquist|\bbuy\b|which .* to get|best .* for|comprar/.test(t)) return 'compra';
  if (/cosa fare|da fare|uscire|serata|gita|giornata|visit|muse|parc|mostr|teatr|cinema|concert|mercat|escape|bowling|karaok|things to do|day out|night out|\bdate\b|plan|hacer|salir|planes?\b/.test(t)) return 'fare';
  return '';
}
// --- zone e città: con «vicino a / zona / near» anche in minuscolo; con «a / in» serve la maiuscola; i quartieri noti sempre ---
var TALK_AREAS = ['covent garden', 'notting hill', 'south kensington', 'king’s cross', "king's cross", 'kings cross', 'canary wharf', 'leicester square', 'south bank', 'oxford street', 'soho', 'camden', 'shoreditch', 'brixton', 'mayfair', 'kensington', 'chelsea', 'greenwich', 'islington', 'hackney', 'clapham', 'peckham', 'southbank', 'westminster', 'marylebone', 'fitzrovia', 'borough', 'bermondsey', 'richmond', 'hampstead', 'battersea', 'dalston', 'wimbledon', 'stratford', 'fulham', 'holborn', 'bloomsbury', 'piccadilly', 'carnaby', 'chinatown', 'spitalfields', 'trastevere', 'brera', 'navigli', 'testaccio', 'malasaña', 'chueca'];
var TALK_CITIES = { londra: 'Londra', london: 'Londra', londres: 'Londra', roma: 'Roma', rome: 'Roma', milano: 'Milano', milan: 'Milano', napoli: 'Napoli', naples: 'Napoli', torino: 'Torino', firenze: 'Firenze', florence: 'Firenze', venezia: 'Venezia', bologna: 'Bologna', madrid: 'Madrid', barcelona: 'Barcelona', barcellona: 'Barcelona', parigi: 'Parigi', paris: 'Parigi', manchester: 'Manchester', edimburgo: 'Edimburgo', edinburgh: 'Edimburgo', dublino: 'Dublino', dublin: 'Dublino' };
var TALK_HOME = /^(me|mi|casa|casa mia|casa nostra|casa tua|noi|home|my place|us|here|qui|qua|aquí|mí|mi casa)$/i;
function talkTitle(t) { return String(t).replace(/(^|[\s'’-])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); }
function talkSameCity(a, b) { var A = TALK_CITIES[String(a || '').toLowerCase()] || a, B = TALK_CITIES[String(b || '').toLowerCase()] || b; return String(A).toLowerCase() === String(B).toLowerCase(); }
// --- date: il giorno vero (sabato = il prossimo sabato, oggi se oggi è sabato) ---
var TALK_DOW = [['domenica|sunday|domingo', 0], ['luned[iì]|monday|lunes', 1], ['marted[iì]|tuesday|martes', 2], ['mercoled[iì]|wednesday|mi[eé]rcoles', 3], ['gioved[iì]|thursday|jueves', 4], ['venerd[iì]|friday|viernes', 5], ['sabato|saturday|s[aá]bado', 6]].map(function (d) { return [new RegExp('(?:^|[^\\p{L}])(' + d[0] + ')(?![\\p{L}])', 'u'), d[1]]; });
function talkDay(dow, now) { var d = new Date((now || talkNow()).getTime()); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + ((dow - d.getDay() + 7) % 7)); return ogIso(d); }
// --- budget: tutto quello che si scrive è un tetto massimo (non si propone mai più di quanto detto) ---
// Le fasce sono quelle dei motori (relay): Regali low < £25, mid £25–75, high £75–250; Oggi a persona: free, low < £15, mid £15–50, high qualsiasi.
// Le soglie dei motori sono in sterline. Un budget in un'altra valuta NON si converte (nessun cambio fisso o presunto):
// quel motore non si usa, si usa Cerca con budget e valuta originali, e si spiega perché (decisione v322b, 7 dic).
// Oggi lavora a persona: se non è detto «a persona» o «in totale», Tity lo chiede; «in totale» o domanda saltata → Cerca.
function talkTier(eng, b) {
  if (!b) return { t: 'any', def: true };
  if (b.t) return (eng === 'regali' ? /^(low|mid|high|any)$/ : /^(free|low|mid|high|any)$/).test(b.t) ? { t: b.t } : { why: 'tier' };
  if (b.w) return { t: ['', 'low', 'mid', 'high'][b.w] };
  if (b.n == null) return { why: 'tier' };
  if (b.n > 0 && b.c !== '£') return { why: 'cur' }; // fasce in sterline: niente conversioni
  if (eng === 'oggi' && b.n > 0 && !b.pp) return { why: b.tot ? 'tot' : 'pp' }; // a persona sì; in totale o non detto no
  var g = b.n;
  if (eng === 'regali') return g >= 250 ? { t: 'high' } : g >= 75 ? { t: 'mid' } : g >= 25 ? { t: 'low' } : { why: 'min', min: '£25' };
  return b.n === 0 ? { t: 'free' } : g >= 50 ? { t: 'mid' } : g >= 15 ? { t: 'low' } : { why: 'min', min: '£15' };
}
var TALK_TIERL = { regali: { low: 'sotto £25', mid: '£25–75', high: '£75–250', any: 'qualsiasi' }, oggi: { free: 'gratis', low: 'sotto £15 a persona', mid: '£15–50 a persona', high: 'occasione speciale', any: 'qualsiasi' } };
// il pezzo di frase da togliere se la persona corregge quel dato: sempre parole intere («amic» → «amici»)
function talkWordAt(o, i, n) { var a = i, b = i + n, L = /[\p{L}\p{N}'’]/u; while (a > 0 && L.test(o.charAt(a - 1)) && L.test(o.charAt(a))) a--; while (b < o.length && L.test(o.charAt(b)) && L.test(o.charAt(b - 1))) b++; return o.slice(a, b).trim(); }
// dalle parole ai parametri: solo quello che la persona ha detto davvero; per ogni dato si tiene anche il pezzo di frase da cui viene
function talkParse(t, s, m, k) {
  s = s || {}; m = m || {}; var o = String(t || ''), l = o.toLowerCase(), mm, cur = talkCur();
  var hit = function (f, re, v) { if (s[f] != null) return false; var x = l.match(re); if (!x) return false; s[f] = typeof v === 'function' ? v(x) : v; m[f] = talkWordAt(o, x.index, x[0].length); return true; };
  if (k === 'regalo') { // 🎁 il destinatario è un destinatario, non «con chi si esce»
    hit('per', /(?:^|[^\p{L}])(mamma|madre|mam[aá]|mom|mum|mother)(?![\p{L}])/u, 'x:mamma') || hit('per', /(?:^|[^\p{L}])(pap[aàá]|padre|dad|father)(?![\p{L}])/u, 'x:papà') || hit('per', /\b(nonn[oia]|grand(?:ma|pa|mother|father|parents)|abuel[oa]s?)\b/, 'x:nonni') ||
    hit('per', /\b(suocer[oia]|in-laws?|suegr[oa]s?)\b/, 'x:suoceri') || hit('per', /\b(zi[oa]|zii|uncle|aunt)\b/, 'x:zii') || hit('per', /\b(collega|colleghi|colleague|coworker)\b/, 'x:collega') ||
    hit('per', /\b(nipot[ei]|nipotin[oa]|niece|nephew|grandchild|grandson|granddaughter|sobrin[oa]|niet[oa])\b/, 'nipote') ||
    hit('per', /\b(moglie|fidanzata|ragazza|compagna|wife|girlfriend|esposa|novia)\b|per lei\b|for her\b|para ella\b/, 'lei') || hit('per', /\b(marito|fidanzato|ragazzo|compagno|husband|boyfriend|marido|novio)\b|per lui\b|for him\b/, 'lui') ||
    hit('per', /\b(partner|pareja)\b/, 'partner') || hit('per', /per noi|for us\b|para nosotros/, 'noi') || hit('per', /per la casa|for the (?:home|house)|para la casa/, 'casa') ||
    hit('per', /\b(bimb[oia]|bambin[oia]|figli[oa]?|kids?|child|children|toddler|hij[oa]s?)\b|niñ[oa]s?/, 'bimbi') || hit('per', /\b(amic[oaih]e?|friends?|amig[oa]s?)\b/, 'amici');
    if (s.eta == null && (mm = l.match(/(\d{1,2})\s*(?:anni|enne|years?|yo\b|años)/))) { var n = +mm[1]; s.eta = n <= 3 ? '0-3' : n <= 6 ? '4-6' : n <= 9 ? '7-9' : n <= 12 ? '10-12' : n <= 16 ? '13-16' : '17+'; m.eta = o.substr(mm.index, mm[0].length); }
    if (s.per === 'nipote' && s.eta) s.per = s.eta === '17+' ? 'x:nipote' : 'bimbi';
    hit('occ', /complean|birthday|cumpleañ/, 'compleanno') || hit('occ', /anniversari|anniversary|aniversario/, 'anniversario') || hit('occ', /natal|christmas|xmas|navidad/, 'natale');
  } else {
    hit('who', /in due|coppia|fidanzat|mia ragazza|mio ragazzo|moglie|marito|partner|romantic|anniversari|san valentino|\bdate\b|couple|girlfriend|boyfriend|wife|husband|pareja|novi[ao]|esposa|marido/, 'coppia') ||
    hit('who', /bimb|bambin|figli|\bkids?\b|children|toddler|niñ|hij[oa]s/, 'bimbi') || hit('who', /amic|friends|amig[oa]s/, 'amici') ||
    hit('who', /famiglia|genitori|nonni|family|parents|familia|padres|abuel/, 'famiglia') || hit('who', /da sol[oa]|per me\b|alone|by myself|solo yo/, 'solo');
    hit('io', /al chiuso|dentro|indoor|inside|se piove|piove|pioggia|rain|cubierto|interior|llueve/, 'chiuso') || hit('io', /all.?aperto|fuori|outdoor|outside|giardino|terrazz|al aire libre|aire libre|terraza|picnic/, 'aperto');
    hit('meal', /colazion|breakfast|desayun/, 'colazione') || hit('meal', /brunch/, 'brunch') || hit('meal', /pranz|lunch|almuerz/, 'pranzo') || hit('meal', /aperitiv|\bdrinks?\b|cocktail|\bcopas?\b/, 'aperitivo') || hit('meal', /\bcena\b|dinner|cenar/, 'cena');
    // quando: il giorno preciso vince su «weekend»; «sabato o domenica» insieme = weekend
    if (s.when == null) {
      var days = TALK_DOW.filter(function (d) { return d[0].test(l); });
      if (days.length === 1) { var dx = l.match(days[0][0]); s.when = 'data'; s.date = talkDay(days[0][1]); m.when = o.substr(dx.index, dx[0].length).trim(); }
      else if (days.length > 1 && days.every(function (d) { return d[1] === 0 || d[1] === 6; })) { s.when = 'weekend'; }
      else hit('when', /stasera|questa sera|tonight|esta noche/, 'sera') || hit('when', /\boggi\b|today|\bhoy\b/, 'oggi') || hit('when', /domani|tomorrow|mañana/, 'domani') || hit('when', /weekend|fine settimana|fin de semana/, 'weekend');
    }
  }
  // budget (tetto massimo), con la valuta scritta; senza valuta scritta vale quella della regione
  if (s.bud == null) {
    var cc = function (x) { x = String(x || '').toLowerCase(); return /£|sterlin|pound|libra/.test(x) ? '£' : /€|euro/.test(x) ? '€' : /\$|dollar|d[oó]lar/.test(x) ? '$' : ''; };
    var pp = /a persona|a testa|ciascuno|\beach\b|per person|\bpp\b|por persona|cada uno/.test(l), CUR = '(£|€|\\$|euro|sterline?|pounds?|dollari?|dollars?|libras?|d[oó]lares)';
    if ((mm = l.match(new RegExp('(?:sotto (?:i |le )?|meno di |max(?:imo)? |entro (?:i )?|fino a |under |below |up to |less than |menos de |hasta |m[aá]ximo )' + CUR + '?\\s*(\\d{1,4})(?:[.,]\\d{1,2})?\\s*' + CUR + '?'))) || (mm = l.match(new RegExp(CUR + '\\s*(\\d{1,4})|(\\d{1,4})(?:[.,]\\d{1,2})?\\s*' + CUR)))) {
      var num = [mm[1], mm[2], mm[3]].filter(function (x) { return x && /^\d+$/.test(x); })[0]; var c0 = cc(mm[0]);
      s.bud = { n: +num, c: c0 || cur, cw: !!c0, pp: pp, tot: !pp && /in totale|in tutto|\btotal\b|en total|in all\b/.test(l) }; m.bud = o.substr(mm.index, mm[0].length).trim();
    } else hit('bud', /\bgratis\b|\bfree\b|gratuit/, { n: 0, c: cur, pp: true }) || hit('bud', /economic|low cost|risparmi|\bcheap\b|affordable|barat|económic/, { w: 1 }) || hit('bud', /elegant|lusso|stellat|fancy|posh|luxury|fine dining|lujo/, { w: 3 }) || hit('bud', /via di mezzo|normale|\bmedio\b|mid.?range|moderate|intermedio/, { w: 2 });
  }
  // 📍 città e zona si leggono SEPARATAMENTE, in qualunque ordine (v322d): «a Manchester, vicino a Soho» = città + zona.
  // Un nome che non è né una città né un quartiere noto NON diventa una zona: è un luogo incerto (place) e Tity chiede.
  // «vicino a casa / a me» non è un posto che conosciamo: si segna (home) e Tity chiede la zona o «Vicino a me».
  var cityRe = new RegExp('(?:^|[^\\p{L}])((?:a|in|at|en|di|de|da)\\s+)?(' + Object.keys(TALK_CITIES).join('|') + ')(?![\\p{L}])', 'iu');
  if (s.city == null && (mm = o.match(cityRe))) { s.city = TALK_CITIES[mm[2].toLowerCase()]; m.city = (mm[1] || '') + mm[2]; }
  var isCity = function (x) { return !!TALK_CITIES[String(x).toLowerCase()]; }, isArea = function (x) { return TALK_AREAS.indexOf(String(x).toLowerCase()) >= 0; };
  var ART = /^(il|lo|la|l'|l’|i|gli|le|al|allo|alla|ai|agli|alle|del|della|un|una|uno|the|a|an|el|los|las|del)$/i;
  var takeArea = function (A, raw) { if (!A || s.area != null || s.place != null || s.home != null) return; if (isCity(A)) return;
    if (TALK_HOME.test(A)) { s.home = 1; m.home = raw; return; }
    if (ART.test(A.split(/\s+/)[0]) || /^(Natale|Christmas|Navidad|San|Valentino)$/i.test(A)) return;
    if (isArea(A)) { s.area = clean(talkTitle(A.toLowerCase()), 30); m.area = raw; } else { s.place = clean(talkTitle(A.toLowerCase()), 30); m.place = raw; } };
  var STOP = /\s+(?:con|per|e|ed|stasera|oggi|domani|sabato|domenica|sotto|with|for|and|tonight|today|under|y|para|esta|a|in|at|en)(?![\p{L}])/iu;
  var ax = o.match(/(?:^|\s)((?:vicino a|vicino|in zona|zona|dalle parti di|near|around|close to|cerca de|por la zona de)\s+)((?:[\p{L}'’-]+)(?:\s+[\p{L}'’-]+){0,2})/iu);
  if (ax) { var A1 = ax[2].split(STOP)[0].replace(/[,.;]+$/, '').trim(); takeArea(A1, (ax[1] + A1).trim()); }
  var wx = /(?:^|\s)((?:a|in|at|en|por)\s+)((?:[A-ZÀ-Ý][\p{L}'’-]+)(?:\s+[A-ZÀ-Ý][\p{L}'’-]+){0,2})/gu, w2;
  while ((w2 = wx.exec(o))) { var A2 = w2[2].trim(); if (!isCity(A2)) { takeArea(A2, (w2[1] + A2).trim()); break; } }
  talkCucParse(o, s, m); // v352
  if (s.area == null && s.place == null && s.home == null) { var lo = ' ' + l.replace(/[^\p{L}'’ ]/gu, ' ') + ' '; TALK_AREAS.some(function (z) { if (lo.indexOf(' ' + z + ' ') >= 0) { s.area = clean(talkTitle(z), 30); m.area = o.substr(l.indexOf(z), z.length); return true; } }); }
  return s;
}
// 🍝 v352 · cucine, diete e desideri riconosciuti davvero (italiano, inglese, spagnolo): diventano pillole in «Ho capito» e vanno nella ricerca
var TALK_CUC = [ // le diete prima: «vegan brunch» è vegano prima che brunch
  ['vegano', /\b(vegan[oaie]?|vegan|vegano)\b/i], ['vegetariano', /\b(vegetarian[oaie]?|vegetarian|veggie)\b/i], ['halal', /\bhal[aā]l\b/i], ['kosher', /\b(kosher|kasher)\b/i], ['senzaglutine', /(senza glutine|gluten[- ]free|sin gluten|celiac)/i],
  ['italiano', /\b(ital(?:ian[oa]?|ian|iano|iana|ianos?)|trattoria|osteria|pasta)\b/i], ['pizza', /\bpizz(?:a|e|eria|erie|as)\b/i], ['giapponese', /\b(giappones[ei]|japanese|japon[eé]s[a]?|ramen)\b/i], ['sushi', /\bsushi\b/i], ['indiano', /\b(indian[oaie]?|indian|india|hind[uú]|curry)\b/i], ['cinese', /\b(cines[ei]|chinese|chin[oa]|dim sum)\b/i], ['thai', /\b(thai|thailandes[ei]|tailand[eé]s[a]?)\b/i], ['coreano', /\b(corean[oaie]|korean|coreano|bbq coreano)\b/i], ['messicano', /\b(messican[oaie]|mexican[oa]?|tacos?)\b/i], ['libanese', /\b(libanes[ei]|lebanese|liban[eé]s[a]?|mediorientale|middle eastern)\b/i], ['greco', /\b(grec[oaie]|greek|griego|griega)\b/i], ['spagnolo', /\b(spagnol[oaie]|spanish|espa[nñ]ol[a]?|tapas)\b/i], ['francese', /\b(frances[ei]|french|franc[eé]s[a]?|bistrot)\b/i], ['turco', /\b(turc[oaie]|turkish|kebab)\b/i], ['burger', /\b(burgers?|hamburger)\b/i], ['brunch', /\bbrunch\b/i], ['pesce', /\b(pesce|seafood|fish|pescado|marisco)\b/i], ['carne', /\b(steak|bistecca|carne|grill|bbq|barbecue)\b/i]];
var TALK_MOOD = [['vista', /(con vista|vista sulla|with a view|rooftop|terrazza|con vistas|panoramic)/i], ['romantico', /\b(romantic[oaie]?|romantic|romántic[oa])\b/i], ['tranquillo', /\b(tranquill[oaie]|quiet|calm[oa]?|tranquil[oa]?)\b/i]];
// per trovarli anche tra le proposte di Oggi (tipo e nome del posto scritti da Gemini)
var TALK_CUC_RX = { italiano: /ital|pizz|trattoria|osteria|pasta/i, pizza: /pizz/i, giapponese: /giappon|japan|ramen|sushi/i, sushi: /sushi|giappon/i, indiano: /indian|curry/i, cinese: /cines|chinese|dim sum/i, thai: /thai|tailand/i, coreano: /corean|korean/i, messicano: /messican|mexican|taco/i, libanese: /libanes|lebanes|medio/i, greco: /grec|greek/i, spagnolo: /spagnol|spanish|tapas/i, francese: /frances|french|bistrot/i, turco: /turc|turkish|kebab/i, burger: /burger/i, brunch: /brunch/i, pesce: /pesce|fish|seafood|fish and chips/i, carne: /bbq|barbecue|steak|bistecc|carne|grill/i, vegano: /vegan/i, vegetariano: /vegetar|vegan/i, halal: /halal/i, kosher: /kosher/i, senzaglutine: /glutine|gluten/i };
function talkCucParse(o, s, m) {
  if (s.cuc == null) TALK_CUC.some(function (x) { var r = o.match(x[1]); if (r) { s.cuc = x[0]; m.cuc = r[0]; return true; } });
  if (s.mood == null) TALK_MOOD.some(function (x) { var r = o.match(x[1]); if (r) { s.mood = x[0]; m.mood = r[0]; return true; } });
}
// se una cucina torna spesso, Tito la ricorda (solo sul telefono) e la propone già pronta, togliibile con un tocco
function talkCucCount(k) { if (!k) return; var c = get('cucn', {}) || {}; c[k] = (+c[k] || 0) + 1; put('cucn', c); put('ogcuc', { k: k, t: Date.now() }); }
function talkCucFav() { var c = get('cucn', {}) || {}, b = '', n = 1; Object.keys(c).forEach(function (k) { if (+c[k] > n) { n = +c[k]; b = k; } }); return b; }
// --- le domande: una alla volta, la più importante che manca (null = si cerca) ---
function talkQ(f, by, q, o, extra) { var n = { f: f, by: by, q: q, o: o }; if (extra) Object.keys(extra).forEach(function (k) { n[k] = extra[k]; }); return n; }
function talkQWho() { return talkQ('who', 'tito', LXT('Con chi ci andate?'), [['💞 ' + LXT('In due'), { who: 'coppia' }], ['🧒 ' + LXT('Con i bimbi'), { who: 'bimbi' }], ['🍻 ' + LXT('Con gli amici'), { who: 'amici' }], ['👨‍👩‍👧 ' + LXT('In famiglia'), { who: 'famiglia' }]]); }
function talkQMeal() { return talkQ('meal', 'tity', LXT('Pranzo o cena?'), [['☕ ' + LXT('Colazione'), { meal: 'colazione' }], ['🍝 ' + LXT('Pranzo'), { meal: 'pranzo' }], ['🍹 ' + LXT('Aperitivo'), { meal: 'aperitivo' }], ['🍷 ' + LXT('Cena'), { meal: 'cena' }]]); }
function talkQBud(k) {
  if (k === 'regalo') return talkQ('bud', 'tity', LXT('Quanto vuoi spendere?'), [[LXT('Sotto £25'), { bud: { t: 'low' } }], ['£25–75', { bud: { t: 'mid' } }], ['£75–250', { bud: { t: 'high' } }], [LXT('Qualsiasi'), { bud: { t: 'any' } }]], { input: LXT('Oppure scrivi la cifra, es. 40 €') });
  var c = talkCur(); return talkQ('bud', 'tity', LXT('Che budget avete in mente?'), [[c + ' ' + LXT('economico'), { bud: { w: 1 } }], [c + c + ' ' + LXT('normale'), { bud: { w: 2 } }], [c + c + c + ' ' + LXT('speciale'), { bud: { w: 3 } }]], { input: LXT('Oppure scrivi la cifra, es. 40 €') });
}
function talkQPer() { return talkQ('per', 'tito', LXT('Per chi è il regalo?'), [['💁‍♀️ ' + LXT('Per lei'), { per: 'lei' }], ['🙋‍♂️ ' + LXT('Per lui'), { per: 'lui' }], ['💑 ' + LXT('Per noi due'), { per: 'noi' }], ['🧸 ' + LXT('Per i bimbi'), { per: 'bimbi' }], ['🤝 ' + LXT('Per un amico'), { per: 'amici' }], ['🏡 ' + LXT('Per la casa'), { per: 'casa' }]], { input: LXT('Oppure scrivilo: la mamma, il nonno…') }); }
function talkQEta() { return talkQ('eta', 'tity', LXT('Quanti anni ha?'), [['0–3', { eta: '0-3' }], ['4–6', { eta: '4-6' }], ['7–9', { eta: '7-9' }], ['10–12', { eta: '10-12' }], ['13–16', { eta: '13-16' }], [LXT('Più grande'), { eta: '17+' }]]); }
function talkQOcc() { return talkQ('occ', 'tito', LXT('Per quale occasione?'), [['🎂 ' + LXT('Compleanno'), { occ: 'compleanno' }], ['💍 ' + LXT('Anniversario'), { occ: 'anniversario' }], ['🎄 ' + LXT('Natale'), { occ: 'natale' }], ['🎁 ' + LXT('Nessuna in particolare'), { occ: null }]]); }
function talkQWhen() { return talkQ('when', 'tity', LXT('Quando?'), [['📅 ' + LXT('Oggi'), { when: 'oggi' }], ['🌙 ' + LXT('Stasera'), { when: 'sera' }], ['📅 ' + LXT('Domani'), { when: 'domani' }], ['📅 ' + LXT('Weekend'), { when: 'weekend' }], [LXT('Non importa'), { when: null }]], { date: true }); }
function talkQArea() { return talkQ('area', 'tity', LXT('In che zona?'), [[LXT('Togli la zona'), { area: null }]], { input: LXT('Scrivi la zona, es. Camden'), val: TALK.s.area || '' }); }
function talkQIo() { return talkQ('io', 'tity', LXT('Al chiuso o all’aperto?'), [['🏠 ' + LXT('Al chiuso'), { io: 'chiuso' }], ['🌳 ' + LXT('All’aperto'), { io: 'aperto' }], [LXT('Va bene tutto'), { io: null }]]); }
function talkCityName() { var c = cityGet() || 'Londra'; return TALK_CITIES[String(c).toLowerCase()] || c; }
function talkQPlace(x) { var cn = talkCityName(); return talkQ('place', 'tity', '«' + x + '» ' + LXT('è una zona di') + ' ' + cn + ' ' + LXT('o un’altra città?'), [['📍 ' + LXT('Una zona di') + ' ' + cn, { area: x, place: null }], ['🏙️ ' + LXT('Un’altra città'), { city: x, place: null }]]); }
function talkZones() { return isLon(cityGet() || 'Londra') ? [['Central London', 'Centro'], ['North London', 'Nord'], ['South London', 'Sud'], ['East London', 'Est'], ['West London', 'Ovest']] : [['centre', 'Centro'], ['around', 'Dintorni']]; }
function talkQHome() { return talkQ('home', 'tity', LXT('In che zona? Non so dove sia casa vostra.'), [['📍 ' + LXT('Vicino a me'), { __near: 1 }]].concat(talkZones().map(function (z) { return [LXT(z[1]), { area: z[0], home: null, near: null }]; })), { input: LXT('Scrivi la zona, es. Camden') }); }
function talkNext(k, s, asked) {
  if (asked >= 2) return null;
  if (k === 'cibo') { if (!s.bud && !s.meal) { var c = talkCur(); return talkQ('mb', 'tity', LXT('Pranzo o cena? E che budget?'), [[LXT('Pranzo veloce') + ' ' + c, { meal: 'pranzo', bud: { w: 1 } }], [LXT('Pranzo con calma') + ' ' + c + c, { meal: 'pranzo', bud: { w: 2 } }], [LXT('Cena') + ' ' + c + c, { meal: 'cena', bud: { w: 2 } }], [LXT('Cena speciale') + ' ' + c + c + c, { meal: 'cena', bud: { w: 3 } }]], { input: LXT('Oppure dimmelo a parole…') }); }
    if (!s.bud) return talkQBud(k); if (!s.meal) return talkQMeal(); return null; } // risposta a metà («40 £»): si chiede solo il pezzo che manca
  if (k === 'fare' || k === 'viaggio') {
    if (!s.who) return talkQWho();
    if (k === 'fare' && s.when && s.place) return talkQPlace(s.place);
    if (k === 'fare' && s.when && s.home) return talkQHome();
    var b = s.bud; // budget per Oggi senza «a persona» né «in totale»: Tity chiede (solo se si andrebbe davvero su Oggi)
    if (k === 'fare' && s.when && b && b.n > 0 && b.c === '£' && !b.pp && !b.tot) { var amt = b.c + b.n; return talkQ('pp', 'tity', LXT('Intendi') + ' ' + LXT('sotto') + ' ' + amt + ' ' + LXT('a persona o in totale?'), [['👤 ' + LXT('A persona'), { bud: { n: b.n, c: b.c, cw: b.cw, pp: true } }], ['👥 ' + LXT('In totale'), { bud: { n: b.n, c: b.c, cw: b.cw, tot: true } }]]); }
    return null;
  }
  if (k === 'regalo') { if (!s.per) return talkQPer(); if (s.per === 'partner') return talkQ('per', 'tito', LXT('Per lei o per lui?'), [['💁‍♀️ ' + LXT('Per lei'), { per: 'lei' }], ['🙋‍♂️ ' + LXT('Per lui'), { per: 'lui' }]]);
    if ((s.per === 'bimbi' || s.per === 'nipote') && !s.eta) return talkQEta(); if (!s.bud) return talkQBud(k); return null; }
  if (k === 'compra') return s.bud ? null : talkQBud(k);
  return null;
}
// --- etichette (si vedono e si toccano per correggere) ---
var TALK_LB = { cuc: { italiano: '🍝 Italiano', pizza: '🍕 Pizza', giapponese: '🍱 Giapponese', sushi: '🍣 Sushi', indiano: '🍛 Indiano', cinese: '🥡 Cinese', thai: '🍜 Thailandese', coreano: '🥢 Coreano', messicano: '🌮 Messicano', libanese: '🧆 Libanese', greco: '🥙 Greco', spagnolo: '🥘 Spagnolo', francese: '🥐 Francese', turco: '🥙 Turco', burger: '🍔 Burger', brunch: '🥞 Brunch', pesce: '🐟 Pesce', carne: '🥩 Carne', vegano: '🌱 Vegano', vegetariano: '🥗 Vegetariano', halal: '🍽️ Halal', kosher: '🍽️ Kosher', senzaglutine: '🌾 Senza glutine' }, mood: { vista: '🌆 Con vista', romantico: '🕯️ Romantico', tranquillo: '🤫 Tranquillo' }, who: { coppia: '💞 In due', bimbi: '🧒 Con i bimbi', amici: '🍻 Con gli amici', famiglia: '👨‍👩‍👧 In famiglia', solo: '🙋 Da solo' }, per: { lei: '💁‍♀️ Per lei', lui: '🙋‍♂️ Per lui', noi: '💑 Per noi due', bimbi: '🧸 Per i bimbi', amici: '🤝 Per un amico', casa: '🏡 Per la casa', partner: '🎁 Per il partner', nipote: '🎁 Per un nipote' }, occ: { compleanno: '🎂 Compleanno', anniversario: '💍 Anniversario', natale: '🎄 Natale' }, io: { chiuso: '🏠 Al chiuso', aperto: '🌳 All’aperto' }, meal: { colazione: '☕ Colazione', brunch: '🥞 Brunch', pranzo: '🍝 Pranzo', aperitivo: '🍹 Aperitivo', cena: '🍷 Cena' }, when: { sera: '🌙 Stasera', oggi: '📅 Oggi', domani: '📅 Domani', weekend: '📅 Weekend' } };
function talkBudL(b) { if (!b) return ''; if (b.t) return '💷 ' + LXT(TALK_TIERL[TALK.k === 'regalo' ? 'regali' : 'oggi'][b.t] || b.t); if (b.w) return '💷 ' + new Array(b.w + 1).join(talkCur()); if (b.n === 0) return '💷 ' + LXT('Gratis'); return '💷 ' + LXT('fino a') + ' ' + b.c + b.n + (b.pp ? ' ' + LXT('a persona') : b.tot ? ' ' + LXT('in totale') : ''); }
function talkLabel(f, v) {
  var s = TALK.s;
  if (f === 'bud') return talkBudL(v); if (f === 'area') return '📍 ' + (TALK_ZONE[v] ? LXT(TALK_ZONE[v]) : v) + (s.near ? ' (' + LXT('vicino a me') + ')' : ''); if (f === 'place') return '📍 ' + v + ' ?'; if (f === 'home') return '🏠 ' + LXT('vicino a casa'); if (f === 'city') return '🏙️ ' + v; if (f === 'eta') return '🎂 ' + (v === '17+' ? LXT('più di 16 anni') : v + ' ' + LXT('anni'));
  if (f === 'when' && v === 'data') return '📅 ' + (typeof fmtDay === 'function' ? fmtDay(s.date) : s.date);
  if (typeof v === 'string' && v.indexOf('x:') === 0) return (f === 'per' ? '🎁 ' + LXT('Per') + ' ' : '✏️ ') + v.slice(2);
  var t = TALK_LB[f] && TALK_LB[f][v]; return t ? LXT(t) : '✏️ ' + v;
}
var TALK_ZONE = { 'Central London': 'Centro', 'North London': 'Nord', 'South London': 'Sud', 'East London': 'Est', 'West London': 'Ovest', centre: 'Centro', around: 'Dintorni' };
var TALK_ORDER = ['who', 'per', 'eta', 'occ', 'meal', 'cuc', 'mood', 'bud', 'io', 'area', 'place', 'home', 'city', 'when'];
// --- lo smistatore: quale motore, con quali parametri, e cosa non potrebbe applicare ---
function talkRoute(k, s) {
  var miss = [], nope = function (f) { if (s[f] != null) miss.push(f); };
  if (k === 'regalo') {
    var PER = { lei: 1, lui: 1, noi: 1, bimbi: 1, amici: 1, casa: 1 };
    if (!PER[s.per]) miss.push('per');
    if (s.per === 'bimbi' && !/^(0-3|4-6|7-9|10-12|13-16)$/.test(s.eta || '')) miss.push('eta');
    if (s.per !== 'bimbi' && s.eta) miss.push('eta'); // un'età per un adulto: Regali non la usa
    ['who', 'io', 'meal', 'area', 'place', 'home', 'city', 'when'].forEach(nope);
    var bt = talkTier('regali', s.bud); if (bt.why) miss.push('bud');
    if (miss.length) return { eng: 'cerca', from: 'regali', miss: miss, why: bt.why, min: bt.min };
    return { eng: 'regali', p: { per: s.per, eta: s.per === 'bimbi' ? s.eta : undefined, occ: s.occ || 'pensiero', bud: bt.t }, def: { occ: !s.occ, bud: !!bt.def } };
  }
  if (k === 'fare' && s.when) {
    if (!/^(coppia|bimbi|amici)$/.test(s.who || '')) miss.push('who'); // «in famiglia» o «da solo»: Oggi non li ha (e non lo trasformo in «bimbi»)
    ['io', 'meal', 'place', 'home', 'cuc', 'mood'].forEach(nope); // v352: cucina e desideri li applica la ricerca generale // luogo incerto o «vicino a casa» senza risposta: Oggi non indovina
    if (s.city && !talkSameCity(s.city, cityGet() || 'Londra')) miss.push('city'); // Oggi cerca solo nella città scelta nell'app
    var ot = talkTier('oggi', s.bud); if (ot.why) miss.push('bud');
    if (miss.length) return { eng: 'cerca', from: 'oggi', miss: miss, why: ot.why, min: ot.min };
    var lon = isLon(cityGet() || 'Londra');
    return { eng: 'oggi', p: { who: s.who, when: s.when, date: s.when === 'data' ? s.date : '', bud: ot.t, where: s.area || (lon ? 'Central London' : 'centre'), wl: s.near && s.area ? s.area : '' }, def: { where: !s.area, bud: !!ot.def } };
  }
  return { eng: 'cerca' };
}
// «ans» per Cerca: solo quello che NON è già scritto nella frase (le risposte e le correzioni), max 40 caratteri
function talkWord(f, v, s) {
  var W = { coppia: 'in coppia', bimbi: f === 'per' ? 'per bambini' : 'con bambini', amici: f === 'per' ? 'per un amico' : 'con amici', famiglia: 'in famiglia', solo: 'da solo', lei: 'per lei', lui: 'per lui', noi: 'per noi due', casa: 'per la casa', chiuso: 'al chiuso', aperto: 'all aperto', sera: 'stasera', compleanno: 'compleanno', anniversario: 'anniversario', natale: 'natale' };
  if (f === 'area' && TALK_ZONE[v]) return v; if (f === 'place') return v; if (f === 'home') return LXT('vicino a casa');
  if (f === 'bud') return v.t ? (v.t === 'any' ? '' : LXT(TALK_TIERL[TALK.k === 'regalo' ? 'regali' : 'oggi'][v.t])) : v.w ? new Array(v.w + 1).join(talkCur()) : v.n === 0 ? LXT('gratis') : LXT('max') + ' ' + v.n + v.c + (v.pp ? ' ' + LXT('a persona') : v.tot ? ' ' + LXT('in totale') : '');
  if ((f === 'cuc' || f === 'mood') && TALK_LB[f][v]) return LXT(TALK_LB[f][v]).replace(/^\S+\s+/, '').toLowerCase(); // v352
  if (f === 'eta') return v === '17+' ? LXT('adulto') : v + ' ' + LXT('anni');
  if (f === 'when' && v === 'data') return s.date;
  if (typeof v === 'string' && v.indexOf('x:') === 0) return (f === 'per' ? LXT('per') + ' ' : '') + v.slice(2);
  return W[v] != null ? LXT(W[v]) : LXT(v);
}
function talkAns(s, only) {
  var P = [], dropped = [];
  TALK_ORDER.forEach(function (f) { var v = s[f]; if (v == null || (only && !only[f])) return; var t = String(talkWord(f, v, s)).replace(/[^\p{L}\p{N} '’&.£€$+-]/gu, ' ').replace(/\s+/g, ' ').trim(); if (t) P.push({ f: f, t: t }); });
  var out = []; P.forEach(function (x) { var j = out.map(function (y) { return y.t; }).concat([x.t]).join(', '); if (j.length <= 40) out.push(x); else dropped.push(x); });
  return { a: out.map(function (y) { return y.t; }).join(', '), dropped: dropped };
}
// la frase per Cerca: quella scritta, senza i pezzi che la persona ha corretto
function talkQText() { var q = TALK.q; TALK.drop.forEach(function (d) { if (d) q = q.split(d).join(' '); }); return clean(q.replace(/\s+([,.;])/g, '$1').replace(/([,.;])\s*[,.;]+/g, '$1').replace(/\s+/g, ' ').replace(/^[,.;\s]+|[,.;\s]+$/g, ''), 100); }
// --- il flusso ---
function talkGo(v, loc) {
  var k = talkKind(v), s = {}, m = {}; talkParse(v, s, m, k);
  if (!k && (s.when || s.who || s.io || s.area)) k = 'fare'; // «Sabato a Londra», «stasera con i bimbi»: è cosa fare
  var src = {}; Object.keys(s).forEach(function (f) { src[f] = 'text'; });
  if (s.cuc) talkCucCount(s.cuc); else if (k === 'cibo') { var fv = talkCucFav(); if (fv) { s.cuc = fv; src.cuc = 'ans'; } } // v352: la cucina che chiedi spesso arriva già pronta (pillola togliibile)
  TALK = { q: v, loc: loc || k === 'cibo' || k === 'fare', s: s, m: m, src: src, drop: [], asked: 0, k: k, via: '' };
  if (!k) { talkHide(); inspLoad(v, loc); return; } // non si capisce il tipo: come prima (il server, se serve, fa lui la sua domanda)
  track('parla-' + k); talkStep();
}
function talkStep() { var n = talkNext(TALK.k, TALK.s, TALK.asked); if (!n) { talkRun(); return; } var L = $('inspL'); if (L) L.textContent = ''; talkDraw(n); }
function talkHide() { var X = $('xTalk'); if (X) { X.textContent = ''; X.hidden = true; } }
// applica una risposta: cambia solo quei dati, segna da dove vengono, e se correggono la frase originale ne toglie il pezzo
function talkSet(patch) {
  var S = TALK.s;
  if ('place' in patch && patch.place == null && S.place) { // il luogo incerto diventa zona o città: è lo stesso pezzo di frase, non si toglie
    var nf = patch.area === S.place ? 'area' : patch.city === S.place ? 'city' : null;
    if (nf) { S[nf] = patch[nf]; TALK.src[nf] = TALK.src.place; if (TALK.m.place) TALK.m[nf] = TALK.m.place; delete S.place; delete TALK.src.place; delete TALK.m.place; patch = Object.assign({}, patch); delete patch[nf]; delete patch.place; }
  }
  Object.keys(patch).forEach(function (f) {
    if (f === 'date') return;
    if (TALK.src[f] === 'text' && TALK.m[f]) { TALK.drop.push(TALK.m[f]); delete TALK.m[f]; }
    if (patch[f] == null) { delete S[f]; delete TALK.src[f]; } else { S[f] = patch[f]; TALK.src[f] = 'ans'; }
  });
  if (patch.when === 'data' && patch.date) S.date = patch.date; else if ('when' in patch) delete S.date;
  if (S.per === 'nipote' && S.eta) S.per = S.eta === '17+' ? 'x:nipote' : 'bimbi';
}
// la domanda: chi la fa (Tito o Tity), le risposte da toccare, oppure scritta a parole; «Salta» cerca subito
function talkDraw(n) {
  var X = $('xTalk'); if (!X) { talkRun(); return; } X.textContent = ''; X.hidden = false;
  var c = el('div', 'ogf askc talkq' + (n.by === 'tity' ? ' bytity' : '')), h = el('h3', 'askh');
  h.appendChild(n.by === 'tity' ? titySvg('tymini') : titoSvg('tmini hop')); h.appendChild(el('span', null, n.q)); c.appendChild(h);
  talkSummary(c, n.f);
  var next = function () { TALK.asked++; talkStep(); };
  var w = el('div', 'xex'); n.o.forEach(function (o) { var b = el('button', 'chip', o[0]); b.type = 'button'; b.onclick = function () {
    if (o[1].__near) { // 📍 «Vicino a me»: la stessa localizzazione del modulo Oggi; se non si può, si richiede la zona (mai il Centro di nascosto)
      b.textContent = '📍 …'; b.disabled = true; ogNear(function (a) { if (!a) { track('parla-vicino-no'); n.warn = LXT('Non riesco a sapere dove sei: scegli una zona qui sotto o scrivila.'); talkDraw(n); return; } talkSet({ area: a, near: 1, home: null }); track('parla-vicino'); next(); }); return; }
    talkSet(o[1]); track('parla-risposta-' + n.f); next(); }; w.appendChild(b); }); if (n.warn) c.appendChild(el('p', 'talkwhy', '⚠️ ' + n.warn)); c.appendChild(w);
  if (n.date) { var di = document.createElement('input'); di.type = 'date'; di.className = 'ogd talkd'; var t0 = talkNow(); di.min = ogIso(t0); di.max = ogIso(new Date(t0.getTime() + 60 * 864e5)); di.setAttribute('aria-label', LXT('Scegli il giorno')); di.onchange = function () { if (!di.value) return; talkSet({ when: 'data', date: di.value }); track('parla-data'); next(); }; c.appendChild(di); }
  var r = el('div', 'afr'), i = el('input'); i.type = 'text'; i.maxLength = 40; i.id = 'talkT'; i.placeholder = n.input || LXT('Oppure dimmelo a parole…'); if (n.val) i.value = n.val; var b = el('button', 'btn sm', LXT('Ok')); b.type = 'button';
  var say = function () {
    var t = clean(i.value, 40); if (t.length < 2) { i.focus(); return; }
    var s2 = {}, m2 = {}; talkParse(t, s2, m2, TALK.k); var want = n.f === 'mb' ? ['meal', 'bud'] : [n.f], patch = {};
    Object.keys(s2).forEach(function (f) { patch[f] = s2[f]; });
    var nb = t.match(/^\s*(\d{1,4})(?:[.,]\d{1,2})?\s*$/); if ((n.f === 'bud' || n.f === 'mb') && !patch.bud && nb) patch.bud = { n: +nb[1], c: talkCur(), cw: false }; // solo la cifra
    // correggendo il budget senza scrivere la valuta, resta quella detta prima (non quella della lingua o della regione)
    var ob = TALK.s.bud; if (patch.bud && patch.bud.n != null && !patch.bud.cw && ob && ob.c) { patch.bud.c = ob.c; patch.bud.cw = ob.cw; if (!patch.bud.pp && !patch.bud.tot) { patch.bud.pp = !!ob.pp; patch.bud.tot = !!ob.tot; } }
    if (n.f === 'home') { var za = patch.area || patch.place || (patch.city ? null : clean(talkTitle(t.toLowerCase()), 30)); patch = patch.city ? { city: patch.city, home: null } : { area: za, home: null, near: null }; delete patch.place; want = ['area', 'city']; }
    if (n.f === 'area' && patch.area == null && patch.city == null) { patch.area = patch.place || clean(talkTitle(t.toLowerCase()), 30); delete patch.place; patch.near = null; }
    else if (n.f === 'city' && patch.city == null) patch.city = clean(talkTitle(t.toLowerCase()), 30);
    else if (!want.some(function (f) { return patch[f] != null; }) && /^(per|who|occ|meal|io)$/.test(n.f)) patch[n.f] = 'x:' + t;
    if (!want.some(function (f) { return patch[f] != null; }) && !(n.f === 'area' && patch.city)) {
      // v351: non risponde alla domanda ma è un desiderio («Italian», «con vista», «vegano»): lo aggiungo alla ricerca invece di dire «non ho capito»
      if (patch.cuc != null || patch.mood != null) { talkSet(patch); if (patch.cuc) talkCucCount(patch.cuc); track('parla-scritto-cucina'); TALK.asked = 9; talkRun(); return; } // v352: «Italian» capito davvero → pillola «🍝 Italiano»
      if (/\p{L}{2,}/u.test(t) && (TALK.q + ', ' + t).length <= 80) { TALK.q = clean(TALK.q + ', ' + t, 80); talkSet(patch); track('parla-scritto-extra'); TALK.asked = 9; talkRun(); return; } // non rifà la stessa domanda: cerca subito con il desiderio
      i.value = ''; i.placeholder = LXT('Non ho capito: tocca una risposta qui sopra'); return; }
    talkSet(patch); track('parla-scritto'); next();
  };
  b.onclick = say; i.onkeydown = function (e) { if (e.key === 'Enter') say(); }; r.appendChild(i); r.appendChild(b); c.appendChild(r);
  var sk = el('button', 'lnk', LXT('Salta, cerca subito')); sk.type = 'button'; sk.onclick = function () { TALK.asked = 9; track('parla-salta'); talkRun(); }; c.appendChild(sk);
  X.appendChild(qBubble(TALK.q, '')); X.appendChild(c); try { xStep(1); } catch (e) {}
  talkVedi(X, c);
}
// v392 · la domanda deve vedersi subito: prima compariva sotto lo schermo e sembrava che la ricerca non fosse partita
function talkVedi(X, c) {
  setTimeout(function () {
    if (!c.isConnected || curPane() !== 'xpl') return;
    var P = $('xpl'), a = P.getBoundingClientRect(), r = c.getBoundingClientRect(), nav = $('tabs'), sotto = nav ? Math.min(a.bottom, nav.getBoundingClientRect().top) : a.bottom;
    if (r.top >= a.top && r.bottom <= sotto) return; // si vede già tutta: la pagina non si muove
    X.scrollIntoView({ behavior: RMO ? 'auto' : 'smooth', block: 'start' });
  }, 60);
}
// «Ho capito»: una chip per dato; toccandola si cambia solo quello
function talkSummary(box, skip) {
  var s = TALK.s, F = TALK_ORDER.filter(function (f) { return s[f] != null && f !== skip && !(skip === 'mb' && (f === 'meal' || f === 'bud')); }); if (!F.length) return null;
  var w = el('div', 'talks'); w.appendChild(el('span', 'talkh', LXT('Ho capito:')));
  F.forEach(function (f) { var lb = talkLabel(f, s[f]), b = el('button', 'chip on', lb); b.type = 'button'; b.dataset.f = f; b.setAttribute('aria-label', LXT('Cambia') + ': ' + lb); b.onclick = function () { talkFix(f); }; w.appendChild(b); });
  box.appendChild(w); return w;
}
// correggere: la domanda di quel dato (con il valore attuale), le altre risposte restano
function talkFix(f) {
  track('parla-correggi'); var k = TALK.k;
  var n = f === 'who' ? talkQWho() : f === 'per' ? talkQPer() : f === 'eta' ? talkQEta() : f === 'occ' ? talkQOcc() : f === 'bud' ? talkQBud(k) : f === 'meal' ? talkQMeal() : f === 'io' ? talkQIo() : f === 'when' ? talkQWhen() : f === 'area' ? talkQArea()
    : f === 'city' ? talkQ('city', 'tity', LXT('In che città?'), [[LXT('Togli la città'), { city: null }]], { input: LXT('Scrivi la città'), val: TALK.s.city }) : null;
  if (!n) { talkRun(); return; }
  TALK.asked = 1; var L = $('inspL'); if (L) L.textContent = ''; talkDraw(n);
}
// si cerca: il motore giusto con i suoi parametri veri; si mostra quale motore e quali filtri sono stati applicati
function talkPaint(R, pending) {
  var s = TALK.s, X = $('xTalk'), lab = function (f) { return talkLabel(f, s[f]); };
  if (X) {
    X.textContent = ''; var c = el('div', 'talkok'), hd = talkSummary(c, '');
    if (hd) { var e = el('button', 'lnk talke', '✏️ ' + LXT('Cambia')); e.type = 'button'; e.onclick = function () { var f = TALK_ORDER.filter(function (x) { return TALK.s[x] != null; })[0]; if (f) talkFix(f); }; hd.appendChild(e); }
    var eng = el('div', 'talkeng'), A = [];
    if (R.eng === 'regali') {
      A = ['per', 'eta'].filter(function (f) { return s[f] != null && !(f === 'eta' && R.p.per !== 'bimbi'); }).map(lab);
      A.push(s.occ ? lab('occ') : '🎁 ' + LXT('nessuna occasione (scelta predefinita)'));
      A.push('💷 ' + LXT(TALK_TIERL.regali[R.p.bud]) + (R.def.bud ? ' ' + LXT('(nessun budget indicato)') : s.bud && s.bud.n != null ? ' (' + LXT('hai detto') + ' ' + s.bud.c + s.bud.n + ')' : ''));
      eng.appendChild(el('b', null, '🎁 ' + LXT('Ricerca: Regali')));
    } else if (R.eng === 'oggi') {
      A = ['who', 'when'].map(lab); A.push('📍 ' + (R.def.where ? LXT('Centro (scelta predefinita di Oggi)') : TALK_ZONE[R.p.where] ? LXT(TALK_ZONE[R.p.where]) : R.p.where)); A.push('💷 ' + LXT(TALK_TIERL.oggi[R.p.bud]) + (R.def.bud ? ' ' + LXT('(nessun budget indicato)') : ''));
      eng.appendChild(el('b', null, '🗓️ ' + LXT('Ricerca: Oggi · idee vere, con sito e orari quando li trova')));
    } else {
      A = TALK_ORDER.filter(function (f) { return s[f] != null; }).map(lab);
      eng.appendChild(el('b', null, '🔍 ' + LXT('Ricerca: generale (video)')));
    }
    if (A.length) eng.appendChild(el('span', null, (R.eng === 'cerca' ? LXT('Indicazioni passate alla ricerca:') : LXT('Filtri applicati:')) + ' ' + A.join(' · ')));
    if (R.from) { // perché non si è usato il motore specifico (decisione A: meglio Cerca con tutto che un motore che ne perde un pezzo)
      var nm = R.from === 'oggi' ? LXT('Oggi') : LXT('Regali'), why = R.miss.map(function (f) { if (f === 'bud') return R.why === 'cur' ? LXT('un budget in') + ' ' + s.bud.c + ' (' + LXT('lavora con fasce in sterline: per non superare il tuo budget non lo converto') + ')' : R.why === 'tot' ? LXT('un budget in totale (lavora solo a persona)') : R.why === 'pp' ? LXT('un budget senza «a persona» o «in totale»') : R.why === 'min' ? LXT('un budget sotto') + ' ' + R.min : lab('bud'); if (f === 'place') return '«' + s.place + '» (' + LXT('non so se è una zona o un’altra città') + ')'; if (f === 'home') return LXT('«vicino a casa» (non so dove sia)'); if (f === 'who' && !s.who) return LXT('«con chi» non indicato'); if (f === 'eta' && s.per === 'bimbi' && !s.eta) return LXT('l’età non indicata'); return lab(f); });
      eng.appendChild(el('p', 'talkwhy', '💡 ' + LXT('Ho usato la ricerca generale perché') + ' ' + nm + ' ' + LXT('non può applicare:') + ' ' + why.join(', ') + '. ' + LXT('Così non perdo niente di quello che mi hai detto.')));
    }
    c.appendChild(eng);
    c.appendChild(el('p', 'talkn', '✨ ' + LXT(R.eng === 'regali' ? 'Idee regalo scelte dall’AI: prezzi indicativi, controlla sul negozio prima di comprare.' : 'Le idee le scelgono Tito e Tity dai video veri. Prezzi, orari e indirizzi controllali su «Mappa e prezzi».')));
    if (pending) c.insertBefore(el('p', 'talkwhy talkpend', '✏️ ' + LXT('Hai cambiato i filtri nel modulo: tocca «Trova idee» per aggiornare i risultati.')), eng);
    X.appendChild(c); X.hidden = false;
  }
}
function talkRun() {
  var s = TALK.s, R = talkRoute(TALK.k, s), X = $('xTalk'); TALK.route = R; talkPaint(R, false);
  if (R.eng === 'regali') { lsSet(LSG + 'regali', JSON.stringify({ per: R.p.per, eta: R.p.eta || '4-6', occ: R.p.occ, bud: R.p.bud })); TALK.via = '§regali'; track('parla-regali'); inspLoad('§regali'); rgRun(R.p, $('inspL').querySelector('.ogf')); return; }
  if (R.eng === 'oggi') { lsSet(LSG + 'oggi', JSON.stringify(R.p)); TALK.via = '§oggi'; track('parla-oggi'); inspLoad('§oggi'); ogRun(R.p, $('inspL').querySelector('.ogf')); return; }
  // Cerca: la frase (meno i pezzi corretti) + le risposte in «ans»; quello che in «ans» non ci sta va nella frase, se c'è posto, altrimenti si dice
  var only = {}; Object.keys(TALK.src).forEach(function (f) { if (TALK.src[f] === 'ans') only[f] = 1; });
  var q = talkQText(), A2 = talkAns(s, only), left = [];
  A2.dropped.forEach(function (d) { if ((q + ', ' + d.t).length <= 80) q += ', ' + d.t; else left.push(talkLabel(d.f, s[d.f])); });
  if (left.length && X) X.querySelector('.talkok').appendChild(el('p', 'talkwhy', '⚠️ ' + LXT('Non sono riuscito a passare alla ricerca:') + ' ' + left.join(', ') + '. ' + LXT('Scrivilo più corto o toglilo da «Ho capito».')));
  xplAuto = true; xplAns = A2.a || (TALK.k ? '-' : ''); TALK.via = q; track('parla-cerca');
  inspLoad(q, TALK.loc);
}
// 🔁 il modulo Oggi aperto da Tito, cambiato a mano: gli stessi dati tornano nella conversazione (una sola fonte).
// Si aggiornano «Ho capito» e i filtri; la ricerca riparte con «Trova idee» (che passa da talkRun), come sempre nel modulo.
function ogChanged(p) {
  if (typeof TALK === 'undefined' || TALK.via !== '§oggi' || !TALK.route || TALK.route.eng !== 'oggi') return;
  // confronto con lo stato ATTUALE della conversazione (non con la prima ricerca): così anche tornare a un valore di prima si vede
  var cur = talkRoute(TALK.k, TALK.s); if (cur.eng !== 'oggi') return;
  var o = cur.p, patch = {}, area = p.wl || p.where;
  if (p.who !== o.who) patch.who = p.who;
  if (p.when !== o.when || (p.when === 'data' && p.date !== o.date)) { patch.when = p.when; if (p.when === 'data') patch.date = p.date; }
  if (p.bud !== o.bud) patch.bud = { t: p.bud };
  if (area && (area !== o.where || !!p.wl !== !!o.wl)) { patch.area = area; patch.near = p.wl ? 1 : null; }
  if (Object.keys(patch).length) talkSet(patch);
  var R = talkRoute(TALK.k, TALK.s); talkPaint(R, JSON.stringify(R.p) !== JSON.stringify(TALK.route.p)); track('parla-modulo');
}
