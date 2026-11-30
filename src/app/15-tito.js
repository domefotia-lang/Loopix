/* ---- 🎟️ Tito, la guida di Reelta: un biglietto con gli occhi.
   Dà il benvenuto (3 tocchi), dà un consiglio nei momenti giusti (mai due volte lo stesso, mai troppo spesso) e presta la faccia
   alla barra di ricerca: «Chiedi a Tito…». Chi preferisce l'app «analogica» lo spegne nelle Impostazioni e resta tutto com'è. ---- */
function titoOn() { try { return localStorage.getItem(LSG + 'tito') !== 'off'; } catch (e) { return true; } }
function titoSet(on) { try { localStorage.setItem(LSG + 'tito', on ? 'on' : 'off'); } catch (e) {} titoBar(); if (!on) titoHide(); var tt = $('titoTip'); if (tt) tt.hidden = !on; try { titoHelpMount(); } catch (e) {} }
// il disegno: niente immagini da scaricare, solo poche righe di SVG (occhi che sbattono, un saltello quando parla)
function titoSvg(cls) {
  var s = el('span', 'tito' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%"><g transform="rotate(-7 50 50)">'
    + '<path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" transform="translate(5 5)" fill="#16151A"/>'
    + '<path d="M18 16h64a8 8 0 0 1 8 8v18a8 8 0 0 0 0 16v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V58a8 8 0 0 0 0-16V24a8 8 0 0 1 8-8z" fill="#FFD23F" stroke="#16151A" stroke-width="4"/>'
    + '<line x1="72" y1="22" x2="72" y2="78" stroke="#16151A" stroke-width="3" stroke-dasharray="5 5"/>'
    + '<g class="teye"><ellipse cx="34" cy="44" rx="6" ry="8" fill="#16151A"/><ellipse cx="54" cy="44" rx="6" ry="8" fill="#16151A"/><circle cx="36" cy="41" r="2.2" fill="#fff"/><circle cx="56" cy="41" r="2.2" fill="#fff"/></g>'
    + '<circle cx="26" cy="58" r="5" fill="#FF5A3C" opacity=".75"/><circle cx="62" cy="58" r="5" fill="#FF5A3C" opacity=".75"/>'
    + '<path d="M34 59q10 10 20 0" fill="none" stroke="#16151A" stroke-width="4" stroke-linecap="round"/></g></svg>';
  return s;
}
// la barra di ricerca con la faccia di Tito (o la lente, se è spento)
function titoBar() {
  var q = $('inspQ'); if (!q) return; var bar = q.parentNode, ico = bar && bar.firstChild; if (!ico) return;
  var on = titoOn(), isT = ico.classList && ico.classList.contains('tito');
  if (on && !isT) bar.replaceChild(titoSvg('tbar'), ico); else if (!on && isT) bar.replaceChild(icoEl('search'), ico);
  q.placeholder = on ? LXT('Chiedi a Tito: posti, regali, piani…') : LXT('Cosa cerchi?');
}
// il fumetto: uno alla volta, sopra le schede, si chiude con un tocco
var titoT = 0, titoLast = 0;
function titoHide() { var b = $('titoB'); if (b) b.remove(); var sc = $('titoS'); if (sc) sc.remove(); clearTimeout(titoT); }
function titoSay(msg, btns, ms) {
  if (!titoOn()) return null; titoHide();
  var B = el('div', 'titob'); B.id = 'titoB'; B.setAttribute('role', 'status');
  var f = titoSvg('tbig hop'); B.appendChild(f);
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
  if (!force && !scopoGet() && !window.LX_TITO) return false; // prima la domanda «cosa vuoi fare», poi il benvenuto
  var S = titoSeen(); if (S.indexOf('tour') < 0) { S.push('tour'); try { localStorage.setItem(LSG + 'titoS', JSON.stringify(S)); } catch (e) {} }
  titoSay(LXT('Ciao, sono Tito! 🎟️ Chiedimi un regalo, dove mangiare o cosa fare: ti mostro video veri e un confronto.'), [{ t: LXT('Ok'), f: function () { titoHide(); track('tito-tour-fine'); } }], 12000);
  track('tito-tour'); return true;
}
// Impostazioni: Tito acceso o spento
(function () { var t = $('titoT'); if (!t) return; t.checked = titoOn(); t.addEventListener('change', function () { titoSet(t.checked); track(t.checked ? 'tito-on' : 'tito-off'); }); })();

// 💬 Tito in fondo a Cerca: una frase e due scorciatoie che cambiano INSIEME alla frase (ogni 6 s, al massimo 2 giri, ferma se «riduci animazioni»)
function titoTips() {
  var cur = (typeof RG2 !== 'undefined' && RG2 && RG2 !== 'GB') ? '€' : '£';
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
  W.appendChild(titoSvg('tflo'));
  var bub = el('div', 'ttb'), msg = el('p', 'ttm'), pr = el('div', 'ttp'); bub.appendChild(msg); bub.appendChild(pr); W.appendChild(bub);
  var i = 0, shown = 0, show = function () {
    var t = T[i % T.length]; msg.textContent = t[0]; pr.textContent = ''; W.dataset.i = String(i % T.length);
    t[1].forEach(function (o) { var b = el('button', 'chip', o[0]); b.type = 'button'; b.onclick = function () { track('tito-pillola'); var q = o[2] ? inspCity(o[1]) : o[1]; xplAuto = true; xplAns = '-'; inspLoad(q, !!o[2]); var L = $('inspL'); if (L && L.scrollIntoView) try { L.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }; pr.appendChild(b); });
    bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in');
  };
  show(); W._next = function () { i++; show(); };
  var still = false; try { still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (!still) { var tm = setInterval(function () { if (!W.isConnected) { clearInterval(tm); return; } if (document.hidden || curPane() !== 'xpl') return; shown++; if (shown >= T.length * 2) { clearInterval(tm); i = 0; show(); return; } i++; show(); }, 6000); W._tm = tm; }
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
    tips: [LXT('Scrivi come lo diresti a un amico: «regalo per un bimbo di 10 anni», «cena romantica a Soho».'), LXT('I biglietti in alto cambiano ogni giorno: toccane uno per partire.'), LXT('Dopo i risultati puoi affinare («più economico») o fare «📅 Facciamolo».')],
    act: [['💞 ' + LXT('Mettetevi d’accordo'), function () { inspLoad('§accordo'); }], ['⚙️ ' + LXT('I tuoi gusti'), function () { inspLoad('§gusti'); }]] };
  if (p === 'main') { var n0 = (typeof feed !== 'undefined' ? feed : []).length, td = 0; try { td = libTodo(feed).length; } catch (e) {}
    return { t: LXT('Insieme'), w: LXT('Qui arrivano i Reel che vi mandate. Da ognuno puoi fare un piano, e li tieni in ordine negli scaffali.'),
      tips: [LXT('Copia il link di un Reel da Instagram, TikTok o YouTube e tocca 📋 Incolla.'), LXT('Tocca 🏷️ sotto un Reel per metterlo su uno scaffale; li ritrovi in 📚 Libreria.'), LXT('Tocca ✨ Piano per trasformare il Reel in un\'uscita.')],
      act: n0 ? (td ? [['🧹 ' + LXT('Sistema i tuoi Reel') + ' (' + td + ')', function () { libSort(feed); }]] : [['📚 ' + LXT('Apri la Libreria'), function () { var b = $('libOpen'); if (b) b.click(); }]]) : [['📋 ' + LXT('Incolla un Reel'), function () { var c = document.querySelector('#feed .empty .btn, #feed .empty .btn-o'); if (c) c.click(); }]],
      dot: td >= 3 }; }
  if (p === 'ideas') { var nv = mine();
    return { t: LXT('Piani'), w: LXT('Qui le idee diventano uscite: ognuno vota sì o passo, scegliete il giorno, e dopo resta il ricordo.'),
      tips: [nv ? '🗳️ ' + nv + ' ' + LXT(nv === 1 ? 'piano aspetta il tuo voto.' : 'piani aspettano il tuo voto.') : LXT('Quando votate tutti e due sì, il piano «si fa».'), LXT('Scegli la data e aggiungilo al calendario: ve lo ricordo io il giorno prima.'), LXT('Il giorno dopo vi chiedo «Com\'è andata?»: nasce la card del ricordo.')],
      act: [['+ ' + LXT('Crea un piano'), function () { var b = $('inew'); if (b) { b.hidden = false; b.click(); } }]], dot: nv > 0 }; }
  if (p === 'chat') return { t: LXT('Messaggi'), w: LXT('Qui vi scrivete, solo voi e cifrato: nemmeno Reelta può leggerlo.'),
    tips: [LXT('Tocca un messaggio per copiarlo, fissarlo 📌 o eliminarlo.'), LXT('Con 📷 mandi una foto.'), LXT('In alto, 📌 Fissati raccoglie le cose importanti (indirizzi, orari).')], act: [] };
  return null;
}
function titoHelp(p) {
  var d = titoHelpData(p || curPane()); if (!d) return; titoHide(); document.querySelectorAll('.tipb').forEach(function (x) { x.remove(); }); /* niente fumetti sotto al pannello */
  var B = el('div', 'titob thp'); B.id = 'titoB'; B.setAttribute('role', 'dialog'); B.setAttribute('aria-label', LXT('Aiuto') + ': ' + d.t);
  B.appendChild(titoSvg('tbig hop'));
  var w = el('div', 'titow'); w.appendChild(el('b', 'tht', '🎟️ ' + d.t)); w.appendChild(el('p', null, d.w));
  var ul = el('ul', 'thl'); d.tips.forEach(function (t) { ul.appendChild(el('li', null, t)); }); w.appendChild(ul);
  var r = el('div', 'titor'); d.act.forEach(function (a, i) { var k = el('button', i ? 'btn-o sm' : 'btn sm', a[0]); k.type = 'button'; k.onclick = function () { titoHide(); a[1](); }; r.appendChild(k); }); var ok = el('button', 'btn-o sm', LXT('Ok')); ok.type = 'button'; ok.onclick = titoHide; r.appendChild(ok); w.appendChild(r);
  var x = el('button', 'titox', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = titoHide; B.appendChild(x);
  B.appendChild(w); var S = el('div', 'thscr'); S.id = 'titoS'; S.onclick = titoHide; document.body.appendChild(S); document.body.appendChild(B); titoLast = Date.now();
}
// mette il pulsante nelle 4 pagine (titolo di Piani e Messaggi, cima di Cerca, barra della Libreria) e accende il pallino se c'è qualcosa da fare
function titoHelpMount() {
  if (!titoOn()) { document.querySelectorAll('.thelp').forEach(function (b) { b.hidden = true; }); return; }
  [['ideas', '#ideas .head'], ['chat', '#chat .head'], ['xpl', '.xhero']].forEach(function (x) { var h = document.querySelector(x[1]); if (!h) return; var b = h.querySelector('.thelp'); if (!b) { b = titoHelpBtn(x[0]); if (x[0] === 'xpl') h.appendChild(b); else h.insertBefore(b, h.querySelector('h2').nextSibling); } b.hidden = false; });
  document.querySelectorAll('.thelp').forEach(function (b) { var d = titoHelpData(b.dataset.tp); b.classList.toggle('dot', !!(d && d.dot)); });
}

// Cerca: la sfumatura in alto solo quando la pagina è scorsa (a riposo il titolo resta pieno)
(function () { var x = $('xpl'); if (!x) return; x.addEventListener('scroll', function () { x.classList.toggle('scr', x.scrollTop > 4); }, { passive: true }); })();
