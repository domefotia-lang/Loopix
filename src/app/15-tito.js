/* ---- 🎟️ Tito, la guida di Reelta: un biglietto con gli occhi.
   Dà il benvenuto (3 tocchi), dà un consiglio nei momenti giusti (mai due volte lo stesso, mai troppo spesso) e presta la faccia
   alla barra di ricerca: «Chiedi a Tito…». Chi preferisce l'app «analogica» lo spegne nelle Impostazioni e resta tutto com'è. ---- */
function titoOn() { try { return localStorage.getItem(LSG + 'tito') !== 'off'; } catch (e) { return true; } }
function titoSet(on) { try { localStorage.setItem(LSG + 'tito', on ? 'on' : 'off'); } catch (e) {} titoBar(); if (!on) titoHide(); var tt = $('titoTip'); if (tt) tt.hidden = !on; }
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
function titoHide() { var b = $('titoB'); if (b) b.remove(); clearTimeout(titoT); }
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
  var steps = [
    LXT('Ciao, sono Tito! 🎟️ Chiedimi quello che ti serve: un regalo, dove mangiare, cosa fare stasera.'),
    LXT('Ti mostro video veri e un confronto onesto. Con «Facciamolo» diventa un piano, con data e mappa.'),
    LXT('Siete in due? «Mettetevi d’accordo» trova cosa piace a tutti e due. Se preferisci fare da solo, mi spegni nelle Impostazioni.')
  ];
  var i = 0, show = function () {
    var last = i === steps.length - 1;
    titoSay(steps[i], [{ t: last ? LXT('Iniziamo!') : LXT('Avanti') + ' (' + (i + 1) + '/' + steps.length + ')', f: function () { if (last) { titoHide(); track('tito-tour-fine'); var q = $('inspQ'); if (q) try { q.focus(); } catch (e) {} return; } i++; show(); } }].concat(last ? [] : [{ t: LXT('Salta'), f: function () { titoHide(); track('tito-tour-salta'); } }]));
  };
  show(); track('tito-tour'); return true;
}
// Impostazioni: Tito acceso o spento
(function () { var t = $('titoT'); if (!t) return; t.checked = titoOn(); t.addEventListener('change', function () { titoSet(t.checked); track(t.checked ? 'tito-on' : 'tito-off'); }); })();

// 💬 Tito in fondo a Cerca: una frase e due scorciatoie che cambiano INSIEME alla frase (ogni 6 s, al massimo 2 giri, ferma se «riduci animazioni»)
function titoTips() {
  var cur = (typeof RG2 !== 'undefined' && RG2 && RG2 !== 'GB') ? '€' : '£';
  var T = [
    [LXT('Un brunch domenica o un regalo sotto 30') + ' ' + cur + '?', [['☕ ' + LXT('Brunch qui vicino'), LXT('migliori brunch'), 1], ['🎁 ' + LXT('Regali sotto 30') + ' ' + cur, LXT('idee regalo sotto 30') + ' ' + cur, 0]]],
    [LXT('Stasera fuori? Ti trovo dove mangiare in un attimo.'), [['🍝 ' + LXT('Cena stasera'), LXT('ristorante per cena stasera'), 1], ['🍸 ' + LXT('Un drink'), LXT('cocktail bar consigliati'), 1]]],
    [LXT('Piove? Ho idee al chiuso, anche con i bimbi.'), [['☔ ' + LXT('Al chiuso'), LXT('cose da fare al chiuso quando piove'), 1], ['🧒 ' + LXT('Con i bimbi'), LXT('cose da fare con i bambini'), 1]]]
  ];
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
