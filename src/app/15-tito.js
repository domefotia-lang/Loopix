var TITO_WX = null;
/* ---- 🎟️ Tito, la guida di Reelta: un biglietto con gli occhi.
   Dà il benvenuto (3 tocchi), dà un consiglio nei momenti giusti (mai due volte lo stesso, mai troppo spesso) e presta la faccia
   alla barra di ricerca: «Chiedi a Tito…». Chi preferisce l'app «analogica» lo spegne nelle Impostazioni e resta tutto com'è. ---- */
function titoOn() { try { return localStorage.getItem(LSG + 'tito') !== 'off'; } catch (e) { return true; } }
function titoSet(on) { try { localStorage.setItem(LSG + 'tito', on ? 'on' : 'off'); } catch (e) {} titoBar(); if (!on) titoHide(); var tt = $('titoTip'); if (tt) tt.hidden = !on; try { titoHelpMount(); } catch (e) {} }
// il disegno: niente immagini da scaricare, solo poche righe di SVG (occhi che sbattono, un saltello quando parla)
function titoSvg(cls, acc) {
  var s = el('span', 'tito' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%"><g transform="rotate(-7 50 50)">'
    + '<path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" transform="translate(5 5)" fill="#16151A"/>'
    + '<path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" fill="#FFD23F" stroke="#16151A" stroke-width="4"/>'
    + '<line x1="72" y1="22" x2="72" y2="78" stroke="#16151A" stroke-width="3" stroke-dasharray="5 5"/>'
    + '<g class="teye"><ellipse cx="34" cy="44" rx="6" ry="8" fill="#16151A"/><ellipse cx="54" cy="44" rx="6" ry="8" fill="#16151A"/><circle cx="36" cy="41" r="2.2" fill="#fff"/><circle cx="56" cy="41" r="2.2" fill="#fff"/></g>'
    + '<circle cx="26" cy="58" r="5" fill="#FF5A3C" opacity=".75"/><circle cx="62" cy="58" r="5" fill="#FF5A3C" opacity=".75"/>'
    + '<path class="tmo" d="M34 59q10 10 20 0" fill="none" stroke="#16151A" stroke-width="4" stroke-linecap="round"/>'
    + '<g class="tlg"><path d="M28 45q6-7 12 0M48 45q6-7 12 0" fill="none" stroke="#16151A" stroke-width="4" stroke-linecap="round"/><path d="M32 56q12 18 24 0z" fill="#16151A" stroke="#16151A" stroke-width="3" stroke-linejoin="round"/><path d="M38 63q6 5 12 0" fill="#FF5A3C"/></g>' + (typeof TITO_ACC !== 'undefined' && TITO_ACC[acc !== undefined ? acc : titoSeason()] || '') /* all'avvio gli accessori possono non essere ancora pronti: Tito esce lo stesso */ + '</g></svg>';
  if (TITO_WX && cls && /\b(tflo|tbar)\b/.test(cls)) titoWxAcc(s);
  return s;
}
// 🎅 Tito si veste per le feste, da solo: niente da scegliere, cambia con il calendario (stesso disegno, un livello in più)
function titoEaster(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), dy = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, dy); }
function titoSeason(now) {
  var t = now || new Date(), m = t.getMonth() + 1, d = t.getDate(), y = t.getFullYear();
  if ((m === 12 && d >= 30) || (m === 1 && d <= 3)) return 'ny';
  if (m === 12 && d <= 26) return 'xmas';
  if (m === 2 && d >= 10 && d <= 15) return 'love';
  if (m === 10 && d >= 25) return 'boo';
  var ea = titoEaster(y), diff = Math.round((new Date(y, m - 1, d) - ea) / 864e5); if (diff >= -7 && diff <= 1) return 'egg';
  if (m === 7 || m === 8) return 'sun';
  return '';
}
var TITO_ACC = {
  xmas: '<g class="tacc"><path d="M14 18 Q30 -10 58 2 L66 12 L58 16 Z" fill="#E23B3B" stroke="#16151A" stroke-width="3" stroke-linejoin="round"/><rect x="10" y="12" width="52" height="10" rx="5" fill="#fff" stroke="#16151A" stroke-width="3"/><circle cx="68" cy="13" r="6" fill="#fff" stroke="#16151A" stroke-width="3"/></g>',
  ny: '<g class="tacc"><path d="M30 18 L42 -10 L54 18 Z" fill="#5B4BE6" stroke="#16151A" stroke-width="3" stroke-linejoin="round"/><path d="M34 9 L50 9 M37 1 L47 1" stroke="#FFD23F" stroke-width="3"/><circle cx="42" cy="-11" r="4" fill="#FF5A3C" stroke="#16151A" stroke-width="2"/><g class="tconf"><rect x="12" y="4" width="5" height="5" fill="#FF5A3C" transform="rotate(20 14 6)"/><rect x="70" y="2" width="5" height="5" fill="#2EC4B6" transform="rotate(-15 72 4)"/><circle cx="82" cy="12" r="2.5" fill="#5B4BE6"/><circle cx="20" cy="-2" r="2.5" fill="#2EC4B6"/></g></g>',
  love: '<g class="tacc"><path d="M34 52 C22 44 24 32 34 37 C44 32 46 44 34 52Z M54 52 C42 44 44 32 54 37 C64 32 66 44 54 52Z" fill="#FF4F7B" stroke="#16151A" stroke-width="2.5" stroke-linejoin="round"/><path d="M42 41 L46 41" stroke="#16151A" stroke-width="2.5"/></g>',
  egg: '<g class="tacc"><ellipse cx="32" cy="2" rx="7" ry="17" fill="#fff" stroke="#16151A" stroke-width="3" transform="rotate(-12 32 2)"/><ellipse cx="32" cy="3" rx="3" ry="11" fill="#FFB3C7" transform="rotate(-12 32 3)"/><ellipse cx="56" cy="2" rx="7" ry="17" fill="#fff" stroke="#16151A" stroke-width="3" transform="rotate(12 56 2)"/><ellipse cx="56" cy="3" rx="3" ry="11" fill="#FFB3C7" transform="rotate(12 56 3)"/></g>',
  sun: '<g class="tacc"><rect x="24" y="38" width="20" height="13" rx="5" fill="#16151A"/><rect x="45" y="38" width="20" height="13" rx="5" fill="#16151A"/><path d="M42 42 L47 42" stroke="#16151A" stroke-width="3"/><path d="M28 41 L33 41" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M49 41 L54 41" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>',
  boo: '<g class="tacc"><path d="M30 14 L46 -14 L50 -4 L58 14 Z" fill="#2A2238" stroke="#16151A" stroke-width="3" stroke-linejoin="round"/><path d="M31 9 L57 9" stroke="#8E5CF7" stroke-width="4"/><ellipse cx="44" cy="15" rx="30" ry="5" fill="#2A2238" stroke="#16151A" stroke-width="3"/></g>'
};
// la barra di ricerca con la faccia di Tito (o la lente, se è spento)
function titoBar() {
  var q = $('inspQ'); if (!q) return; var bar = q.parentNode, ico = bar && bar.firstChild; if (!ico) return;
  var on = titoOn(), isT = ico.classList && ico.classList.contains('tito');
  if (on && !isT) { var tf = titoSvg('tbar'); tf.removeAttribute('aria-hidden'); tf.setAttribute('role', 'button'); tf.setAttribute('aria-label', LXT('Tito: a cosa serve questa pagina')); tf.title = LXT('Aiuto'); if (!get('tbUsed', 0)) tf.classList.add('tbnudge'); tf.onclick = function (e) { e.stopPropagation(); titoAnim(tf, 'tpoke'); track('tito-barra-aiuto'); if (!get('tbUsed', 0)) { put('tbUsed', 1); tf.classList.remove('tbnudge'); } titoHelp('xpl'); }; bar.replaceChild(tf, ico); } else if (!on && isT) bar.replaceChild(icoEl('search'), ico);
  q.placeholder = LXT('Cosa cerchi?') /* v396: corto, prima era tagliato a metà */;
}
// 🎟️ Tito è un personaggio, non un tasto: un tocco = saltello e una frase corta; tanti tocchi = solletico; tieni premuto = l'aiuto completo
var TITO_HI = ['Ehi! Che si fa stasera?', 'Sono qui! Hai fame o voglia di uscire?', 'Dimmi tutto: posti, regali, piani…', 'Ciao! Cerchiamo qualcosa insieme?', 'Oggi come va? Ti trovo un’idea?'];
var TITY_HI = ['Ho già guardato il meteo: a voi la scelta 📋', 'Stasera? Ho una lista pronta.', 'Io segno tutto: ditemi solo sì o no ✏️', 'Tito propone, io organizzo 😌'];
var TITY_LOL = ['Ehm… sto scrivendo! ✏️', 'Mi fai sbagliare la riga! 😅', 'Va bene, una pausa 😄'];
var TITO_LOL = ['Ahah! Soffro il solletico! 😂', 'Basta, basta! 🤣', 'Hihi… ok, ok, mi arrendo! 😆'];
function titoAnim(f, c) { if (!f) return; var C = c.split(' '); f.classList.remove('tpoke', 'tlol', 'tspin', 'thatoff'); void f.offsetWidth; C.forEach(function (k) { f.classList.add(k); }); setTimeout(function () { C.forEach(function (k) { f.classList.remove(k); }); }, c.indexOf('thatoff') >= 0 ? 2700 : c.indexOf('tlol') >= 0 ? 1300 : 900); try { if (navigator.vibrate) navigator.vibrate(c.indexOf('tlol') >= 0 ? [12, 40, 12] : 10); } catch (e) {} }
function titoBurst(f) { // 🎉 coriandoli dal biglietto di Tito
  var r = f.getBoundingClientRect(), C = ['#FF5A3C', '#FFD23F', '#5FD3C6', '#A99BFF', '#FF9BC4'];
  for (var i = 0; i < 18; i++) { var c = el('i', 'tconfb'); c.style.left = (r.left + r.width / 2) + 'px'; c.style.top = (r.top + r.height / 2) + 'px'; c.style.background = C[i % 5]; c.style.setProperty('--dx', (Math.random() * 220 - 110) + 'px'); c.style.setProperty('--dy', (-60 - Math.random() * 160) + 'px'); c.style.setProperty('--rr', (Math.random() * 720 - 360) + 'deg'); document.body.appendChild(c); (function (c) { setTimeout(function () { c.remove(); }, 1300); })(c); }
}
var TITO_EGG = { 6: ['tlol thatoff', 'Ehi! Il mio cappello! 🎅'], 9: ['tspin', 'Wheee! 🌀 Mi gira la testa…'], 12: ['tlol', 'Ok, mi hai trovato: sei ufficialmente il mio preferito 🎉', 1], 16: ['tlol', 'Ti dico un segreto: anch’io guardo i mercatini di Natale su Reelta 🤫', 1] };
function titoPokeOn(f, p) {
  var n = 0, t0 = 0, pk = 0, hold = 0, held = false, noF = f.classList.contains('tflo') || f.classList.contains('tbar');
  f.addEventListener('pointerdown', function () { held = false; clearTimeout(hold); hold = setTimeout(function () { held = true; titoAnim(f, 'tpoke'); track('tito-tieni'); titoHelp(p); }, 550); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { f.addEventListener(ev, function () { clearTimeout(hold); }); });
  f.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  var say = function (m, b, ms) { var W = f.parentNode; if (W && W._say && f.classList.contains('tflo')) { titoHide(); W._say(m, b, ms); } else titoSay(m, b, ms, noF); };
  f.onclick = function () {
    if (held) { held = false; return; }
    var now = Date.now(); n = now - t0 < 900 ? n + 1 : 1; pk = now - t0 < 4000 ? pk + 1 : 1; t0 = now;
    var ty = false, egg = ty ? null : TITO_EGG[pk];
    if (egg) { titoAnim(f, egg[0]); if (egg[2]) titoBurst(f); track('tito-easter-' + pk); say(LXT(egg[1]), null, 3200); if (pk >= 16) pk = 0; return; }
    if (n >= 3) { titoAnim(f, 'tlol'); track('tito-solletico'); var LL = ty ? TITY_LOL : TITO_LOL; say(LXT(LL[Math.floor(Math.random() * LL.length)]), null, 2200); return; }
    titoAnim(f, 'tpoke'); track('tito-tocco');
    if (n > 1) return; // il secondo tocco veloce aspetta il terzo (solletico)
    setTimeout(function () {
      if (n !== 1 || Date.now() - t0 < 350) return;
      if (ty) { f._tn = (f._tn || 0) + 1; var Wp = f.parentNode; if (f._tn % 2 === 0 && Wp && Wp._crazy) { track('tity-tito-entra'); Wp._crazy(); return; } } // 🤪 tocchi Zuli di nuovo? Tito le ruba la scena
      var HH = ty ? TITY_HI : TITO_HI; say(LXT(HH[Math.floor(Math.random() * HH.length)]), [
        { t: '🗓️ ' + LXT('Cosa c’è oggi'), f: function () { titoHide(); showPane('xpl'); inspLoad('§oggi'); } },
        { t: '✍️ ' + LXT('Chiedimi qualcosa'), f: function () { titoHide(); showPane('xpl'); var q = $('inspQ'); if (q) q.focus(); } },
        { t: '❔ ' + LXT('Aiuto'), f: function () { titoHide(); titoHelp(p); } }
      ], 7000);
    }, 420);
  };
}
// il fumetto: uno alla volta, sopra le schede, si chiude con un tocco
var titoT = 0, titoLast = 0;
function titoHide() { var b = $('titoB'); if (b) b.remove(); var sc = $('titoS'); if (sc) sc.remove(); clearTimeout(titoT); }
function titoSay(msg, btns, ms, noFace) {
  if (!titoOn()) return null; titoHide();
  var B = el('div', 'titob'); B.id = 'titoB'; B.setAttribute('role', 'status');
  if (!noFace) { var f = titoSvg('tbig hop'); f.onclick = function () { titoAnim(f, 'tlol'); }; B.appendChild(f); } else B.classList.add('noface');
  var w = el('div', 'titow'); w.appendChild(el('p', null, msg));
  var x = el('button', 'titox', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = titoHide; B.appendChild(x);
  if (btns && btns.length) { var r = el('div', 'titor'); btns.forEach(function (b, i) { var k = el('button', i ? 'btn-o sm' : 'btn sm', b.t); k.type = 'button'; k.onclick = function () { b.f(); }; r.appendChild(k); }); w.appendChild(r); }
  B.appendChild(w); document.body.appendChild(B); titoLast = Date.now();
  if (ms) titoT = setTimeout(titoHide, ms);
  return B;
}
// un consiglio una volta sola, e mai più di uno ogni 2 minuti: aiuta senza stare tra i piedi
function titoSeen() { try { return JSON.parse(localStorage.getItem(LSG + 'titoS') || '[]'); } catch (e) { return []; } }
function titoOnce(key, msg, btns) {
  if (!titoOn() || $('titoB')) return false; var S = titoSeen(); if (S.indexOf(key) >= 0) return false;
  if (Date.now() - titoLast < 120000 && !window.LX_TITO) return false;
  S.push(key); try { localStorage.setItem(LSG + 'titoS', JSON.stringify(S)); } catch (e) {}
  titoSay(msg, btns || [{ t: LXT('Ok'), f: titoHide }], 9000); track('tito-' + key); return true;
}
// il benvenuto, la prima volta in Cerca: tre tocchi, poi si fa da parte
function titoWelcome(force) {
  if (!titoOn() || (titoSeen().indexOf('tour') >= 0 && !force)) return false;
  if (!force && (navigator.webdriver && !window.LX_TITO)) return false;
  if (!force && !OGGI_ON && !scopoGet() && !window.LX_TITO) return false; // prima la domanda «cosa vuoi fare», poi il benvenuto
  var S = titoSeen(); if (S.indexOf('tour') < 0) { S.push('tour'); try { localStorage.setItem(LSG + 'titoS', JSON.stringify(S)); } catch (e) {} }
  titoSay(LXT('Ciao, sono Tito, il padrone di casa! 🎟️ Ti faccio vedere Reelta in 30 secondi?'), [{ t: LXT('Sì, dai'), f: function () { titoHide(); titoTour(); } }, { t: LXT('Dopo'), f: function () { titoHide(); track('tito-tour-dopo'); titoSay(LXT('Va bene! Se hai un dubbio, in ogni pagina tocca me: «Aiuto».'), null, 5000); } }], 20000);
  track('tito-tour'); return true;
}
// ☔ Tito e il meteo: chiede al nostro server (che chiede a MET Norway) solo il nome della città; si ricorda la risposta per 30 minuti
var TITO_WXA = {
  rain: '<g class="twx"><path d="M86 -34 L104 40" stroke="#16151A" stroke-width="7" stroke-linecap="round"/><path d="M86 -34 L104 40" stroke="#B07A45" stroke-width="3.5" stroke-linecap="round"/><path d="M104 40 Q108 54 98 55 Q92 55 92 49" stroke="#16151A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 -30 Q86 -78 122 -38 Q115 -44 107 -37 Q100 -45 92 -36 Q84 -44 76 -35 Q68 -43 60 -34 Q55 -36 50 -30Z" fill="#5B4BE6" stroke="#16151A" stroke-width="3.5" stroke-linejoin="round"/><path d="M85 -58 L85 -65" stroke="#16151A" stroke-width="3.5" stroke-linecap="round"/><path d="M72 -40 Q80 -62 86 -60" stroke="#fff" stroke-width="2.5" fill="none" opacity=".45" stroke-linecap="round"/><circle cx="99" cy="22" r="7" fill="#FFD23F" stroke="#16151A" stroke-width="3.5"/><path d="M18 -6 l-3 7 M30 -18 l-3 7 M6 8 l-3 7" stroke="#5FB4FF" stroke-width="3.5" stroke-linecap="round"/></g>',
  cold: '<g class="twx"><path d="M10 68 Q50 78 92 66 L92 78 Q50 90 10 80Z" fill="#E23B3B" stroke="#16151A" stroke-width="3.5" stroke-linejoin="round"/><path d="M26 72 L26 84 M42 74 L42 86 M58 74 L58 86 M74 71 L74 83" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M20 78 L14 100 L28 100 L30 80Z" fill="#E23B3B" stroke="#16151A" stroke-width="3.5" stroke-linejoin="round"/></g>'
};
TITO_WXA.snow = TITO_WXA.cold;
function titoWxAcc(f) { // aggiunge (o toglie) l'ombrello, la sciarpa o gli occhiali al Tito che c'è già
  var g = f && f.querySelector && f.querySelector('svg > g'); if (!g) return;
  var o = g.querySelector('.twx'); if (o) o.remove();
  var w = TITO_WX; if (!w) return; var k = w.k === 'sun' && !w.night ? 'sun' : w.k; if (k === 'rain' && f.classList.contains('tbar')) return; // nella barra di ricerca l'ombrello è troppo alto
  var h = k === 'sun' ? (g.querySelector('.tacc') && /rect x="24" y="38"/.test(g.innerHTML) ? '' : '<g class="twx">' + TITO_ACC.sun.replace('<g class="tacc">', '').replace(/<\/g>$/, '') + '</g>') : (TITO_WXA[k] || '');
  if (h) g.insertAdjacentHTML('beforeend', h);
}
function titoWx(cb) {
  if (!titoOn()) return; var c = cityGet(); if (!c) return;
  var key = LSG + 'wx', o = null; try { o = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
  var done = function (w) { TITO_WX = w; document.querySelectorAll('.tito.tflo,.tito.tbar').forEach(titoWxAcc); try { xCtx(); } catch (e) {} if (cb) cb(w); };
  if (o && o.c === c && Date.now() - o.at < 1800000 && o.w) { done(o.w); return; }
  if (navigator.webdriver && !window.LX_WX) return;
  mbCall({ a: 'meteo', city: c }, 12000).then(function (w) { if (!w || w.error || typeof w.t !== 'number') return; try { localStorage.setItem(key, JSON.stringify({ c: c, at: Date.now(), w: w })); } catch (e) {} done(w); }).catch(function () {});
}
function titoWxTip(w) { // la frase di Tito per stasera, con due idee pronte
  if (!w) return null; var ek = w.ek || w.k, et = typeof w.et === 'number' ? w.et : w.t, deg = et + '° · ';
  if (ek === 'rain' || ek === 'snow') return [deg + LXT(ek === 'snow' ? 'Stasera nevica: ho idee al calduccio.' : 'Stasera piove: ho idee al chiuso.'), [['☔ ' + LXT('Al chiuso'), LXT('cose da fare al chiuso quando piove'), 1], ['🍝 ' + LXT('Cena al caldo'), LXT('ristoranti accoglienti per cena'), 1]]];
  if (et <= 4) return [deg + LXT('Stasera fa freddo: porta la sciarpa!'), [['🔥 ' + LXT('Locali col camino'), LXT('pub e locali accoglienti con camino'), 1], ['☕ ' + LXT('Cioccolata calda'), LXT('dove bere una cioccolata calda'), 1]]];
  return [deg + LXT('Stasera niente pioggia: si esce!'), [['🍝 ' + LXT('Cena stasera'), LXT('ristorante per cena stasera'), 1], ['🍸 ' + LXT('Un drink'), LXT('cocktail bar consigliati'), 1]]];
}
// Impostazioni: Tito acceso o spento
(function () { var t = $('titoT'); if (!t) return; t.checked = titoOn(); t.addEventListener('change', function () { titoSet(t.checked); track(t.checked ? 'tito-on' : 'tito-off'); }); })();

// 💬 Tito in fondo a Cerca: una frase e due scorciatoie che cambiano INSIEME alla frase (ogni 6 s, al massimo 2 giri, ferma se «riduci animazioni»)
function titoTips() {
  var rg = rgReg(), cur = rg === 'GB' ? '£' : rg === 'US' ? '$' : '€'; // la valuta segue la città scelta (o il paese del telefono)
  // le frasi seguono il giorno e l'ora (niente «pranzo della domenica» di lunedì)
  var d0 = new Date(window.LX_NOW || Date.now()), wd = (Math.floor((d0.getTime() - d0.getTimezoneOffset() * 6e4) / 864e5) + 4) % 7, hr = d0.getHours(), mo = d0.getMonth(), dd = d0.getDate();
  var P = {
    brunch: [LXT('Buongiorno! Colazione o brunch da qualche parte di bello?'), [['☕ ' + LXT('Brunch qui vicino'), LXT('migliori brunch'), 1], ['🥐 ' + LXT('Colazione'), LXT('migliori colazioni'), 1]]],
    domenica: [LXT('È domenica: un bel pranzo fuori?'), [['🍝 ' + LXT('Pranzo della domenica'), LXT('pranzo della domenica al ristorante'), 1], ['🌳 ' + LXT('Passeggiate'), LXT('passeggiate e parchi più belli'), 1]]],
    sera: [LXT('Stasera fuori? Ti trovo dove mangiare in un attimo.'), [['🍝 ' + LXT('Cena stasera'), LXT('ristorante per cena stasera'), 1], ['🍸 ' + LXT('Un drink'), LXT('cocktail bar consigliati'), 1]]],
    weekend: [LXT('Arriva il weekend: cosa fate?'), [['🎟️ ' + LXT('Cosa fare nel weekend'), LXT('cose da fare questo weekend'), 1], ['🚆 ' + LXT('Gite di un giorno'), LXT('gite di un giorno in treno'), 1]]],
    pioggia: [LXT('Piove? Ho idee al chiuso, anche con i bimbi.'), [['☔ ' + LXT('Al chiuso'), LXT('cose da fare al chiuso quando piove'), 1], ['🧒 ' + LXT('Con i bimbi'), LXT('cose da fare con i bambini'), 1]]],
    regali: [LXT('Natale si avvicina: idee regalo sotto 30') + ' ' + cur + '?', [['🎁 ' + LXT('Regali sotto 30') + ' ' + cur, LXT('idee regalo sotto 30') + ' ' + cur, 0], ['🧸 ' + LXT('Regali per bimbi'), LXT('idee regalo per bambini'), 0]]],
    casa: [LXT('Serata a casa? Ho ricette veloci e idee per voi due.'), [['🍳 ' + LXT('Ricette veloci'), LXT('ricette veloci per cena'), 0], ['🏠 ' + LXT('Serata a casa'), LXT('idee per una serata a casa in coppia'), 0]]]
  };
  var T = [];
  if (hr >= 6 && hr < 11) T.push(P.brunch);
  if (wd === 0 && hr < 16) T.push(P.domenica);
  if (wd === 5 || wd === 6) T.push(P.weekend);
  if (hr >= 15) T.push(wd >= 1 && wd <= 4 ? P.sera : P.sera);
  if ((mo === 10 && dd >= 20) || (mo === 11 && dd <= 24)) T.push(P.regali);
  T.push(P.pioggia); if (T.length < 3) T.push(P.casa);
  T = T.slice(0, 3);
  var W = el('div', 'ttip'); W.id = 'titoTip'; if (!titoOn()) W.hidden = true;
  var tfl = titySvg('tito tflo'); tfl.setAttribute('role', 'button'); tfl.setAttribute('aria-label', 'Tito'); if (TITO_WX) titoWxAcc(tfl); titoPokeOn(tfl, 'xpl'); W.appendChild(tfl);
  var bub = el('div', 'ttb'), msg = el('p', 'ttm'), pr = el('div', 'ttp'); bub.appendChild(msg); bub.appendChild(pr); W.appendChild(bub);
  var i = 0, shown = 0, show = function () {
    var t = T[i % T.length]; msg.textContent = t[0]; pr.textContent = ''; W.dataset.i = String(i % T.length);
    t[1].forEach(function (o) { var b = el('button', 'chip', o[0]); b.type = 'button'; b.onclick = function () { track('tito-pillola'); var q = o[2] ? inspCity(o[1]) : o[1]; xplAuto = true; xplAns = '-'; inspLoad(q, !!o[2]); var L = $('inspL'); if (L && L.scrollIntoView) try { L.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }; pr.appendChild(b); });
    bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in');
  };
  show(); W._next = function () { i++; show(); };
  // 🤪 Tito irrompe al posto di Zuli con una proposta pazza, poi lei torna e lo rimette in riga
  W._crazy = function () {
    if (W._czOn) return; W._czOn = true; W.classList.add('tczon'); var tz = titoSvg('tflo tczin'); tfl.style.display = 'none'; W.insertBefore(tz, tfl);
    var L = TITO_CZ_LINES; W._say(LXT(L[Math.floor(Math.random() * L.length)]), titoCrazyPick(2).map(function (o) { return { t: o[0], f: function () { titoCrazyGo(o); } }; }), 7000);
    clearTimeout(W._czT); W._czT = setTimeout(function () { tz.remove(); tfl.style.display = ''; W._czOn = false; W.classList.remove('tczon'); titoAnim(tfl, 'tpoke'); if (W.isConnected) W._say(LXT('Tito! 🙄 Ok, torniamo seri.'), null, 2600); }, 7000);
  };
  // ☔ il meteo vero di stasera: la prima frase diventa quella giusta (e niente «Piove?» se non piove)
  W._wx = function (w) {
    var e = titoWxTip(w); if (!e) return;
    T = T.filter(function (x) { return x !== P.pioggia; }); T.unshift(e); T = T.slice(0, 3); i = 0; if (!W._busy) show();
  };
  setTimeout(function () { titoWx(function (w) { var n = 0, go = function () { if (W.isConnected) W._wx(w); else if (++n < 20) setTimeout(go, 500); }; go(); }); }, 0);
  // 🤪 accanto alla proposta sicura di Zuli (menta), Tito propone la sua idea pazza (giallo): si vede chi suggerisce cosa
  if (titoOn()) { var nz = 0, goz = function () { if (W.isConnected && W.parentNode) { if (!$('titoCz')) W.parentNode.insertBefore(titoCrazyRow(), W.nextSibling); } else if (++nz < 20) setTimeout(goz, 500); }; setTimeout(goz, 0); }
  // 🎟️ quando tocchi Tito qui, risponde nel SUO fumetto (accanto a lui), non in un riquadro sopra che lo copre
  var hold = 0; W._say = function (m, btns, ms) {
    clearTimeout(hold); W._busy = true; msg.textContent = m; pr.textContent = '';
    (btns || []).forEach(function (o) { var b = el('button', 'chip', o.t); b.type = 'button'; b.onclick = function () { clearTimeout(hold); W._busy = false; o.f(); }; pr.appendChild(b); });
    bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in');
    hold = setTimeout(function () { W._busy = false; show(); }, ms || 6000);
  };
  var still = false; try { still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (!still) { var tm = setInterval(function () { if (!W.isConnected) { clearInterval(tm); return; } if (document.hidden || curPane() !== 'xpl' || W._busy) return; shown++; if (shown >= T.length * 2) { clearInterval(tm); i = 0; show(); return; } i++; show(); }, 6000); W._tm = tm; }
  return W;
}

// 🎟️ Tito in ogni pagina: un pulsantino «Aiuto» che dice a cosa serve la pagina, 2–3 consigli e 1–2 azioni (guardando lo stato vero)
function titoHelpBtn(p) {
  var b = el('button', 'thelp'); b.type = 'button'; b.dataset.tp = p; b.setAttribute('aria-label', LXT('Tito: a cosa serve questa pagina'));
  b.appendChild(titoSvg('tmini')); b.appendChild(el('span', null, LXT('Aiuto'))); b.appendChild(el('i', 'thd'));
  if (!get('thUsed', 0)) b.classList.add('nudge'); /* brilla finché non lo tocchi una volta: così si capisce che serve */
  b.onclick = function () { track('tito-aiuto-' + p); if (!get('thUsed', 0)) { put('thUsed', 1); document.querySelectorAll('.thelp.nudge').forEach(function (x) { x.classList.remove('nudge'); }); } titoHelp(p); }; return b;
}
function titoHelpData(p) {
  var mine = function () { return (typeof ideas !== 'undefined' ? ideas : []).filter(function (i) { return !i.done && !(i.v || {})[me.name] && Object.keys(i.v || {}).length; }).length; };
  if (p === 'xpl') return { t: LXT('Cerca'), w: LXT('Qui chiedi cosa comprare, dove mangiare o cosa fare: ti mostro video veri e un confronto onesto.'),
    tips: [LXT('Scrivi come lo diresti a un amico: «regalo per un bimbo di 10 anni», «cena romantica a Soho».'), LXT(OGGI_ON ? 'Le 3 proposte del giorno le trovi in Oggi: qui cerchi qualcosa di preciso.' : 'I biglietti in alto cambiano ogni giorno: toccane uno per partire.'), LXT('Dopo i risultati puoi affinare («più economico») o fare «📅 Facciamolo».')],
    act: (OGGI_ON ? [] : [['💞 ' + LXT('Mettetevi d’accordo'), function () { inspLoad('§accordo'); }]]).concat([['❤️ ' + LXT('Cosa conta per voi'), function () { inspLoad('§gusti'); }]]) };
  if (p === 'oggi') { var nt = 0; try { nt = ogTurnCount(); } catch (e) {}
    return { t: LXT('Oggi'), w: (typeof ogTipText === 'function' ? ogTipText() + ' ' : '') + LXT('Qui c’è tutto quello da decidere oggi: le proposte vere del giorno, i Reel che vi mandate e quello che aspetta un sì.'),
      tips: [LXT('Tocca 👍 Sì su quello che ti piace: è già una proposta, l’altra persona la trova in cima al suo mazzo.'), LXT('Non ti convince? «Proponi altro» e ne arriva un’altra.'), LXT('Quando dite sì tutti e due: festa, mappa e data. Lo ritrovate in Piani.')],
      act: [['🔍 ' + LXT('Chiedi qualcosa a Tito'), function () { inspOpen(); }], ['📋 ' + LXT('Incolla un Reel'), function () { var b = $('paste'); if (b) b.click(); }]], dot: nt > 0 }; }
  if (p === 'main') { var n0 = (typeof feed !== 'undefined' ? feed : []).length, td = 0; try { td = libTodo(feed).length; } catch (e) {}
    return { t: LXT('Insieme'), w: LXT('Qui arrivano i Reel che vi mandate. Da ognuno puoi fare un piano, e li tieni in ordine negli scaffali.'),
      tips: [LXT('Copia il link di un Reel da Instagram, TikTok o YouTube e tocca 📋 Incolla.'), LXT('Tocca 🏷️ sotto un Reel per metterlo su uno scaffale; li ritrovi in 📚 Libreria.'), LXT('Tocca ✨ Piano per trasformare il Reel in un\'uscita.')],
      act: n0 ? (td ? [['🧹 ' + LXT('Sistema i tuoi Reel') + ' (' + td + ')', function () { libSort(feed); }]] : [['📚 ' + LXT('Apri la Libreria'), function () { var b = $('libOpen'); if (b) b.click(); }]]) : [['📋 ' + LXT('Incolla un Reel'), function () { var c = document.querySelector('#feed .empty .btn, #feed .empty .btn-o'); if (c) c.click(); }]],
      dot: td >= 3 }; }
  if (p === 'ideas') { var nv = mine();
    if (OGGI_ON) return { t: LXT('Piani'), w: LXT('Qui ci sono i piani che avete deciso insieme: scegliete il giorno, e dopo resta il ricordo.'),
      tips: [LXT('Le proposte da votare sono in Oggi: qui arriva quello a cui avete detto sì tutti e due.'), LXT('Scegli la data e aggiungilo al calendario: ve lo ricordo io il giorno prima.'), LXT('Il giorno dopo vi chiedo «Com\'è andata?»: nasce la card del ricordo.')],
      act: [['🗓️ ' + LXT('Vai a Oggi'), function () { showPane('oggi'); }]], dot: !!ideaSeen };
    return { t: LXT('Piani'), w: LXT('Qui le idee diventano uscite: ognuno vota sì o passo, scegliete il giorno, e dopo resta il ricordo.'),
      tips: [nv ? '🗳️ ' + nv + ' ' + LXT(nv === 1 ? 'piano aspetta il tuo voto.' : 'piani aspettano il tuo voto.') : LXT('Quando votate tutti e due sì, il piano «si fa».'), LXT('Scegli la data e aggiungilo al calendario: ve lo ricordo io il giorno prima.'), LXT('Il giorno dopo vi chiedo «Com\'è andata?»: nasce la card del ricordo.')],
      act: [['+ ' + LXT('Crea un piano'), function () { var b = $('inew'); if (b) { b.hidden = false; b.click(); } }]], dot: nv > 0 }; }
  if (p === 'chat') return { t: LXT('Messaggi'), w: LXT('Qui vi scrivete, solo voi e cifrato: nemmeno Reelta può leggerlo.'),
    tips: [LXT('Tocca un messaggio per copiarlo, fissarlo 📌 o eliminarlo.'), LXT('Con 📷 mandi una foto.'), LXT('In alto, 📌 Pinned raccoglie le cose importanti (indirizzi, orari).')], act: [] };
  return null;
}
function titoHelp(p) {
  var d = titoHelpData(p || curPane()); if (!d) return; titoHide(); document.querySelectorAll('.tipb').forEach(function (x) { x.remove(); }); /* niente fumetti sotto al pannello */
  var B = el('div', 'titob thp'); B.id = 'titoB'; B.setAttribute('role', 'dialog'); B.setAttribute('aria-label', LXT('Aiuto') + ': ' + d.t);
  B.appendChild(titoSvg('tbig hop'));
  var w = el('div', 'titow'); w.appendChild(el('b', 'tht', d.t)); w.appendChild(el('p', null, d.w));
  var ul = el('ul', 'thl'); d.tips.forEach(function (t) { ul.appendChild(el('li', null, t)); }); w.appendChild(ul);
  var r = el('div', 'titor'); d.act.forEach(function (a, i) { var k = el('button', i ? 'btn-o sm' : 'btn sm', a[0]); k.type = 'button'; k.onclick = function () { titoHide(); a[1](); }; r.appendChild(k); }); var ok = el('button', 'btn-o sm', LXT('Ok')); ok.type = 'button'; ok.onclick = titoHide; r.appendChild(ok); w.appendChild(r);
  if (srvOn()) w.appendChild(titoAskRow(p || curPane()));
  var rv = el('button', 'lnk ttre', '▶ ' + LXT('Rifammi vedere Reelta')); rv.type = 'button'; rv.onclick = function () { titoHide(); titoTour(); }; w.appendChild(rv);
  var x = el('button', 'titox', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = titoHide; B.appendChild(x);
  B.appendChild(w); var S = el('div', 'thscr'); S.id = 'titoS'; S.onclick = titoHide; document.body.appendChild(S); document.body.appendChild(B); titoLast = Date.now();
}
// mette il pulsante nelle 4 pagine (titolo di Piani e Messaggi, cima di Cerca, barra della Libreria) e accende il pallino se c'è qualcosa da fare
function titoHelpMount() {
  if (!titoOn()) { document.querySelectorAll('.thelp').forEach(function (b) { b.hidden = true; }); return; }
  [['ideas', '#ideas .head'], ['chat', '#chat .head']].forEach(function (x) { var h = document.querySelector(x[1]); if (!h) return; var b = h.querySelector('.thelp'); if (!b) { b = titoHelpBtn(x[0]); if (x[0] === 'xpl') h.appendChild(b); else h.insertBefore(b, h.querySelector('h2').nextSibling); } b.hidden = false; });
  document.querySelectorAll('.thelp').forEach(function (b) { var d = titoHelpData(b.dataset.tp); b.classList.toggle('dot', !!(d && d.dot)); });
  var cp = curPane(); setTimeout(function () { if (curPane() === cp) titoFirstHint(cp); }, 1200);
}

// Cerca: la sfumatura in alto solo quando la pagina è scorsa (a riposo il titolo resta pieno)
(function () { var x = $('xpl'); if (!x) return; x.addEventListener('scroll', function () { x.classList.toggle('scr', x.scrollTop > 4); }, { passive: true }); })();

// 🎟️ la presentazione di Tito: 4 passi sulle schermate VERE (non un video), «Salta» sempre in vista, una volta sola; si rivede da «Aiuto»
function titoTour() {
  titoHide(); titoTourEnd(); track('tito-tour-via');
  var hasReel = typeof feed !== 'undefined' && feed.length;
  var S = OGGI_ON ? [ // v330: la presentazione sul flusso nuovo, tutta su Oggi
    { p: 'oggi', q: '.mzc[data-d="0"], #ogL .ogc:not(.ogsk)', t: LXT('Ogni giorno qui trovi le proposte vere del giorno, i Reel che vi mandate e quello che aspetta un sì.') },
    { p: 'oggi', q: '.mz .mza, #ogL .ogsi', t: LXT(typeof mzOn === 'function' && mzOn() ? 'Ti piace? Tocca 👍 Sì o trascina la carta a destra. Non ti convince? A sinistra ne arriva un’altra.' : 'Tocca 👍 Sì su quello che ti piace: è già una proposta. Non ti convince? «Proponi altro».') },
    { p: '', q: '#paste', t: LXT('Vedi un Reel che vi piace? Copia il link e tocca Incolla: arriva in Oggi anche all’altra persona.') },
    { p: '', q: '#tabs [data-p="ideas"]', t: LXT('Quando dite sì tutti e due: festa, mappa e data. I piani decisi li ritrovate qui, in Piani.') },
    { p: 'oggi', q: '#oggi .mzq, #oggi .ogask', t: LXT('E per qualcosa di preciso chiedi a me, qui. Buon divertimento!') }
  ] : [
    { p: 'xpl', q: '.xbar', t: LXT('Qui mi chiedi cosa comprare, dove mangiare o cosa fare: ti mostro video veri e un confronto onesto.') },
    { p: '', q: '#paste', t: LXT('Qui mettete i Reel che vi mandate: copiate il link da Instagram, TikTok o YouTube e toccate Incolla.') },
    hasReel ? { p: 'main', q: '#libOpen', t: LXT('I Reel si mettono da soli sugli scaffali (Cibo, Viaggi, Ridere…): li ritrovi qui in 📚 Libreria, e con 🏷️ sotto il Reel li sposti dove vuoi.') } : { p: '', q: '#tabs [data-p="main"]', t: LXT('In Insieme i Reel si mettono da soli sugli scaffali (Cibo, Viaggi, Ridere…): li ritrovi in 📚 Libreria, e con 🏷️ li sposti dove vuoi.') },
    hasReel ? { p: 'main', q: '#feed .r-btn.plan', t: LXT('Da un Reel nasce un’uscita: tocca ✨ Piano, poi votate e scegliete il giorno.') } : { p: '', q: '#tabs [data-p="ideas"], nav [data-p="ideas"]', t: LXT('In Piani le idee diventano uscite: votate sì o passo e scegliete il giorno.') },
    { p: 'ideas', q: '#ideas .head .thelp', t: LXT('E se hai un dubbio, in ogni pagina tocca me: «Aiuto». Buon divertimento!') }
  ], i = 0;
  var O = el('div', 'ttour'); O.id = 'tTour'; var ring = el('div', 'ttr'), box = el('div', 'ttb2'); O.appendChild(ring); O.appendChild(box); document.body.appendChild(O);
  function show() {
    var s = S[i]; if (s.p && curPane() !== s.p) showPane(s.p);
    setTimeout(function () {
      var t = document.querySelector(s.q); if (t && t.scrollIntoView) try { t.scrollIntoView({ block: 'center' }); } catch (e) {}
      var r = t && t.getBoundingClientRect(), H = window.innerHeight;
      if (r && r.width) { ring.hidden = false; ring.style.left = (r.left - 6) + 'px'; ring.style.top = (r.top - 6) + 'px'; ring.style.width = (r.width + 12) + 'px'; ring.style.height = (r.height + 12) + 'px'; } else ring.hidden = true;
      box.textContent = ''; box.appendChild(titoSvg('tbig hop'));
      var w = el('div', 'titow'); w.appendChild(el('small', 'ttn', (i + 1) + '/' + S.length)); w.appendChild(el('p', null, s.t));
      var rw = el('div', 'titor'), nx = el('button', 'btn sm', i < S.length - 1 ? LXT('Avanti') + ' →' : LXT('Fatto')); nx.type = 'button'; nx.onclick = function () { i++; if (i >= S.length) { titoTourEnd(); track('tito-tour-fine'); return; } show(); };
      var sk = el('button', 'btn-o sm', LXT('Salta')); sk.type = 'button'; sk.onclick = function () { titoTourEnd(); track('tito-tour-salta-' + (i + 1)); };
      rw.appendChild(nx); if (i < S.length - 1) rw.appendChild(sk); w.appendChild(rw); box.appendChild(w);
      // il fumetto sta dalla parte opposta al punto indicato
      var below = r && r.width && r.top < H * 0.45; box.style.top = below ? Math.min(H - 220, r.bottom + 18) + 'px' : ''; box.style.bottom = below ? '' : 'calc(' + (r && r.width ? Math.max(16, H - r.top + 18) : 110) + 'px)';
      try { nx.focus(); } catch (e) {}
    }, s.p && curPane() !== s.p ? 350 : 60);
  }
  show(); return true;
}
function titoTourEnd() { var o = $('tTour'); if (o) o.remove(); }
// la prima volta in ogni pagina Tito saltella e dice dov'è l'aiuto (una volta per pagina, poi mai più)
function titoFirstHint(p) {
  if (!titoOn() || $('titoB') || $('tTour') || (navigator.webdriver && !window.LX_TITO)) return;
  var k = 'thFirst', S = get(k, {}); if (S[p]) return;
  var b = document.querySelector('.thelp[data-tp="' + p + '"]'); if (!b || b.hidden || !b.offsetWidth) return;
  S[p] = 1; put(k, S);
  b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('hey');
  var r = b.getBoundingClientRect(), t = el('div', 'thint', '👆 ' + LXT('Tocca qui se hai dubbi')); document.body.appendChild(t);
  var L = Math.max(8, Math.min(window.innerWidth - t.offsetWidth - 8, r.left + r.width / 2 - t.offsetWidth / 2)); t.style.left = L + 'px'; t.style.top = (r.bottom + 8) + 'px';
  setTimeout(function () { t.remove(); b.classList.remove('hey'); }, 4500);
}

// 💬 «Chiedi a Tito»: l'AI risponde su come si usa Reelta (il server le dà la guida dell'app, così non inventa funzioni).
// Va al server solo la domanda e la pagina: mai messaggi, Reel o nomi. Tetto: 20 domande al giorno su questo telefono.
function titoAskRow(pg) {
  var W = el('div', 'task'), f = el('form', 'taskf'), i = document.createElement('input'), b = el('button', 'afi go', '➤'), out = el('div', 'taska');
  i.type = 'text'; i.maxLength = 200; i.placeholder = LXT('Chiedi a Tito… es. come metto in ordine i Reel?'); i.setAttribute('aria-label', LXT('Chiedi a Tito'));
  b.type = 'submit'; b.setAttribute('aria-label', LXT('Invia'));
  f.appendChild(i); f.appendChild(b); W.appendChild(f); W.appendChild(out);
  W.appendChild(el('small', 'taskp', '🔒 ' + LXT('Tito vede solo questa domanda, mai i vostri messaggi.')));
  f.onsubmit = function (e) {
    e.preventDefault(); var q = clean(i.value, 200); if (q.length < 2) { i.focus(); return; }
    var day = new Date().toISOString().slice(0, 10), C = get('titoQ', {}); if (C.d !== day) C = { d: day, n: 0 };
    if (C.n >= 20) { out.textContent = LXT('Per oggi ho risposto abbastanza: domani ci sono di nuovo!'); out.appendChild(plusTeaser('limite-tito', LXT('Di più ogni giorno con'))); return; }
    C.n++; put('titoQ', C); track('tito-chiedi');
    out.textContent = '💭 ' + LXT('Ci penso…'); b.disabled = true;
    mbCall({ a: 'tito', q: q, lang: window.LX_LANG || 'it', pg: pg === 'main' && $('libM') ? 'lib' : pg }, 20000).then(function (x) {
      b.disabled = false; out.textContent = '';
      if (!x || x.error || !x.r) throw new Error(x && x.error);
      out.appendChild(el('p', null, x.r)); i.value = '';
      var GO = { oggi: ['🗓️ ' + LXT('Vai a Oggi'), function () { showPane('oggi'); }], xpl: ['🔍 ' + LXT('Apri Cerca'), function () { showPane('xpl'); }], main: ['🎬 ' + LXT('Apri i vostri Reel'), function () { showPane('main'); }], lib: ['📚 ' + LXT('Apri la Libreria'), function () { showPane('main'); setTimeout(function () { var l = $('libOpen'); if (l) l.click(); }, 300); }], paste: ['📋 ' + LXT('Incolla un Reel'), function () { var c = $('paste'); if (c) c.click(); }], ideas: ['💡 ' + LXT('Vai a Piani'), function () { showPane('ideas'); }], chat: ['💬 ' + LXT('Vai a Messaggi'), function () { showPane('chat'); }], invite: ['💌 ' + LXT('Invita'), function () { invite(); }], tour: ['▶ ' + LXT('Rifammi vedere Reelta'), function () { titoTour(); }] };
      var g = GO[x.go]; if (g) { var k = el('button', 'btn sm', g[0]); k.type = 'button'; k.onclick = function () { titoHide(); track('tito-vai-' + x.go); g[1](); }; out.appendChild(k); }
    }).catch(function (e) { b.disabled = false; out.textContent = navigator.onLine === false ? LXT('Sei offline: ti rispondo appena torna la rete.') : e && e.message === 'limite' ? LXT('Per oggi ho risposto abbastanza: domani ci sono di nuovo!') : LXT('Non ci sono riuscito: riprova tra un attimo.'); });
  };
  return W;
}

// 🎟️ Tito dove arrivano le risposte: chi tocca «Cerca» vede chi sta lavorando e cosa è successo
// 🤪 Tito pazzarello: mentre cerca, «vive» la ricerca (mangia, beve, fa shopping, scarta regali, parte, apre l'ombrello)
function titoMood(q) {
  q = String(q || '').toLowerCase();
  if (/bimb|bambin|figli|ragazzin|kids?\b|children|child|famil|niñ|hij/.test(q)) return 'kid';
  if (/piov|pioggia|al chiuso|al coperto|rain|indoor|lluvi|cubierto/.test(q)) return 'rain';
  if (/regal|gift|present|natale|christmas|navidad/.test(q)) return 'gift';
  if (/cocktail|aperitiv|\bbar\b|pub|drink|bere|vino|wine|birr|beer|festa|party|club|discotec|copas|fiesta/.test(q)) return 'drink';
  if (/ristorant|trattori|pizz|sushi|cena|pranzo|brunch|colazion|mangi|street food|food|restaurant|dinner|lunch|breakfast|\beat|comer|cenar|almuerzo|tapas|burger/.test(q)) return 'eat';
  if (/compr|shopping|negoz|buy|shop|tienda|outlet|mercat|market/.test(q)) return 'shop';
  if (/viagg|gita|weekend fuori|hotel|mare|montagn|spiaggia|trip|travel|beach|holiday|vacanz|viaje|playa|escapada/.test(q)) return 'trip';
  return '';
}
var TITO_MOOD = {
  kid: { a: '', p: '<i class="tkid"><svg viewBox=\"0 0 100 100\"><g transform=\"rotate(8 50 50)\"><path d=\"M22 26h56a8 8 0 0 1 8 8v12a7 7 0 0 0 0 14v12a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V60a7 7 0 0 0 0-14V34a8 8 0 0 1 8-8z\" transform=\"translate(4 4)\" fill=\"#16151A\"/><path d=\"M22 26h56a8 8 0 0 1 8 8v12a7 7 0 0 0 0 14v12a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V60a7 7 0 0 0 0-14V34a8 8 0 0 1 8-8z\" fill=\"#7FD8FF\" stroke=\"#16151A\" stroke-width=\"5\"/><ellipse cx=\"38\" cy=\"52\" rx=\"7\" ry=\"9\" fill=\"#16151A\"/><ellipse cx=\"60\" cy=\"52\" rx=\"7\" ry=\"9\" fill=\"#16151A\"/><circle cx=\"40\" cy=\"48\" r=\"3\" fill=\"#fff\"/><circle cx=\"62\" cy=\"48\" r=\"3\" fill=\"#fff\"/><path d=\"M42 66q7 7 14 0\" fill=\"none\" stroke=\"#16151A\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M30 28 Q50 6 70 28Z\" fill=\"#FF5A3C\" stroke=\"#16151A\" stroke-width=\"4\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"10\" r=\"6\" fill=\"#FFD23F\" stroke=\"#16151A\" stroke-width=\"3.5\"/></g></svg></i>', t: 'Arrivo con il mio piccolo: lui sa dove ci si diverte! 🧒' },
  eat: { a: '', p: '<i class="tp1">🍕</i>', t: 'Mmm… assaggio io per primo! 🍴' },
  drink: { a: 'ny', p: '<i class="tp1">🍸</i>', t: 'Cin cin! Provo i cocktail per voi 🥂' },
  shop: { a: '', p: '<i class="tp1">🛍️</i><i class="tp2">🛍️</i>', t: 'Giro tutti i negozi per te! 🛍️' },
  gift: { a: '', p: '<i class="tp1">🎁</i><i class="tp2">✨</i>', t: 'Scarto qualche idea regalo… 🎁' },
  trip: { a: 'sun', p: '<i class="tp1">🧳</i>', t: 'Valigia pronta: cerco il posto giusto! 🧳' },
  rain: { a: '', p: '<i class="tp1">☂️</i><i class="tp2">💧</i><i class="tp3">💧</i>', t: 'Ombrello aperto: cerco idee al coperto ☔' }
};
function titoLine(txt, think, mood) {
  var d = el('div', 'tline' + (think ? ' think' : '')); d.setAttribute('role', 'status');
  var M = think && mood && titoOn() ? TITO_MOOD[mood] : null;
  if (M) { var w = el('span', 'tmood m-' + mood); w.appendChild(titoSvg('tmini', M.a || (mood === 'drink' || mood === 'trip' ? M.a : undefined))); var pr = el('span', 'tprop'); pr.innerHTML = M.p; w.appendChild(pr); d.appendChild(w); d.classList.add('mood'); d.appendChild(el('p', null, LXT(M.t))); return d; }
  if (titoOn()) d.appendChild(titoSvg('tmini' + (think ? '' : ' hop'))); else d.appendChild(el('span', 'tle', think ? '⏳' : '✨'));
  d.appendChild(el('p', null, txt)); return d;
}

// ⚠️ «Da sapere prima di andare»: Tito legge recensioni recenti e commenti e tiene solo il 10% utile (menù bimbi, lavori in corso, costi nascosti…)
function ytIdOf(u) { var m = /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u || ''); return m ? m[1] : ''; }
function saperBox(o, auto) {
  var W = el('div', 'sapw'), b = el('button', 'sapb'); b.type = 'button';
  if (titoOn()) b.appendChild(titoSvg('tmini')); b.appendChild(el('span', null, '🔎 ' + LXT('Da sapere prima di andare')));
  var out = el('div', 'sapo'); W.appendChild(b); W.appendChild(out);
  var go = function () {
    if (b.disabled) return; track('sapere-' + (o.k || 'x'));
    var day = new Date().toISOString().slice(0, 10), C = get('sapQ', {}); if (C.d !== day) C = { d: day, n: 0 };
    if (C.n >= 15) { out.textContent = ''; out.appendChild(titoLine(LXT('Per oggi ho letto abbastanza recensioni: domani ci sono di nuovo!'))); out.appendChild(plusTeaser('limite-sapere', LXT('Di più ogni giorno con'))); return; }
    C.n++; put('sapQ', C); b.disabled = true; b.hidden = true; out.textContent = ''; out.appendChild(titoLine(LXT('Leggo recensioni e commenti recenti…'), true));
    mbCall({ a: 'sapere', n: clean(o.n || '', 80), city: clean(o.city || '', 40), k: o.k || 'altro', v: o.v || '', p: (typeof gustiPref === 'function' ? gustiPref() : ''), lang: window.LX_LANG || 'it' }, 40000).then(function (x) {
      out.textContent = ''; if (!x || x.error) throw new Error(x && x.error);
      if (x.noweb) { out.appendChild(titoLine(LXT('Per questo non ho trovato recensioni da leggere. Guarda i commenti nell’app originale: spesso lì c’è quello che serve.'))); out.appendChild(plusTeaser('sapere', LXT('Le recensioni dal web arrivano con'))); if (o.u) { var a0 = el('a', 'btn-o sm', '💬 ' + LXT('Leggi i commenti') + ' ↗'); a0.href = o.u; a0.target = '_blank'; a0.rel = 'noopener'; out.appendChild(a0); } return; }
      out.appendChild(titoLine(x.none ? LXT('Nessun problema segnalato di recente 👍') : LXT('Ecco cosa conviene sapere, dalle persone che ci sono state:')));
      if (x.pts && x.pts.length) { var ul = el('ul', 'sapl'); x.pts.forEach(function (p) { var li = el('li'); li.appendChild(el('span', 'sape', p.e || '⚠️')); var tx = el('span', null, p.t); li.appendChild(tx); if (p.w || p.s) li.appendChild(el('small', null, [p.w, p.s === 'video' ? LXT('commenti del video') : LXT('recensioni')].filter(Boolean).join(' · '))); ul.appendChild(li); }); out.appendChild(ul); }
      if (x.good) out.appendChild(el('p', 'sapg', '👍 ' + x.good));
      if (x.src && x.src.length) { var sr = el('div', 'saps'); sr.appendChild(el('small', null, LXT('Fonti:') + ' ')); x.src.forEach(function (z) { var a = el('a', null, z.t || LXT('recensione')); a.href = z.u; a.target = '_blank'; a.rel = 'noopener'; sr.appendChild(a); }); out.appendChild(sr); }
      if (x.yt && o.v) { // v405: da dove viene il riassunto → il video e il canale originali, su YouTube
        var yl = el('div', 'saps sapyt'), ya = function (t, u) { var a = el('a', null, t + ' ↗'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; yl.appendChild(a); };
        yl.appendChild(el('small', null, '💬 ' + LXT('Commenti pubblici letti su YouTube:') + ' ' + x.yt)); ya(LXT('Video originale'), 'https://www.youtube.com/watch?v=' + o.v); if (/^UC[\w-]{22}$/.test(x.ch || '')) ya(LXT('Canale'), 'https://www.youtube.com/channel/' + x.ch); out.appendChild(yl); }
      out.appendChild(el('small', 'sapn', LXT('Riassunto di Tito da recensioni e commenti: può sbagliare, controlla sempre prima di prenotare.')));
      if (typeof gustiPref === 'function' && !gustiPref()) { var gl = el('button', 'lnk xbridge', '❤️ ' + LXT('Di’ a Tito cosa conta per voi (bimbi, dieta, scale…)') + ' →'); gl.type = 'button'; gl.onclick = function () { var M0 = $('sapM'); if (M0) M0.remove(); showPane('xpl'); inspLoad('§gusti'); }; out.appendChild(gl); }
      if (!x.web) out.appendChild(plusTeaser('sapere-yt', LXT('Anche le recensioni dal web, con')));
    }).catch(function (e) { out.textContent = ''; b.disabled = false; b.hidden = false; out.appendChild(titoLine(navigator.onLine === false ? LXT('Sei offline: riprova con la rete.') : e && e.message === 'limite' ? LXT('Per oggi ho letto abbastanza recensioni: domani ci sono di nuovo!') : LXT('Non ci sono riuscito: riprova tra un attimo.'))); });
  };
  b.onclick = go; if (auto) setTimeout(go, 50); return W;
}
// la stessa cosa in un foglio (dal menu del Reel e dal video a schermo intero)
function saperOpen(o) {
  var M = el('div', 'etim'); M.id = 'sapM'; var box = el('div', 'etibx'); M.appendChild(box); M.onclick = function (e) { if (e.target === M) M.remove(); };
  box.appendChild(el('h3', null, '⚠️ ' + (o.n || LXT('Da sapere prima di andare'))));
  box.appendChild(saperBox(o, true));
  var x = el('button', 'btn-o wide', LXT('Chiudi')); x.type = 'button'; x.onclick = function () { M.remove(); }; box.appendChild(x);
  document.body.appendChild(M);
}
function saperFromReel(r) { var ax = r.aiX || {}; return { n: ax.p || clean(r.c || '', 80), k: ax.k || 'altro', v: ytIdOf(r.u), u: r.u, city: cityGet() }; }

// ✨ Tito Plus: per ora SOLO un'anteprima (niente pagamenti prima del sì scritto dell'HR). Contiamo chi è interessato, in forma anonima.
function plusOpen(from) {
  track('plus-vista-' + (from || 'x'));
  var M = el('div', 'etim'); M.id = 'plusM'; var box = el('div', 'etibx plusbx'); M.appendChild(box); M.onclick = function (e) { if (e.target === M) M.remove(); };
  var hd = el('div', 'plush'); if (titoOn()) hd.appendChild(titoSvg('tbig hop')); var ht = el('div'); ht.appendChild(el('h3', null, '✨ Tito Plus')); ht.appendChild(el('p', null, LXT('Tito che lavora ancora di più per voi. In arrivo: per ora è un’anteprima.'))); hd.appendChild(ht); box.appendChild(hd);
  var L = el('ul', 'plusl');
  [['⚠️', LXT('Recensioni dal web in «Da sapere prima di andare»: menù bimbi, lavori in corso, costi nascosti')], ['🔍', LXT('Più ricerche e più domande a Tito ogni giorno')], ['🤝', LXT('Tito che fa le cose per voi: «organizza sabato con il Reel del sushi»')], ['🎬', LXT('Più video da guardare quando fate un piano')]].forEach(function (x) { var li = el('li'); li.appendChild(el('span', null, x[0])); li.appendChild(el('span', null, x[1])); L.appendChild(li); });
  box.appendChild(L);
  box.appendChild(el('p', 'refn', LXT('Tutto il resto di Reelta resta gratis.')));
  var done = !!get('plusInt', 0), b = el('button', done ? 'btn-o wide' : 'btn wide', done ? '✓ ' + LXT('Te lo diciamo qui in Reelta appena arriva') : '🙋 ' + LXT('Mi interessa'));
  b.type = 'button'; b.disabled = done; b.onclick = function () { put('plusInt', Date.now()); track('plus-interesse-' + (from || 'x')); b.textContent = '✓ ' + LXT('Grazie! Te lo diciamo qui in Reelta appena arriva'); b.className = 'btn-o wide'; b.disabled = true; };
  box.appendChild(b);
  var x = el('button', 'btn-o wide', LXT('Chiudi')); x.type = 'button'; x.onclick = function () { M.remove(); }; box.appendChild(x);
  document.body.appendChild(M);
}
function plusTeaser(from, txt) { put('plusT', 1); var d = el('button', 'plust'); d.type = 'button'; d.appendChild(el('span', null, '🔒 ' + txt)); d.appendChild(el('b', null, LXT('Tito Plus') + ' ›')); d.onclick = function () { plusOpen(from); }; return d; }

// 🛒 dalla ricetta alla lista della spesa (idea presa da Muse di Meta, ma gratis e per la coppia: si manda nei Messaggi)
function sendText(t) { var m = addMsg({ id: uid(8), n: me.name, t: clean(t, 1000), ts: Date.now() }); if (m) sendEv({ t: 'msg', m: m }); return !!m; }
function spesaOpen(o) {
  track('spesa-apri');
  var M = el('div', 'etim'); M.id = 'spM'; var box = el('div', 'etibx'); M.appendChild(box); M.onclick = function (e) { if (e.target === M) M.remove(); };
  box.appendChild(el('h3', null, '🛒 ' + (o.n || LXT('Lista della spesa'))));
  var out = el('div'); box.appendChild(out); out.appendChild(titoLine(LXT('Preparo la lista della spesa…'), true));
  var x0 = el('button', 'btn-o wide', LXT('Chiudi')); x0.type = 'button'; x0.onclick = function () { M.remove(); };
  document.body.appendChild(M);
  mbCall({ a: 'spesa', n: clean(o.n || '', 80), v: o.v || '', lang: window.LX_LANG || 'it' }, 30000).then(function (x) {
    out.textContent = ''; if (!x || x.error || !x.it) throw new Error(x && x.error);
    out.appendChild(titoLine(x.src === 'video' ? LXT('Ecco gli ingredienti presi dal video, per') + ' ' + x.per + ' ' + LXT('persone') + ':' : LXT('Ecco la lista tipica per questo piatto, per') + ' ' + x.per + ' ' + LXT('persone. Controlla la ricetta del video:') ));
    var ul = el('ul', 'spl'); x.it.forEach(function (i) { var li = el('li'), lb = el('label'), cb = document.createElement('input'); cb.type = 'checkbox'; lb.appendChild(cb); lb.appendChild(el('span', null, i.t)); if (i.q) lb.appendChild(el('small', null, i.q)); li.appendChild(lb); ul.appendChild(li); }); out.appendChild(ul);
    var txt = '🛒 ' + (o.n || '') + '\n' + x.it.map(function (i) { return '• ' + i.t + (i.q ? ' — ' + i.q : ''); }).join('\n');
    var row = el('div', 'spr');
    if (circleSize() >= 2) { var sb = el('button', 'btn sm', '📤 ' + LXT('Manda nei Messaggi')); sb.type = 'button'; sb.onclick = function () { if (sendText(txt)) { sb.textContent = '✓ ' + LXT('Mandata'); sb.disabled = true; track('spesa-mandata'); } }; row.appendChild(sb); }
    var cp = el('button', 'btn-o sm', '📋 ' + LXT('Copia')); cp.type = 'button'; cp.onclick = function () { try { navigator.clipboard.writeText(txt); cp.textContent = '✓ ' + LXT('Copiata'); } catch (e) {} track('spesa-copia'); }; row.appendChild(cp);
    out.appendChild(row);
  }).catch(function (e) { out.textContent = ''; out.appendChild(titoLine(navigator.onLine === false ? LXT('Sei offline: riprova con la rete.') : e && e.message === 'limite' ? LXT('Per oggi ho fatto abbastanza liste: domani ci sono di nuovo!') : LXT('Non ci sono riuscito: riprova tra un attimo.'))); });
  box.appendChild(x0);
}

// 📋 Zuli, la compagna di Tito: precisissima (occhiali, matita dietro l'orecchio, segna tutto). Lui stravagante, lei organizza. Esce solo quando si decide e si organizza.
function tityMarkup() { return '<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(6 50 50)"><circle cx="50" cy="8" r="9" fill="#5A3A2E" stroke="#16151A" stroke-width="3.5"/><path d="M42 6 Q50 0 58 6" stroke="#FFD23F" stroke-width="3" fill="none"/><path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" transform="translate(5 5)" fill="#16151A"/><path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" fill="#AFF5D2" stroke="#16151A" stroke-width="4"/><line x1="28" y1="22" x2="28" y2="78" stroke="#16151A" stroke-width="3" stroke-dasharray="5 5"/><path d="M36 17 Q48 30 60 17 Q70 26 82 18" fill="#5A3A2E" stroke="#16151A" stroke-width="3" stroke-linejoin="round"/><g class="tyeye"><ellipse cx="50" cy="45" rx="4.5" ry="6" fill="#16151A"/><ellipse cx="70" cy="45" rx="4.5" ry="6" fill="#16151A"/><circle cx="51.5" cy="43" r="1.7" fill="#fff"/><circle cx="71.5" cy="43" r="1.7" fill="#fff"/></g><path d="M44 38 l-3 -3 M64 38 l-3 -3" stroke="#16151A" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="46" r="9" fill="none" stroke="#16151A" stroke-width="3"/><circle cx="70" cy="46" r="9" fill="none" stroke="#16151A" stroke-width="3"/><path d="M59 46 L61 46" stroke="#16151A" stroke-width="3"/><circle cx="42" cy="60" r="4.5" fill="#FF7A8A" opacity=".8"/><circle cx="78" cy="60" r="4.5" fill="#FF7A8A" opacity=".8"/><path d="M54 62 q6 5 12 0" fill="none" stroke="#16151A" stroke-width="3.5" stroke-linecap="round"/><g class="typen" transform="rotate(-35 92 26)"><rect x="80" y="22" width="26" height="7" rx="1.5" fill="#FFD23F" stroke="#16151A" stroke-width="2.5"/><path d="M106 22 L114 25.5 L106 29Z" fill="#F4D3B0" stroke="#16151A" stroke-width="2.5" stroke-linejoin="round"/><rect x="76" y="22" width="5" height="7" fill="#FF9BC4" stroke="#16151A" stroke-width="2.5"/></g></g></svg>'; } // funzione (non var): così Zuli c'è anche se la pagina la disegna prima che questo file sia arrivato in fondo;
// v428: Zuli è in pausa (resta disegnato in tityMarkup, potrà tornare quando si crea un cerchio): al suo posto c'è Tito, con le misure di prima
function titySvg(cls) { var s = titoSvg(); s.className = 'tito tity' + (cls ? ' ' + cls : ''); return s; }
function tityLine(txt, cls) { var d = el('div', 'tyline' + (cls ? ' ' + cls : '')); d.appendChild(titySvg()); var b = el('p', null, txt); d.appendChild(b); return d; }

// 🎟️ chi firma un'idea: Tito quelle stravaganti, Zuli quelle serie e sicure
function wildRe() { return /escape|karaok|bungee|zip ?line|zipwire|axe|asce|paracad|parachut|skydiv|immers|al buio|in the dark|dark dining|segret|secret|hidden|nascost|insolit|unusual|weird|strano|crazy|pazz|bizzar|quirky|silent disco|drag (show|brunch)|circus|circo|go ?kart|laser|paintball|trampolin|realtà virtuale|virtual reality|\bvr\b|ghost|fantasm|mystery|sorpresa|surprise|speakeasy|cat caf|gatti|jungle|giungla|igloo|ice bar|mongolfier|hot air|treetop|kayak|surf|rage room|stanza della rabbia|murder|delitto|haunted|infestat|sorprend|raro|rare|stravagan|extravagan/i; }
function ideaWild(t, flag) { return !!flag || wildRe().test(String(t || '')); }
function ideaSig(wild) {
  if (!titoOn()) return null; var d = el('div', 'isig ' + (wild ? 'isw' : 'iss'));
  d.appendChild(wild ? titoSvg('tmini') : titySvg('tymini'));
  d.appendChild(el('span', null, wild ? LXT('Tito: «Questa è pazza… quindi è perfetta» 🤪') : LXT('Tito: «Questa va sul sicuro, ho controllato» 📋')));
  return d;
}

// 🤪 le proposte stravaganti di Tito (quando ruba la scena a Zuli, o ogni 2 ricerche)
var TITO_CZ = [['🔐 Escape room', 'escape room'], ['🌑 Cena al buio', 'cena al buio'], ['🎤 Karaoke privato', 'karaoke privato'], ['🍸 Bar segreto', 'bar segreto speakeasy'], ['🪓 Lancio dell’ascia', 'lancio dell ascia bar'], ['🎭 Cena con delitto', 'cena con delitto'], ['🛶 Kayak in città', 'kayak in città'], ['🕹️ Bar con giochi arcade', 'bar con giochi arcade'], ['🎨 Pittura e vino', 'serata pittura e vino'], ['🪩 Silent disco', 'silent disco']];
var TITO_CZ_LINES = ['Psst! Basta cose serie: e se stasera…? 🤪', 'Io dico: una follia! 🎉', 'Sorpresa! Un’idea che non vi aspettate 😜'];
function titoCrazyPick(n) { var a = TITO_CZ.slice(), o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return o.map(function (x) { return [x[0].replace(/^(\S+) (.*)$/, function (_, e, t) { return e + ' ' + LXT(t); }), x[1]]; }); }
function titoCrazyGo(o) { track('tito-pazza'); titoHide(); xplAuto = true; xplAns = '-'; showPane('xpl'); inspLoad(inspCity(o[1]), true); var L = $('inspL'); if (L && L.scrollIntoView) try { L.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
// ogni 2 ricerche, in fondo ai risultati, sbuca Tito con un'idea fuori dal comune
function titoCrazySearch(L, q) {
  if (!titoOn() || !L || !q || q.charAt(0) === '§' || ideaWild(q)) return; window.__tcN = (window.__tcN || 0) + 1; if (window.__tcN % 2) return;
  var c = el('div', 'tcz'); c.appendChild(titoSvg('tmini tczin')); var b = el('div', 'tczb'); var Ls = TITO_CZ_LINES;
  b.appendChild(el('p', null, LXT(Ls[Math.floor(Math.random() * Ls.length)]))); var r = el('div', 'tczr');
  titoCrazyPick(2).forEach(function (o) { var k = el('button', 'chip', o[0]); k.type = 'button'; k.onclick = function () { titoCrazyGo(o); }; r.appendChild(k); }); b.appendChild(r); c.appendChild(b); L.appendChild(c);
}

function titoCrazySvg(cls) {
  var s = el('span', 'tito ' + (cls || '')); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<svg viewBox="0 -14 100 114" width="100%" height="100%"><g transform="rotate(-7 50 50)">'
    + '<path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" transform="translate(5 5)" fill="#16151A"/>'
    + '<path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" fill="#FFD23F" stroke="#16151A" stroke-width="4"/>'
    + '<line x1="72" y1="22" x2="72" y2="78" stroke="#16151A" stroke-width="3" stroke-dasharray="5 5"/>'
    + '<path d="M27 33l12-3" stroke="#16151A" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="34" cy="44" rx="6" ry="8" fill="#16151A"/><circle cx="36" cy="41" r="2.2" fill="#fff"/>'
    + '<path d="M48 45q6-7 12 0" fill="none" stroke="#16151A" stroke-width="4" stroke-linecap="round"/>'
    + '<circle cx="26" cy="58" r="5" fill="#FF8FA3"/><circle cx="62" cy="58" r="5" fill="#FF8FA3"/>'
    + '<path d="M34 58q10 10 20 0" fill="none" stroke="#16151A" stroke-width="4" stroke-linecap="round"/><path d="M40 63h9v6a4.5 4.5 0 0 1-9 0z" fill="#FF5A7A" stroke="#16151A" stroke-width="2.5"/>'
    + '<g transform="rotate(-14 40 14)"><path d="M18 20Q18 -2 40 -2Q62 -2 62 20Z" fill="#FF5A3C" stroke="#16151A" stroke-width="3.5" stroke-linejoin="round"/><path d="M58 17Q72 14 78 21Q68 26 56 23Z" fill="#FF5A3C" stroke="#16151A" stroke-width="3.5" stroke-linejoin="round"/><path d="M35 4L46 10L35 16Z" fill="#fff" stroke="#16151A" stroke-width="2" stroke-linejoin="round"/><path d="M18 20H62" stroke="#16151A" stroke-width="3.5" stroke-linecap="round"/></g>'
    + '</g></svg>';
  return s;
}
function titoCrazyRow() {
  var r = el('div', 'tczrow'); r.id = 'titoCz'; var f = titoCrazySvg('tmini tczin tczf'); r.appendChild(f);
  var b = el('div', 'tczrb'), lab = el('b', null, LXT('Oppure…')); b.appendChild(lab);
  var fill = function () { b.querySelectorAll('.chip').forEach(function (x) { x.remove(); }); titoCrazyPick(2).forEach(function (o) { var k = el('button', 'chip', o[0]); k.type = 'button'; k.onclick = function () { track('tito-pazza-riga'); titoCrazyGo(o); }; b.appendChild(k); }); };
  fill();
  // 🤪 toccare Tito: salta, fa l'occhiolino e tira fuori altre due idee pazze (come Zuli che risponde quando la tocchi)
  f.setAttribute('role', 'button'); f.setAttribute('tabindex', '0'); f.setAttribute('aria-label', LXT('Tito: altre idee pazze'));
  var poke = function () { track('tito-pazzo-tocco'); f.classList.remove('tczjump'); void f.getBoundingClientRect(); f.classList.add('tczjump'); lab.textContent = LXT(TITO_CZ_LINES[Math.floor(Math.random() * TITO_CZ_LINES.length)]); fill(); clearTimeout(r._t); r._t = setTimeout(function () { lab.textContent = LXT('Oppure…'); }, 5000); };
  f.addEventListener('click', poke); f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } });
  r.appendChild(b); return r;
}
